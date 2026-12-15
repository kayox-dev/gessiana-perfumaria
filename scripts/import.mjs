import { readFile, writeFile, rename, unlink, open } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { parse } from "csv-parse/sync";
const [file, mode] = process.argv.slice(2);
if (mode && mode !== "--check") throw new Error("Modo desconhecido");
if (!file)
  throw new Error("Uso: npm run import -- arquivo.csv ou arquivo.json");
const database = new URL("../data/products.json", import.meta.url);
const lock = new URL("../data/.import.lock", import.meta.url);
const temp = new URL("../data/" + randomUUID() + ".tmp", import.meta.url);
const guard = await open(lock, "wx");
try {
  const source = await readFile(file, "utf8");
  const rows = /\.csv$/i.test(file)
    ? parse(source, { columns: true, bom: true, skip_empty_lines: true })
    : JSON.parse(source);
  if (!Array.isArray(rows))
    throw new Error("O arquivo precisa conter uma lista de produtos.");
  const products = new Map(
    JSON.parse(await readFile(database, "utf8")).map((p) => [p.id, p]),
  );
  const seen = new Set();
  for (const row of rows) {
    if (!row || !/^[-a-z0-9]+$/.test(row.id) || seen.has(row.id))
      throw new Error("ID inválido ou repetido: " + row?.id);
    seen.add(row.id);
    if (row.action === "remove") {
      products.delete(row.id);
      continue;
    }
    const { action, ...fields } = row;
    const p = {
      description: "",
      features: [],
      variants: [],
      status: "consultar",
      image: "",
      ...products.get(row.id),
      ...fields,
    };
    for (const key of ["features", "variants"]) {
      if (typeof p[key] === "string") p[key] = p[key] ? JSON.parse(p[key]) : [];
      if (
        !Array.isArray(p[key]) ||
        p[key].some((v) => typeof v !== "string" || !v.trim())
      )
        throw new Error("Lista inválida: " + key);
    }
    if (typeof p.variantImages === "string")
      p.variantImages = JSON.parse(p.variantImages || "{}");
    if (
      p.variantImages &&
      Object.entries(p.variantImages).some(
        ([v, url]) =>
          !p.variants.includes(v) ||
          typeof url !== "string" ||
          !url.match(/^(https:\/\/|\/(?!\/))/),
      )
    )
      throw new Error("Foto de variação inválida");
    for (const key of ["name", "line", "category", "type", "size", "source"])
      if (typeof p[key] !== "string" || !p[key].trim())
        throw new Error("Campo obrigatório em " + p.id + ": " + key);
    if (
      !["Natura", "O Boticário", "Eudora", "O.U.i"].includes(p.brand) ||
      !["consultar", "disponível", "indisponível"].includes(p.status)
    )
      throw new Error("Marca ou status inválido");
    if (
      !/^https:\/\//.test(p.source) ||
      (p.image && !/^(https:\/\/|\/(?!\/))/.test(p.image))
    )
      throw new Error("Endereço de fonte ou imagem inválido");
    products.set(p.id, p);
  }
  if (mode !== "--check") {
    await writeFile(
      temp,
      JSON.stringify([...products.values()], null, 2) + "\n",
      "utf8",
    );
    await rename(temp, database);
  }
  console.log(products.size + " produtos no catálogo.");
} finally {
  await guard.close();
  await unlink(lock);
  await unlink(temp).catch(() => {});
}

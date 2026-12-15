import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { matches, orderMessage } from "../components/content.js";
import { whatsappLink } from "../config/store.js";
const products = JSON.parse(
  readFileSync(new URL("../data/products.json", import.meta.url)),
);
test("Catálogo possui IDs únicos, marca, ficha oficial e fotos locais válidas", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products) {
    assert.ok(p.size && p.name && p.category && p.line);
    assert.match(
      p.source,
      /^https:\/\/www\.(?:(?:natura|boticario|eudora)\.com\.br|ouiparis\.com)\//,
    );
    assert.doesNotMatch(
      [p.name, p.description, ...p.features].join(" "),
      /R\$|\d+ reais/i,
    );
    if (p.image.startsWith("/"))
      assert.ok(existsSync("public" + p.image), p.image);
  }
});
test("Busca normaliza espaços, acentos e caixa", () => {
  assert.ok(
    matches(
      products.find((p) => p.line === "Siàge"),
      "  SIAGE eudora ",
    ),
  );
  assert.ok(!matches(products[0], "xyznotfound"));
});
test("Pedido preserva marca, quantidade e variação ao codificar a URL", () => {
  const p = products.find((p) => p.line === "Soul");
  const msg = orderMessage([
    { product: p, qty: 2, variant: "Vermelho Moderno" },
  ]);
  const url = new URL(whatsappLink(msg));
  assert.equal(url.pathname, "/5588993350391");
  assert.equal(url.searchParams.get("text"), msg);
  assert.match(msg, /EUDORA/);
  assert.match(msg, /Vermelho Moderno — 2 unidades/);
});

test("Importa, atualiza e remove em CSV e JSON de modo atômico", async () => {
  const fs = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const path = await import("node:path");
  const { spawnSync } = await import("node:child_process");
  const dir = await fs.mkdtemp(path.join(tmpdir(), "gessiana-import-"));
  try {
    for (const folder of ["data", "scripts", "node_modules"])
      await fs.mkdir(path.join(dir, folder));
    await fs.copyFile(
      "scripts/import.mjs",
      path.join(dir, "scripts/import.mjs"),
    );
    await fs.cp(
      "node_modules/csv-parse",
      path.join(dir, "node_modules/csv-parse"),
      { recursive: true },
    );
    const db = path.join(dir, "data/products.json");
    await fs.writeFile(db, "[]");
    const run = (file) =>
      spawnSync(process.execPath, ["scripts/import.mjs", file], {
        cwd: dir,
        encoding: "utf8",
      });
    await fs.writeFile(
      path.join(dir, "batch.json"),
      JSON.stringify([products[0]]),
    );
    assert.equal(run("batch.json").status, 0);
    await fs.writeFile(
      path.join(dir, "edit.csv"),
      "id,status\n" + products[0].id + ",indisponível\n",
    );
    assert.equal(run("edit.csv").status, 0);
    const stored = await fs.readFile(db, "utf8");
    assert.equal(JSON.parse(stored)[0].status, "indisponível");
    await fs.writeFile(
      path.join(dir, "bad.json"),
      JSON.stringify([
        { id: products[0].id, status: "consultar" },
        { id: "incompleto" },
      ]),
    );
    assert.notEqual(run("bad.json").status, 0);
    assert.equal(await fs.readFile(db, "utf8"), stored);
    await fs.writeFile(
      path.join(dir, "remove.json"),
      JSON.stringify([{ id: products[0].id, action: "remove" }]),
    );
    assert.equal(run("remove.json").status, 0);
    assert.deepEqual(JSON.parse(await fs.readFile(db, "utf8")), []);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
test("Perfumaria tem fotos locais, volume, descrição e apresentações únicas", async () => {
  const names = new Set();
  const { default: sharp } = await import("sharp");
  for (const p of products.filter((p) => p.category === "Perfumaria")) {
    const key = p.brand + p.name.toLowerCase().replace(/\s/g, "");
    assert.ok(!names.has(key), p.id);
    names.add(key);
    assert.match(p.size, /^\d+\s?ml$/i);
    assert.ok(p.description.trim() && p.features.length, p.id);
    assert.match(p.image, /^\/products\//);
    const { width, height } = await sharp("public" + p.image).metadata();
    assert.ok(width && height, p.id);
  }
});
test("Links anteriores apontam para uma ficha única", () => {
  const aliases = JSON.parse(
    readFileSync(new URL("../data/aliases.json", import.meta.url)),
  );
  for (const [from, to] of Object.entries(aliases)) {
    assert.ok(!products.some((p) => p.id === from));
    assert.ok(products.some((p) => p.id === to));
  }
});

test("O.U.i aparece na busca e no pedido com a apresentação selecionada", () => {
  const oui = products.filter(p => p.brand === "O.U.i");
  assert.ok(oui.length > 0);
  for(const p of oui){
    assert.ok(matches(p, "oui") && matches(p, "O.U.I"));
    assert.match(p.source, /^https:\/\/www\.ouiparis\.com\//);
    const msg = orderMessage([{product:p,qty:1,variant:""}]);
    assert.ok(msg.includes("O.U.I") && msg.includes(p.name));
  }
});

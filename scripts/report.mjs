import { brands } from "../components/content.js";
import { readFile, writeFile } from "node:fs/promises";
const db = JSON.parse(await readFile("data/products.json"));
const lines = JSON.parse(await readFile("data/collections-audit.json"));
const report = [
  "# Conferência do catálogo",
  "",
  db.length +
    " fichas cadastradas, " +
    db.filter((p) => p.image).length +
    " com fotografia. Disponibilidade inicial sob consulta.",
  "",
  "Veja também a [auditoria da atualização](AUDITORIA.md).",
  "",
  "## Cobertura por marca",
  "",
  "| Marca | Produtos | Linhas cadastradas |",
  "|---|---:|---|",
];
for (const brand of brands) {
  const rows = db.filter((p) => p.brand === brand);
  report.push(
    "| " +
      brand +
      " | " +
      rows.length +
      " | " +
      [...new Set(rows.map((p) => p.line))].sort().join(", ") +
      " |",
  );
}
report.push(
  "",
  "## Cobertura a complementar",
  "",
  "A pesquisa por linha encontrou fichas individuais. A enumeração integral dos portfólios, das embalagens vigentes e das edições sazonais permanece pendente. Confira as coleções oficiais e importe os itens adicionais pelo respectivo ID.",
  "",
  "| Marca | Linha pesquisada | Fichas cadastradas |",
  "|---|---|---:|",
);
for (const l of lines) {
  l.count = db.filter((p) => p.brand === l.brand && p.line === l.line).length;
  report.push("| " + l.brand + " | " + l.line + " | " + l.count + " |");
}
await writeFile(
  "data/collections-audit.json",
  JSON.stringify(lines, null, 2) + "\n",
);
report.push(
  "",
  "## Pendências por produto",
  "",
  "O link abre a ficha da marca. As pendências identificam os atributos que ainda exigem conferência.",
  "",
  "| Produto | Conferir |",
  "|---|---|",
);
for (const p of db) {
  const issues = [];
  if (
    p.category === "Perfumaria" &&
    !p.features.some((x) => /família olfativa/i.test(x))
  )
    issues.push("família olfativa");
  if (!p.image) issues.push("foto da apresentação");
  if (p.variantImages && p.variants.some((v) => !p.variantImages[v]))
    issues.push("fotos das variações");
  if (!p.description) issues.push("descrição");
  if (!p.features.length) issues.push("características e benefícios");
  if (
    p.category === "Perfumaria" &&
    !p.features.some((x) => /topo|corpo:|fundo:|saída|notas|coração:/i.test(x))
  )
    issues.push("notas olfativas");
  if (
    p.category === "Cabelos" &&
    !p.features.some((x) => /cabel|capilar/i.test(x))
  )
    issues.push("indicação capilar");
  if (p.category === "Maquiagem" && !p.variants.length)
    issues.push("tons aplicáveis");
  if (issues.length)
    report.push(
      "| [" +
        p.name.replaceAll("|", "/") +
        "](" +
        p.source +
        ") | " +
        issues.join(", ") +
        " |",
    );
}
await writeFile("CATALOGO.md", report.join("\n") + "\n");

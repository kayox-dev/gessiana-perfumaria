import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 950 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(base);
  await page
    .getByRole("button", { name: "Explorar catálogo", exact: true })
    .waitFor();
  await page.locator("header[data-ready=true]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(tmpdir(), "gessiana-desktop.png") });
  await page
    .getByRole("button", { name: "Próxima coleção", exact: true })
    .click();
  await page.getByText("natureza.", { exact: true }).waitFor();
  await page
    .getByRole("button", { name: "Coleção anterior", exact: true })
    .click();
  await page.getByRole("button", { name: "Próximas categorias" }).click();
  await page.locator(".collectionTile").first().click();
  assert.ok(
    (await page.locator(".resultCount").innerText()).includes("Corpo e banho"),
  );
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  const before = await page.locator("#catalogo .productCard").count();
  await page.getByRole("button", { name: "Carregar mais produtos" }).click();
  assert.equal(
    await page.locator("#catalogo .productCard").count(),
    before + 12,
  );
  await page.getByRole("button", { name: "Filtros", exact: true }).click();
  await page.getByLabel("Categoria", { exact: true }).selectOption("Cabelos");
  await page.getByLabel("Linha", { exact: true }).selectOption("Lumina");
  assert.ok((await page.locator("#catalogo .productCard").count()) > 0);
  await page.getByRole("button", { name: "Limpar filtros" }).click();
  await page
    .getByRole("button", { name: "Pesquisar produtos", exact: true })
    .click();
  await page
    .getByLabel("Pesquisar produto, marca ou linha")
    .fill("victorie intense");
  await page.locator(".suggestions a").first().click();
  await page.getByRole("button", { name: "Adicionar à sacola" }).click();
  await page.getByRole("button", { name: "Aumentar quantidade" }).click();
  let url = new URL(
    await page.getByText("Enviar pedido pelo WhatsApp").getAttribute("href"),
  );
  assert.equal(url.pathname, "/5588993350391");
  assert.match(url.searchParams.get("text"), /EUDORA[\s\S]+2 unidades/);
  await page.reload();
  await page
    .getByRole("button", { name: /Sacola/ })
    .first()
    .click();
  assert.equal((await page.locator(".qty").innerText()).trim(), "2");
  await page.getByRole("button", { name: "Diminuir quantidade" }).click();
  await page.getByRole("button", { name: /Remover La Victorie/ }).click();
  await page.getByText("Sua sacola está vazia").waitFor();
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.goto(
    base + "/produto/batom-mate-vermelho-moderno-soul-kiss-me-37g",
  );
  await page
    .getByLabel("Variação", { exact: true })
    .selectOption("Vermelho Moderno");
  await page.getByRole("button", { name: "Adicionar à sacola" }).click();
  assert.match(
    await page.getByText("Enviar pedido pelo WhatsApp").getAttribute("href"),
    /Vermelho/,
  );
  await page.getByRole("button", { name: "Limpar sacola" }).click();
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await page.goto(
    base + "/produto/base-liquida-efeito-mate-make-b-salicylic-230n-30g",
  );
  await page.getByLabel("Variação", { exact: true }).selectOption("250N");
  await page.getByRole("button", { name: "Adicionar à sacola" }).click();
  await page.getByLabel("Variação na sacola").selectOption("230N");
  assert.match(
    decodeURIComponent(
      await page.getByText("Enviar pedido pelo WhatsApp").getAttribute("href"),
    ),
    /230N/,
  );
  await page.getByRole("button", { name: "Limpar sacola" }).click();
  await page.keyboard.press("Escape");
  await page.goto(base);
  await page
    .locator(".shelfTabs")
    .getByRole("button", { name: "Skincare", exact: true })
    .click();
  assert.ok((await page.locator(".featured .productCard").count()) > 0);
  await page.locator(".featureLink").click();
  assert.match(await page.locator(".resultCount").innerText(), /Skincare/);
  await page.getByLabel("Buscar no catálogo").fill("zzxxxyyy");
  await page.getByText(/Nenhum produto encontrado/).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.locator("header[data-ready=true]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(tmpdir(), "gessiana-mobile.png") });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await page
    .getByRole("button", { name: "Marcas", exact: true })
    .last()
    .click();
  await page
    .getByRole("button", { name: "Eudora", exact: true })
    .last()
    .click();
  assert.ok(
    (await page.locator("#catalogo .productCard .meta").first().innerText())
      .toLowerCase()
      .includes("eudora"),
  );
  await page.getByRole("button", { name: "Ver produtos O.U.i" }).click();
  await page.getByLabel("Buscar no catálogo").fill("oui scapin intense");
  const card = page.locator("#catalogo .productCard").first();
  await card.getByText("Ver detalhes").click();
  await page.getByRole("button", { name:"Adicionar à sacola" }).click();
  const order = new URL(await page.getByText("Enviar pedido pelo WhatsApp").getAttribute("href"));
  assert.match(order.searchParams.get("text"), /O\.U\.I[\s\S]*Scapin 245 Intense/);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(errors, []);
  console.log(
    "Desktop e celular: navegação, carrosséis, filtros, busca, detalhes, sacola persistente, variações e link do WhatsApp conferidos.",
  );
} finally {
  await browser.close();
}

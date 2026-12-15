import fs from "node:fs/promises";
import sharp from "sharp";
const path = new URL("../data/products.json", import.meta.url);
const products = JSON.parse(await fs.readFile(path));
const sources = JSON.parse(
  await fs.readFile(new URL("../data/photo-sources.json", import.meta.url)),
);
await fs.mkdir("public/products", { recursive: true });
const queue = products.filter(
  (p) => sources[p.id] || /^natbra-\d+$/.test(p.id),
);
let count = 0;
async function worker() {
  for (let p; (p = queue.shift());) {
    try {
      const target = "public/products/" + p.id + ".webp";
      try {
        await fs.access(target);
      } catch {
        const naturaBase =
          "https://production.na01.natura.com/on/demandware.static/-/Sites-natura-br-storefront-catalog/default/";
        const urls = sources[p.id]
          ? [
              sources[p.id].replace(
                /\/images\/[^/]+\//,
                "/images/w_520,f_webp,q_auto/",
              ),
            ]
          : ["Produtos/", ""].map(
              (folder) => naturaBase + folder + p.id.toUpperCase() + "_1.jpg",
            );
        let res;
        for (const url of urls) {
          res = await fetch(url, { signal: AbortSignal.timeout(18000) });
          if (res.ok) {
            p.imageSource = url;
            break;
          }
        }
        if (!res.ok) throw Error(res.status);
        await sharp(Buffer.from(await res.arrayBuffer()))
          .resize({
            width: 520,
            height: 520,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 83 })
          .toFile(target);
      }
      p.image = "/products/" + p.id + ".webp";
      count++;
    } catch (err) {
      console.warn(p.id, err.message);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await fs.writeFile(path, JSON.stringify(products, null, 2) + "\n");
console.log(count + " imagens vinculadas");

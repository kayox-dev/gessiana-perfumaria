export const brands = ["Natura", "O Boticário", "Eudora", "O.U.i"];
export const collections = [
  ["Perfumaria", "perfumaria", "Fragrâncias e colônias"],
  ["Corpo e banho", "seve", "Hidratação e banho"],
  ["Maquiagem", "makeup", "Cores e texturas"],
  ["Cabelos", "lumina", "Tratamentos capilares"],
  ["Skincare", "rosto", "Cuidados faciais"],
  ["Presentes e kits", "gifts", "Presentes e combinações"],
  ["Acessórios", "", "Acessórios de beleza"],
];
export const slides = [
  {
    photo: "essencial",
    label: "Essencial Único",
    brand: "Natura",
    category: "Perfumaria",
    title: "A beleza em",
    accent: "sua essência.",
    text: "Uma curadoria de perfumaria e cosméticos das marcas que transformam seus rituais de beleza.",
  },
  {
    photo: "body",
    label: "Ekos Buriti",
    brand: "Natura",
    category: "Corpo e banho",
    title: "O toque da",
    accent: "natureza.",
    text: "Explore texturas e fragrâncias para trazer o cuidado corporal ao seu dia a dia.",
  },
  {
    photo: "makeup",
    label: "Una Nude",
    brand: "Natura",
    category: "Maquiagem",
    title: "A arte de",
    accent: "se expressar.",
    text: "Descubra cores e acabamentos para compor a sua maquiagem.",
  },
];
export const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bo\.?u\.?i\b/g, "oui")
    .replace(/[’']/g, "");
export function matches(p, q) {
  const hay = normalize(
    [
      p.name,
      p.line,
      p.id === "natbra-86723" ? "Meu Primeiro Humor" : "",
      p.brand,
      p.category,
      p.type,
      p.size,
      ...p.variants,
      ...p.features,
    ].join(" "),
  );
  return normalize(q)
    .trim()
    .split(/\s+/)
    .every((term) => hay.includes(term));
}
export function orderMessage(rows) {
  return [
    "Olá, Gessiana! Gostaria de consultar os seguintes produtos:",
    ...brands
      .map((b) => {
        const items = rows.filter((r) => r.product.brand === b);
        return items.length
          ? "\n" +
              b.toUpperCase() +
              "\n" +
              items
                .map(
                  (r) =>
                    "• " +
                    r.product.name +
                    " (" +
                    r.product.size +
                    ")" +
                    (r.variant ? " — " + r.variant : "") +
                    " — " +
                    r.qty +
                    (r.qty === 1 ? " unidade." : " unidades."),
                )
                .join("\n")
          : "";
      })
      .filter(Boolean),
    "\nGostaria de saber os valores e a disponibilidade desses produtos.",
  ].join("\n");
}

"use client";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { collections } from "./content";
export default function Featured({ products, renderCard, browse }) {
  const [category, setCategory] = useState("");
  const candidates = products.filter(
    (p) => !category || p.category === category,
  );
  const picks = [];
  for (const brand of ["Natura", "O Boticário", "Eudora"]) {
    const product =
      candidates.find((p) => p.brand === brand && p.image) ||
      candidates.find((p) => p.brand === brand);
    if (product) picks.push(product);
  }
  for (const p of candidates) {
    if (picks.length >= 4) break;
    if (!picks.includes(p)) picks.push(p);
  }
  return (
    <section className="featured shell" id="destaques">
      <div className="eyebrow">
        <span className="rule" /> DESTAQUES
      </div>
      <div className="sectionHead">
        <h2>
          Seleção <em>Gessiana</em>
        </h2>
        <button
          className="featureLink"
          onClick={() => browse(category ? { category } : {})}
        >
          Ver catálogo <ArrowUpRight size={15} />
        </button>
      </div>
      <div className="shelfTabs" aria-label="Categorias em destaque">
        {["", ...collections.map((c) => c[0])].map((c) => (
          <button
            key={c}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c || "Todos"}
          </button>
        ))}
      </div>
      <div key={category} className="productGrid">
        {picks.map(renderCard)}
      </div>
    </section>
  );
}

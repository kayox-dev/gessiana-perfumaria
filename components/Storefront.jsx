"use client";
import { useEffect, useState, useRef, useMemo } from "react";
import Link from "next/link";
import Featured from "./Featured";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  ShoppingBag,
  X,
  Plus,
  Minus,
  Menu,
  SlidersHorizontal,
  MessageCircle,
  Trash2,
  Sparkles,
  ImageOff,
  Leaf,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import aliases from "../data/aliases.json";
import products from "../data/products.json";
import { brands, collections, slides, matches, orderMessage } from "./content";
import { whatsappLink } from "../config/store";

const productMap = new Map(products.map((p) => [p.id, p]));
const contact = whatsappLink(
  "Olá! Gostaria de consultar o catálogo da Gessiana.",
);
const allCategories = [
  ...new Set([
    ...collections.map((c) => c[0]),
    ...products.map((p) => p.category),
  ]),
];
const emptyFilters = {
  brand: "",
  category: "",
  line: "",
  type: "",
  feature: "",
};
const flags = (p) => [
  ...(/refil/i.test(p.name) ? ["Refil"] : []),
  ...(/infantil|bebê|boti baby|dr. botica/i.test(p.name + " " + p.line)
    ? ["Infantil"]
    : []),
  ...["Masculino", "Feminino", "Unissex"].filter((profile) =>
    p.features.includes("Perfil: " + profile) || p.name.toLowerCase().includes(profile.toLowerCase()),
  ),
  ...(/vegano/i.test(p.features.join(" ")) ? ["Vegano"] : []),
];
function Logo() {
  return (
    <Link href="/" aria-label="Gessiana, início" className="logo">
      GESSIANA<small>PERFUMARIA & BELEZA</small>
    </Link>
  );
}
function Picture({ p, variant = "" }) {
  const photo = variant && p.variantImages ? p.variantImages[variant] : p.image;
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [photo]);
  return photo && !failed ? (
    <img
      src={photo}
      alt={p.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="pending">
      <ImageOff size={24} strokeWidth={1} />
      Imagem pendente
    </span>
  );
}
function Brand({ brand }) {
  return (
    <span className={"brand brand" + brands.indexOf(brand)}>
      {brand === "Natura" ? (
        <>
          <Leaf size={25} strokeWidth={1.2} />
          natura
        </>
      ) : brand === "O Boticário" ? (
        "oBoticário"
      ) : (
        brand === "Eudora" ? "EUDORA" : brand
      )}
    </span>
  );
}
function ProductCard({ p, onAdd }) {
  return (
    <article className="productCard">
      <Link className="productPicture" href={"/produto/" + p.id}>
        <Picture p={p} />
      </Link>
      <div className="meta">
        {p.brand} · {p.line}
      </div>
      <Link className="productName" href={"/produto/" + p.id}>
        {p.name}
      </Link>
      {p.status === "indisponível" && <small>Indisponível</small>}
      <div className="cardBottom">
        <Link href={"/produto/" + p.id}>
          Ver detalhes <ArrowUpRight size={13} />
        </Link>
        {p.variants.length ? (
          <Link
            className="icon"
            aria-label={"Escolher variação de " + p.name}
            href={"/produto/" + p.id}
          >
            <ShoppingBag size={16} />
          </Link>
        ) : (
          <button
            className="icon"
            disabled={p.status === "indisponível"}
            aria-label={"Adicionar " + p.name}
            onClick={() => onAdd(p, "")}
          >
            <Plus size={16} />
          </button>
        )}
      </div>
    </article>
  );
}
function Overlay({ panel, close, children }) {
  const node = useRef(null);
  useEffect(() => {
    const d = node.current;
    const focus = document.activeElement;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      d.close();
      focus?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={node}
      className={"overlay " + panel}
      aria-labelledby="panel-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === node.current) {
          const b = e.target.getBoundingClientRect();
          if (
            e.clientX < b.left ||
            e.clientX > b.right ||
            e.clientY < b.top ||
            e.clientY > b.bottom
          )
            close();
        }
      }}
    >
      {children}
    </dialog>
  );
}
function PanelTitle({ title, close }) {
  return (
    <div className="panelTitle">
      <h2 id="panel-title">{title}</h2>
      <button className="icon" aria-label="Fechar" onClick={close}>
        <X size={20} />
      </button>
    </div>
  );
}

export default function Storefront({ productId }) {
  const selected = productMap.get(productId);
  const [panel, setPanel] = useState(""),
    [slide, setSlide] = useState(0),
    [catStart, setCatStart] = useState(0),
    [query, setQuery] = useState(""),
    [filters, setFilters] = useState(emptyFilters),
    [showFilters, setShowFilters] = useState(false),
    [limit, setLimit] = useState(12),
    [cart, setCart] = useState([]),
    [ready, setReady] = useState(false),
    [variant, setVariant] = useState(selected?.variants[0] || "");
  const hero = useRef(null),
    [added, setAdded] = useState(""),
    [catCols, setCatCols] = useState(4);
  useEffect(() => {
    const resize = () =>
      setCatCols(window.innerWidth < 630 ? 2 : window.innerWidth < 880 ? 3 : 4);
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("gessiana-sacola") ?? "[]");
      if (Array.isArray(raw))
        setCart(
          raw
            .map((row) => ({
              ...row,
              id: Object.hasOwn(aliases, row?.id) ? aliases[row.id] : row?.id,
            }))
            .filter(
              (r) =>
                productMap.has(r.id) &&
                Number.isSafeInteger(r.qty) &&
                r.qty > 0 &&
                typeof r.variant === "string" &&
                (!productMap.get(r.id).variants.length ||
                  productMap.get(r.id).variants.includes(r.variant)),
            )
            .reduce((items, row) => {
              const match = items.find(
                (item) => item.id === row.id && item.variant === row.variant,
              );
              if (match) match.qty += row.qty;
              else items.push(row);
              return items;
            }, []),
        );
    } catch {}
    setReady(true);
    const params = new URLSearchParams(location.search);
    setFilters({
      ...emptyFilters,
      brand: params.get("marca") || "",
      category: allCategories.find((c) => c === params.get("categoria")) || "",
    });
    setQuery(params.get("q") || "");
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("gessiana-sacola", JSON.stringify(cart));
      } catch {}
  }, [cart, ready]);
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(""), 2200);
    return () => clearTimeout(timer);
  }, [added]);
  useEffect(() => {
    if (!hero.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(".heroImage", {
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: hero.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });
    return () => mm.revert();
  }, []);
  const current = slides[slide],
    count = cart.reduce((s, r) => s + r.qty, 0),
    rows = cart.map((r) => ({ ...r, product: productMap.get(r.id) }));
  const sorted = useMemo(
    () => [...products].sort((a, b) => Number(!!b.image) - Number(!!a.image)),
    [],
  );
  const filtered = useMemo(
    () =>
      sorted.filter(
        (p) =>
          matches(p, query) &&
          Object.entries(filters).every(
            ([k, v]) =>
              !v || (k === "feature" ? flags(p).includes(v) : p[k] === v),
          ),
      ),
    [sorted, filters, query],
  );
  function browse(options = {}, term = "") {
    setPanel("");
    if (selected) {
      const params = new URLSearchParams({
        marca: options.brand || "",
        categoria: options.category || "",
        q: term,
      });
      location.href = "/?" + params + "#catalogo";
      return;
    }
    setFilters({ ...emptyFilters, ...options });
    setQuery(term);
    setLimit(12);
    document.getElementById("catalogo")?.scrollIntoView();
  }
  function add(p, v) {
    if (p.status === "indisponível") return;
    setCart((old) => {
      const idx = old.findIndex((r) => r.id === p.id && r.variant === v);
      return idx < 0
        ? [...old, { id: p.id, variant: v, qty: 1 }]
        : old.map((r, i) => (i === idx ? { ...r, qty: r.qty + 1 } : r));
    });
    setAdded(p.name);
    setPanel("cart");
  }
  function quantity(index, n) {
    setCart((old) =>
      old
        .map((r, i) => (i === index ? { ...r, qty: n } : r))
        .filter((r) => r.qty > 0),
    );
  }
  function changeVariant(index, v) {
    setCart((old) => {
      const changed = old.map((r, i) =>
        i === index ? { ...r, variant: v } : r,
      );
      return changed.reduce((acc, r) => {
        const match = acc.find((a) => a.id === r.id && a.variant === r.variant);
        if (match) match.qty += r.qty;
        else acc.push({ ...r });
        return acc;
      }, []);
    });
  }
  const close = () => setPanel("");
  const related = selected
    ? sorted
        .filter((p) => p.id !== selected.id && p.category === selected.category)
        .slice(0, 4)
    : [];
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Pular para o conteúdo
      </a>
      <div className="announcement">
        <Sparkles size={12} /> Curadoria de beleza <span>✦</span> Atendimento
        pelo WhatsApp
      </div>
      <header data-ready={ready}>
        <div className="shell nav">
          <Logo />
          <nav aria-label="Navegação principal">
            <a className={!selected ? "active" : ""} href="/">
              Início
            </a>
            <button onClick={() => setPanel("brands")}>
              Marcas <ChevronDown size={12} />
            </button>
            <button onClick={() => setPanel("categories")}>
              Categorias <ChevronDown size={12} />
            </button>
            <button onClick={() => browse()}>Catálogo</button>
            <a href="/#como-pedir">Como pedir</a>
          </nav>
          <div className="navActions">
            <button
              aria-label="Pesquisar produtos"
              className="searchBtn"
              onClick={() => setPanel("search")}
            >
              <Search size={19} />
            </button>
            <button className="bag" onClick={() => setPanel("cart")}>
              <ShoppingBag size={16} />
              <span>Sacola</span>
              <b>{count}</b>
            </button>
            <button
              className="mobileMenu"
              aria-label="Abrir menu"
              onClick={() => setPanel("menu")}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        {selected ? (
          <section className="shell detail">
            <a className="back" href="/#catalogo">
              ← Voltar ao catálogo
            </a>
            <div className="detailGrid">
              <div className="detailPhoto">
                <Picture p={selected} variant={variant} />
              </div>
              <div>
                <span className="eyebrow">
                  {selected.brand} / {selected.line}
                </span>
                <h1>{selected.name}</h1>
                <p>
                  {selected.description ||
                    [selected.type, selected.line, selected.size].join(" · ")}
                </p>
                <dl>
                  {[
                    ["Categoria", selected.category],
                    ["Tipo", selected.type],
                    ["Apresentação", selected.size],
                    [
                      "Disponibilidade",
                      selected.status === "consultar"
                        ? "Sob consulta"
                        : selected.status,
                    ],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {selected.features.length > 0 && (
                  <ul className="facts">
                    {selected.features.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                )}
                {selected.variants.length > 0 && (
                  <label>
                    Variação
                    <select
                      aria-label="Variação"
                      value={variant}
                      onChange={(e) => setVariant(e.target.value)}
                    >
                      {selected.variants.map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                )}
                <button
                  disabled={selected.status === "indisponível"}
                  className="primary"
                  onClick={() => add(selected, variant)}
                >
                  <ShoppingBag size={16} />
                  Adicionar à sacola
                </button>
                <a
                  className="source"
                  href={selected.source}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ficha oficial da marca <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
            <h2>Você também pode gostar</h2>
            <div className="productGrid">
              {related.map((p) => (
                <ProductCard key={p.id} p={p} onAdd={add} />
              ))}
            </div>
          </section>
        ) : (
          <>
            <section
              ref={hero}
              className={"hero slide" + slide}
              aria-label="Coleções em destaque"
            >
              <div
                key={current.photo}
                className="heroImage"
                style={{ backgroundImage: "url(/" + current.photo + ".jpg)" }}
              />
              <div className="heroShade" />
              <div className="glints" aria-hidden="true">
                {Array.from({ length: 6 }, (_, i) => (
                  <i key={i} style={{ "--i": i }} />
                ))}
              </div>
              <div className="shell heroInner">
                <motion.div
                  key={slide}
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="heroCopy"
                >
                  <div className="eyebrow">
                    <span className="rule" /> CURADORIA DE BELEZA
                  </div>
                  <h1>
                    {current.title}
                    <br />
                    <em>{current.accent}</em>
                  </h1>
                  <p>{current.text}</p>
                  <button
                    className="primary"
                    onClick={() =>
                      browse(slide ? { category: current.category } : {})
                    }
                  >
                    Explorar catálogo <ArrowRight size={18} />
                  </button>
                </motion.div>
                <div className="heroFoot">
                  <div className="slideSelect">
                    <strong>0{slide + 1}</strong>
                    {slides.map((s, i) => (
                      <button
                        key={i}
                        aria-label={"Mostrar coleção " + s.label}
                        aria-pressed={i === slide}
                        onClick={() => setSlide(i)}
                        className={i === slide ? "on" : ""}
                      />
                    ))}
                    <span>03</span>
                  </div>
                  <span className="collectionCredit">
                    {current.brand} <span>/</span> {current.label}
                  </span>
                  <div className="heroArrows">
                    <button
                      aria-label="Coleção anterior"
                      onClick={() => setSlide((slide + 2) % 3)}
                    >
                      <ChevronLeft size={17} />
                    </button>
                    <button
                      aria-label="Próxima coleção"
                      onClick={() => setSlide((slide + 1) % 3)}
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </section>
            <section className="brandsBar" id="marcas">
              <div className="shell brandRow">
                <span className="eyebrow">NOSSAS MARCAS</span>
                {brands.map((b) => (
                  <button
                    key={b}
                    onClick={() => browse({ brand: b })}
                    aria-label={"Ver produtos " + b}
                  >
                    <Brand brand={b} />
                  </button>
                ))}
              </div>
            </section>
            <section className="shell collectionSection" id="categorias">
              <div className="eyebrow">
                <span className="rule" /> EXPLORE A CURADORIA
              </div>
              <div className="sectionHead">
                <h2>
                  Compre por <em>categoria</em>
                </h2>
                <div className="arrows">
                  <button
                    aria-label="Categorias anteriores"
                    onClick={() =>
                      setCatStart(
                        (catStart + collections.length - 1) %
                          collections.length,
                      )
                    }
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    aria-label="Próximas categorias"
                    onClick={() =>
                      setCatStart((catStart + 1) % collections.length)
                    }
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
              <div className="collectionGrid">
                {Array.from(
                  { length: catCols },
                  (_, i) => collections[(catStart + i) % collections.length],
                ).map(([name, pic]) => (
                  <button
                    key={name}
                    onClick={() => browse({ category: name })}
                    className={"collectionTile cat" + pic}
                  >
                    {pic ? (
                      <img src={"/" + pic + ".jpg"} alt="" loading="lazy" />
                    ) : (
                      <span className="noCat">
                        <ShoppingBag />
                      </span>
                    )}
                    <div>
                      <span>{name}</span>
                      <ArrowUpRight size={19} />
                    </div>
                  </button>
                ))}
              </div>
            </section>
            <Featured
              products={sorted}
              browse={browse}
              renderCard={(p) => <ProductCard key={p.id} p={p} onAdd={add} />}
            />
            <section className="catalogSection" id="catalogo">
              <div className="shell">
                <div className="eyebrow">
                  <span className="rule" /> SELEÇÃO GESSIANA
                </div>
                <div className="sectionHead">
                  <h2>
                    Nosso <em>catálogo</em>
                  </h2>
                  <button
                    className="filterButton"
                    aria-expanded={showFilters}
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <SlidersHorizontal size={16} /> Filtros
                  </button>
                </div>
                <div className="catalogBar">
                  <div className="brandFilters">
                    {["", ...brands].map((b) => (
                      <button
                        key={b}
                        className={filters.brand === b ? "chosen" : ""}
                        onClick={() => {
                          setFilters({ ...filters, brand: b, line: "" });
                          setLimit(12);
                        }}
                      >
                        {b || "Todas as marcas"}
                      </button>
                    ))}
                  </div>
                  <label className="searchInput">
                    <Search size={17} />
                    <input
                      aria-label="Buscar no catálogo"
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        setLimit(12);
                      }}
                      placeholder="Pesquisar produtos"
                    />
                  </label>
                </div>
                {showFilters && (
                  <div className="filterGrid">
                    {[
                      ["category", "Categoria", allCategories],
                      [
                        "line",
                        "Linha",
                        [
                          ...new Set(
                            products
                              .filter(
                                (p) =>
                                  !filters.brand || p.brand === filters.brand,
                              )
                              .map((p) => p.line),
                          ),
                        ].sort(),
                      ],
                      [
                        "type",
                        "Subcategoria",
                        [...new Set(products.map((p) => p.type))].sort(),
                      ],
                      [
                        "feature",
                        "Característica",
                        [
                          "Feminino",
                          "Masculino",
                          "Unissex",
                          "Infantil",
                          "Refil",
                          "Vegano",
                        ],
                      ],
                    ].map(([key, label, options]) => (
                      <label key={key}>
                        {label}
                        <select
                          aria-label={label}
                          value={filters[key]}
                          onChange={(e) => {
                            setFilters({ ...filters, [key]: e.target.value });
                            setLimit(12);
                          }}
                        >
                          <option value="">Todas</option>
                          {options.map((o) => (
                            <option key={o}>{o}</option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                )}
                <div className="resultCount">
                  {filtered.length} produtos{" "}
                  {filters.category && "· " + filters.category}
                  {(query || Object.values(filters).some(Boolean)) && (
                    <button
                      onClick={() => {
                        setFilters(emptyFilters);
                        setQuery("");
                      }}
                    >
                      Limpar filtros <X size={12} />
                    </button>
                  )}
                </div>
                <div className="productGrid">
                  {filtered.slice(0, limit).map((p) => (
                    <ProductCard key={p.id} p={p} onAdd={add} />
                  ))}
                </div>
                {!filtered.length && (
                  <p className="empty">
                    Nenhum produto encontrado. Experimente outra combinação de
                    filtros.
                  </p>
                )}
                {filtered.length > limit && (
                  <button className="load" onClick={() => setLimit(limit + 12)}>
                    Carregar mais produtos <Plus size={15} />
                  </button>
                )}
              </div>
            </section>
            <section id="como-pedir" className="shell how">
              <div className="eyebrow">
                <span className="rule" /> ATENDIMENTO PERSONALIZADO
              </div>
              <h2>
                Como <em>pedir</em>
              </h2>
              <div className="steps">
                {[
                  [
                    Sparkles,
                    "Explore a curadoria",
                    "Encontre produtos por marca, linha ou categoria.",
                  ],
                  [
                    ShoppingBag,
                    "Monte sua sacola",
                    "Escolha seus produtos, variações e quantidades.",
                  ],
                  [
                    MessageCircle,
                    "Converse com a loja",
                    "Envie sua seleção pelo WhatsApp para consultar disponibilidade e valores.",
                  ],
                ].map(([Icon, title, t]) => (
                  <div key={title}>
                    <Icon size={22} />
                    <h3>{title}</h3>
                    <p>{t}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
      <footer>
        <div className="shell">
          <Logo />
          <a href={contact} target="_blank" rel="noreferrer">
            <MessageCircle size={17} />
            Falar pelo WhatsApp <ArrowUpRight size={15} />
          </a>
        </div>
      </footer>
      {panel && (
        <Overlay
          key={panel}
          panel={panel === "cart" ? "drawer" : "popup"}
          close={close}
        >
          <PanelTitle
            title={
              {
                cart: "Sua sacola",
                search: "Pesquisar",
                brands: "Nossas marcas",
                categories: "Categorias",
                menu: "Menu",
              }[panel]
            }
            close={close}
          />
          {panel === "cart" ? (
            <>
              {!count ? (
                <div className="empty">
                  <ShoppingBag />
                  <h3>Sua sacola está vazia</h3>
                  <button className="primary" onClick={() => browse()}>
                    Explorar catálogo <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="cartMeta">
                    {count} {count === 1 ? "unidade" : "unidades"}
                    <button onClick={() => setCart([])}>Limpar sacola</button>
                  </div>
                  <div className="cartItems">
                    {rows.map((r, i) => (
                      <article className="cartItem" key={r.id + r.variant}>
                        <div className="cartPhoto">
                          <Picture p={r.product} variant={r.variant} />
                        </div>
                        <div>
                          <small>{r.product.brand}</small>
                          <h3>{r.product.name}</h3>
                          <small>{r.product.size}</small>
                          {r.product.variants.length > 0 && (
                            <select
                              aria-label="Variação na sacola"
                              value={r.variant}
                              onChange={(e) => changeVariant(i, e.target.value)}
                            >
                              {r.product.variants.map((v) => (
                                <option key={v}>{v}</option>
                              ))}
                            </select>
                          )}
                          <div className="qty">
                            <button
                              aria-label="Diminuir quantidade"
                              onClick={() => quantity(i, r.qty - 1)}
                            >
                              <Minus size={12} />
                            </button>
                            {r.qty}
                            <button
                              aria-label="Aumentar quantidade"
                              onClick={() => quantity(i, r.qty + 1)}
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        </div>
                        <button
                          className="remove"
                          aria-label={"Remover " + r.product.name}
                          onClick={() => quantity(i, 0)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </article>
                    ))}
                  </div>
                  <div className="cartEnd">
                    <a
                      className="primary"
                      href={whatsappLink(orderMessage(rows))}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle size={17} />
                      Enviar pedido pelo WhatsApp
                    </a>
                    <button onClick={close}>Continuar navegando</button>
                  </div>
                </>
              )}
            </>
          ) : panel === "search" ? (
            <>
              <label className="searchInput">
                <Search size={18} />
                <input
                  autoFocus
                  placeholder="Produto, marca ou linha"
                  aria-label="Pesquisar produto, marca ou linha"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") browse({}, query);
                  }}
                />
              </label>
              <div className="suggestions">
                {sorted
                  .filter((p) => matches(p, query))
                  .slice(0, 6)
                  .map((p) => (
                    <Link key={p.id} href={"/produto/" + p.id} onClick={close}>
                      <span>
                        <small>{p.brand}</small>
                        {p.name}
                      </span>
                      <ArrowUpRight size={15} />
                    </Link>
                  ))}
              </div>
              <button className="primary" onClick={() => browse({}, query)}>
                Ver resultados <ArrowRight size={16} />
              </button>
            </>
          ) : panel === "menu" ? (
            <div className="menuList">
              {[
                ["Início", "/"],
                ["Como pedir", "/#como-pedir"],
              ].map(([t, h]) => (
                <a key={t} href={h} onClick={close}>
                  {t}
                </a>
              ))}
              <button onClick={() => setPanel("brands")}>Marcas</button>
              <button onClick={() => setPanel("categories")}>Categorias</button>
              <button onClick={() => browse()}>Catálogo</button>
            </div>
          ) : (
            <div className="menuList">
              {(panel === "brands" ? brands : allCategories).map((k) => (
                <button
                  key={k}
                  onClick={() =>
                    browse(panel === "brands" ? { brand: k } : { category: k })
                  }
                >
                  {k}
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          )}
        </Overlay>
      )}
      <span role="status" className="sr-only">
        {added && added + " adicionado à sacola"}
      </span>
    </MotionConfig>
  );
}

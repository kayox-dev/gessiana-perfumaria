import products from "../../../data/products.json";
import Storefront from "../../../components/Storefront";
import aliases from "../../../data/aliases.json";
import { notFound, redirect } from "next/navigation";
export function generateStaticParams() {
  return [...products.map((p) => p.id), ...Object.keys(aliases)].map((id) => ({ id }));
}
export async function generateMetadata({ params }) {
  const { id } = await params;
  const key = Object.hasOwn(aliases, id) ? aliases[id] : id;
  const p = products.find((x) => x.id === key);
  return { title: p?.name, description: p?.description || p?.name };
}
export default async function ProductPage({ params }) {
  const { id } = await params;
  if (Object.hasOwn(aliases, id)) {
    if (process.env.STATIC_EXPORT === "1") return <Storefront key={aliases[id]} productId={aliases[id]} />;
    redirect("/produto/" + aliases[id]);
  }
  if (!products.some((p) => p.id === id)) notFound();
  return <Storefront key={id} productId={id} />;
}

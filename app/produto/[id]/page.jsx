import products from "../../../data/products.json";
import Storefront from "../../../components/Storefront";
import aliases from "../../../data/aliases.json";
import { notFound, redirect } from "next/navigation";
export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = products.find((x) => x.id === id);
  return { title: p?.name, description: p?.description || p?.name };
}
export default async function ProductPage({ params }) {
  const { id } = await params;
  if (Object.hasOwn(aliases, id)) redirect("/produto/" + aliases[id]);
  if (!products.some((p) => p.id === id)) notFound();
  return <Storefront key={id} productId={id} />;
}

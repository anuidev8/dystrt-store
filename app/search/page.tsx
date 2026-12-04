import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { SearchGrid } from "@/components/SearchGrid";
import { expressionTitle } from "@/lib/expressions";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Search" };
export default async function Page() {
  const items = (await getProducts()).map((p) => ({ key: p.handle, text: [p.title, p.type, ...p.expressions.map(expressionTitle)].join(" "), card: <ProductCard product={p} /> }));
  return <main id="content" className="page pad"><h1 className="title">Search</h1><SearchGrid items={items} /></main>;
}

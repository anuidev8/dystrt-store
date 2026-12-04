import Link from "next/link";
import { expressions } from "@/lib/expressions";
import { getProducts } from "@/lib/products";
import { ProductCard } from "./ProductCard";

export async function ShopGrid({ current }: { current?: string }) {
  const products = (await getProducts()).filter((p) => !current || p.expressions.includes(current));
  const e = expressions.find((x) => x.handle === current);
  return (
    <main id="content" className="page pad">
      <h1 className="title">{e?.title ?? "Shop everything"}</h1>
      <nav className="filters" aria-label="Expressions">
        <Link href="/shop" aria-current={current ? undefined : "page"}>All</Link>
        {expressions.map((x) => <Link key={x.handle} href={`/shop/${x.handle}`} aria-current={x.handle === current ? "page" : undefined}>{x.title}</Link>)}
      </nav>
      {products.length ? <div className="grid">{products.map((p) => <ProductCard key={p.handle} product={p} />)}</div> : <p>Nothing here yet. New pieces are on the way.</p>}
    </main>
  );
}

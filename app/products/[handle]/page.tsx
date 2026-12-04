import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BuyForm } from "@/components/BuyForm";
import { ProductCard } from "@/components/ProductCard";
import { expressionTitle } from "@/lib/expressions";
import { getProduct, getProducts } from "@/lib/products";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ handle: p.handle }));
}
export async function generateMetadata({ params }: PageProps<"/products/[handle]">): Promise<Metadata> {
  const p = await getProduct((await params).handle);
  return p ? { title: p.title, description: p.description.split("\n")[0], openGraph: { images: p.images.slice(0, 1).map((i) => i.url) } } : {};
}
export default async function Page({ params }: PageProps<"/products/[handle]">) {
  const { handle } = await params;
  const p = await getProduct(handle);
  if (!p) notFound();
  const expression = p.expressions.find(expressionTitle);
  const more = (await getProducts()).filter((x) => x.handle !== handle && expression && x.expressions.includes(expression)).slice(0, 4);
  return (
    <main id="content" className="page pad">
      <div className="pdp">
        <div className="shots">{p.images.map((i, n) => <Image key={i.url} src={i.url} alt={i.alt} width={i.width} height={i.height} sizes="(max-width: 760px) 100vw, 55vw" preload={n === 0} />)}</div>
        <div className="info">
          <h1 className="title">{p.title}</h1>
          <BuyForm product={{ options: p.options, variants: p.variants, price: p.price }} />
          <div className="desc">{p.description.split("\n").map((d) => <p key={d}>{d}</p>)}</div>
          <p>Made to order and shipped in the U.S. Rates are shown at checkout.</p>
        </div>
      </div>
      {more.length > 0 && <section className="more"><div className="head"><h2>More from {expressionTitle(expression)}</h2></div><div className="grid">{more.map((x) => <ProductCard key={x.handle} product={x} />)}</div></section>}
    </main>
  );
}

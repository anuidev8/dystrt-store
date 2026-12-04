import Image from "next/image";
import Link from "next/link";
import { expressionTitle } from "@/lib/expressions";
import type { Product } from "@/lib/types";
import { QuickAdd } from "./QuickAdd";

export function ProductCard({ product: p }: { product: Product }) {
  const img = p.images[0];
  const expression = p.expressions.map(expressionTitle).find(Boolean);
  return (
    <article className="prod">
      <Link href={`/products/${p.handle}`}>
        {img && <Image className={img.width > img.height ? "flat" : undefined} src={img.url} alt={img.alt} width={img.width} height={img.height} sizes="(max-width: 1180px) 50vw, 25vw" />}
        <div className="pinfo"><h3>{p.title}</h3><p>{expression}</p><p className="price">{p.price ?? "Price soon"}</p></div>
      </Link>
      <QuickAdd product={{ title: p.title, variants: p.variants }} />
    </article>
  );
}

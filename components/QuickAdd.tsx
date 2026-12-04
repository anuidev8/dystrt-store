"use client";
import { useRef, useState, useTransition } from "react";
import type { Product } from "@/lib/types";
import { useBag } from "./Bag";

/** data-interaction: quick-add. Choose size -> sizes appear -> piece lands in the bag. */
export function QuickAdd({ product }: { product: Pick<Product, "title" | "variants"> }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { add } = useBag();
  const choose = useRef<HTMLButtonElement>(null);
  // Pieces with several colours quick-add in the first one (the colour in the photo); the product page has the rest.
  const color = product.variants[0]?.options.Color;
  const sizes = product.variants.filter((v) => v.options.Color === color);
  if (!sizes.some((v) => v.available)) return <div className="buy"><button className="choose" disabled>Not available yet</button></div>;
  const pick = (id: string) => start(async () => {
    const e = await add(id);
    setError(e);
    if (!e) { setOpen(false); }
  });
  return (
    <div className="buy" data-interaction="quick-add">
      {open ? (
        <div className="sizes" role="group" aria-label={`Sizes for ${product.title}`} aria-busy={pending}>
          {sizes.map((v, i) => <button key={v.id} autoFocus={i === 0} disabled={pending || !v.available} onClick={() => pick(v.id)}>{v.options.Size ?? v.title}</button>)}
        </div>
      ) : <button ref={choose} className="choose" aria-label={`Choose size, ${product.title}`} onClick={() => setOpen(true)}>Choose size</button>}
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}

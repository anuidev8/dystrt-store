"use client";
import { useState, useTransition } from "react";
import type { Product } from "@/lib/types";
import { useBag } from "./Bag";

export function BuyForm({ product }: { product: Pick<Product, "options" | "variants" | "price"> }) {
  const first = product.variants.find((v) => v.available) ?? product.variants[0];
  const [sel, setSel] = useState<Record<string, string>>(first?.options ?? {});
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { add } = useBag();
  const variant = product.variants.find((v) => Object.entries(sel).every(([k, x]) => v.options[k] === x));
  return (
    <form style={{ display: "grid", gap: 22 }} onSubmit={(e) => { e.preventDefault(); if (variant) start(async () => setError(await add(variant.id, qty))); }}>
      <p className="price">{variant?.price ?? product.price ?? "Price soon"}</p>
      {product.options.filter((o) => o.name !== "Title").map((o) => (
        <fieldset className="opt" key={o.name}><legend>{o.name}</legend><div>
          {o.values.map((v) => <label key={v}><input type="radio" name={o.name} value={v} checked={sel[o.name] === v} onChange={() => setSel({ ...sel, [o.name]: v })} /><span>{v}</span></label>)}
        </div></fieldset>
      ))}
      <fieldset className="opt" data-interaction="quantity"><legend>Quantity</legend><div className="qty">
        <button type="button" aria-label="One less" disabled={qty === 1} onClick={() => setQty(qty - 1)}>−</button><output>{qty}</output>
        <button type="button" aria-label="One more" disabled={qty === 10} onClick={() => setQty(qty + 1)}>+</button>
      </div></fieldset>
      <button className="btn" disabled={pending || !variant?.available}>{pending ? "Adding" : variant?.available ? "Add to bag" : "Not available yet"}</button>
      {error && <p className="err" role="alert">{error}</p>}
    </form>
  );
}

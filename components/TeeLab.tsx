"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { Product } from "@/lib/types";
import type { Piece } from "@/lib/pieces";
import { useShop } from "@/lib/shop";
import { useBag } from "./Bag";
import { FittingRoom } from "./FittingRoom";

type Tee = Pick<Product, "options" | "variants" | "price"> & { art: string; handle: string; white: boolean; name: string; title: string; expression: string; text: string };

export function TeeLab({ tees }: { tees: Tee[] }) {
  const { add } = useBag();
  const { user } = useShop();
  const [colors, setColors] = useState<Record<number, string>>({});
  const [chosen, setSize] = useState<string | null>(null);
  const [error, setError] = useState<{ i: number; text: string } | null>(null);
  const [pending, start] = useTransition();
  const size = chosen ?? user?.size ?? "M";
  const colorOf = (i: number) => colors[i] ?? (tees[i].white ? "White" : "Black");
  const pieces: Piece[] = tees.map((t, i) => ({ id: t.art, title: t.title, art: t.art, cloth: colorOf(i) === "White" ? "w" : "k" }));

  return (
    <FittingRoom page="lab" pieces={pieces}
      say={(i) => <><h1><span>{tees[i].expression}</span> <b>{tees[i].name}.</b></h1><p>{tees[i].text}</p></>}
      faces={(who) => <>Worn by the <b>{who}</b></>}
      panel={(i) => {
        const tee = tees[i], color = colorOf(i), option = (name: string) => tee.options.find((o) => o.name === name)?.values ?? [];
        const variant = tee.variants.find((v) => v.options.Size === size && (!v.options.Color || v.options.Color === color));
        const price = variant?.price ?? tee.price ?? "Price soon";
        return <>
          <h2>You’re wearing</h2>
          <p className="nm2" aria-live="polite"><b>{tee.title}</b><span>{price}</span></p>
          <form className="f" onSubmit={(e) => { e.preventDefault(); if (variant) start(async () => { const text = await add(variant.id); setError(text ? { i, text } : null); }); }}>
            {option("Color").length > 0 && <fieldset className="opt"><legend>Color</legend><div>{option("Color").map((c) => <label key={c}><input type="radio" name="color" checked={c === color} onChange={() => setColors({ ...colors, [i]: c })} /><span>{c}</span></label>)}</div></fieldset>}
            <fieldset className="opt"><legend>Size{user && `, yours is ${user.size}`}</legend><div>{option("Size").map((s) => <label key={s}><input type="radio" name="size" checked={s === size} onChange={() => setSize(s)} /><span>{s}</span></label>)}</div></fieldset>
            <button className="btn" disabled={pending || !variant?.available}>{pending ? "Adding" : variant?.available ? "Add to bag" : "Not available yet"}<span className="pm">{price}</span></button>
            {error?.i === i && <p className="err" role="alert">{error.text}</p>}
            <Link className="link det" href={`/products/${tee.handle}`}>See full details</Link>
          </form>
        </>;
      }} />
  );
}

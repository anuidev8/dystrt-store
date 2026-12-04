import type { Metadata } from "next";
import { TeeLab } from "@/components/TeeLab";
import { expressionTitle } from "@/lib/expressions";
import { isWhite, TEES } from "@/lib/pieces";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = { title: "Tee Lab", description: "Try the DY//STRT tees on. Change the tee, change who wears it, turn around and zoom in on the print." };

export default async function Page() {
  const products = await getProducts();
  const tees = Object.entries(TEES).flatMap(([handle, art]) => {
    const p = products.find((x) => x.handle === handle);
    return p ? [{ art, handle, white: isWhite(art), name: p.title.replace(/ Tee$/, ""), title: p.title, expression: p.expressions.map(expressionTitle).find(Boolean) ?? "", text: p.description.split("\n")[0], price: p.price, options: p.options, variants: p.variants }] : [];
  });
  return tees.length ? <TeeLab tees={tees} /> : <main id="content" className="page pad"><h1 className="title">Tee Lab</h1><p>The tees are on their way back.</p></main>;
}

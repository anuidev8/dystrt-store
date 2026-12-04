import "server-only";
import { cookies, headers } from "next/headers";
import { cop, examplePrice, getProducts } from "./products";
import { addToShopifyCart, getShopifyCart, isLive, removeFromShopifyCart, updateShopifyCart } from "./shopify";
import { emptyCart, type Cart } from "./types";

const LIVE = "dystrt_cart", LOCAL = "dystrt_bag";
const opts = { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 10 } as const;
const buyerIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim();

async function readLocal(): Promise<Record<string, number>> {
  try { return JSON.parse((await cookies()).get(LOCAL)?.value ?? "{}"); } catch { return {}; }
}
async function localCart(bag: Record<string, number>): Promise<Cart> {
  const products = await getProducts();
  let total = 0;
  const lines = Object.entries(bag).flatMap(([id, quantity]) => {
    const p = products.find((x) => x.variants.some((v) => v.id === id));
    const v = p?.variants.find((x) => x.id === id);
    if (!p || !v) return [];
    const amount = examplePrice(p.type) * quantity;
    total += amount;
    return [{ id, title: p.title, variant: v.title, quantity, price: cop(amount), image: p.images[0] ?? null, handle: p.handle }];
  });
  return { lines, count: lines.reduce((n, l) => n + l.quantity, 0), total: cop(total), checkoutUrl: "/checkout" };
}

export async function getCart(): Promise<Cart> {
  if (!isLive) return localCart(await readLocal());
  const id = (await cookies()).get(LIVE)?.value;
  return (id && (await getShopifyCart(id, await buyerIp()))) || emptyCart;
}
export async function addLine(variantId: string, quantity: number): Promise<Cart> {
  const variant = (await getProducts()).flatMap((p) => p.variants).find((v) => v.id === variantId);
  if (!variant?.available) throw new Error("This size is not available");
  const jar = await cookies();
  if (isLive) {
    const r = await addToShopifyCart(jar.get(LIVE)?.value, variantId, quantity, await buyerIp());
    jar.set(LIVE, r.id, opts);
    return r.cart;
  }
  const bag = await readLocal();
  bag[variantId] = Math.min((bag[variantId] ?? 0) + quantity, 10);
  jar.set(LOCAL, JSON.stringify(bag), opts);
  return localCart(bag);
}
/** Sets how many of a piece are in the bag. 0 takes it out. */
export async function setLine(lineId: string, quantity: number): Promise<Cart> {
  const jar = await cookies();
  if (isLive) {
    const id = jar.get(LIVE)?.value;
    if (!id) return emptyCart;
    return (quantity ? await updateShopifyCart(id, lineId, quantity, await buyerIp()) : await removeFromShopifyCart(id, lineId, await buyerIp())).cart;
  }
  const bag = await readLocal();
  if (!quantity) delete bag[lineId]; else if (lineId in bag) bag[lineId] = quantity;
  jar.set(LOCAL, JSON.stringify(bag), opts);
  return localCart(bag);
}
/** Empties the test bag after a test order. Shopify empties the real one. */
export async function clearLocal(): Promise<Cart> {
  if (isLive) return getCart();
  (await cookies()).delete(LOCAL);
  return emptyCart;
}

import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import catalog from "@/data/catalog.json";
import { fetchProducts, isLive } from "./shopify";
import type { Product } from "./types";

/** Example prices for the test store. Real prices come from Shopify. */
export const examplePrice = (type: string) => (type === "Hoodie" ? 220_000 : 120_000);
export const cop = (n: number) => `$${n.toLocaleString("en-US")} COP`;
const local = (catalog as unknown as Product[]).map((p) => {
  const price = cop(examplePrice(p.type));
  return { ...p, price, variants: p.variants.map((v) => ({ ...v, price })) };
});

/** Every product, from Shopify when connected, otherwise from data/catalog.json. Card photos are added by handle. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  if (!isLive) return local;
  const live = await fetchProducts();
  return live.map((p) => {
    const lead = local.find((l) => l.handle === p.handle)?.images.find((i) => !i.url.endsWith("-flat.webp"));
    return lead ? { ...p, images: [lead, ...p.images] } : p;
  });
}
export const getProduct = async (handle: string) => (await getProducts()).find((p) => p.handle === handle);

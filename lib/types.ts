export type Img = { url: string; alt: string; width: number; height: number };
export type Variant = { id: string; title: string; available: boolean; price: string | null; options: Record<string, string> };
export type Product = {
  handle: string; title: string; type: string; description: string; expressions: string[];
  images: Img[]; price: string | null; options: { name: string; values: string[] }[]; variants: Variant[];
};
export type CartLine = { id: string; title: string; variant: string; quantity: number; price: string | null; image: Img | null; handle: string };
/** checkoutUrl is Shopify's checkout, or /checkout in the test store. */
export type Cart = { lines: CartLine[]; count: number; total: string | null; checkoutUrl: string | null };
export const emptyCart: Cart = { lines: [], count: 0, total: null, checkoutUrl: null };

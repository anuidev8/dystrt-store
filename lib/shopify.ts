import "server-only";
import type { Cart, Img, Product } from "./types";

const API_VERSION = "2026-10";
const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
export const isLive = Boolean(domain && token);

type Money = { amount: string; currencyCode: string };
type RawImage = { url: string; altText: string | null; width: number | null; height: number | null };
const money = (m: Money) => new Intl.NumberFormat("en-US", { style: "currency", currency: m.currencyCode }).format(Number(m.amount));
const image = (i: RawImage, alt: string): Img => ({ url: i.url, alt: i.altText ?? alt, width: i.width ?? 1200, height: i.height ?? 1200 });

async function query<T>(q: string, variables: Record<string, unknown> = {}, buyerIp?: string): Promise<T> {
  const res = await fetch(`https://${domain}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": token!,
      ...(buyerIp ? { "Shopify-Storefront-Buyer-IP": buyerIp } : {}),
    },
    body: JSON.stringify({ query: q, variables }),
    signal: AbortSignal.timeout(10_000),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`Shopify ${res.status}: ${JSON.stringify(json.errors ?? json).slice(0, 300)}`);
  return json.data as T;
}

type RawProduct = {
  handle: string; title: string; productType: string; description: string; tags: string[];
  collections: { nodes: { handle: string }[] }; images: { nodes: RawImage[] };
  options: { name: string; optionValues: { name: string }[] }[];
  variants: { nodes: { id: string; title: string; availableForSale: boolean; price: Money; selectedOptions: { name: string; value: string }[] }[] };
};

export async function fetchProducts(): Promise<Product[]> {
  const all: RawProduct[] = [];
  let after: string | null = null;
  do {
    const data: { products: { nodes: RawProduct[]; pageInfo: { hasNextPage: boolean; endCursor: string } } } = await query(
      `query($after: String) { products(first: 50, after: $after) { pageInfo { hasNextPage endCursor } nodes {
        handle title productType description tags
        collections(first: 10) { nodes { handle } }
        images(first: 8) { nodes { url altText width height } }
        options { name optionValues { name } }
        variants(first: 100) { nodes { id title availableForSale price { amount currencyCode } selectedOptions { name value } } }
      } } }`, { after });
    all.push(...data.products.nodes);
    after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null;
  } while (after);

  return all.map((p) => {
    // Products still tagged "placeholder-price" must never be shown with, or sold at, that price.
    const placeholder = p.tags.includes("placeholder-price");
    const variants = p.variants.nodes.map((v) => ({
      id: v.id, title: v.title, available: v.availableForSale && !placeholder, price: placeholder ? null : money(v.price),
      options: Object.fromEntries(v.selectedOptions.map((o) => [o.name, o.value])),
    }));
    return {
      handle: p.handle, title: p.title, type: p.productType, description: p.description,
      expressions: [...new Set([...p.collections.nodes.map((c) => c.handle), ...p.tags])],
      images: p.images.nodes.map((i) => image(i, p.title)), price: variants[0]?.price ?? null,
      options: p.options.map((o) => ({ name: o.name, values: o.optionValues.map((v) => v.name) })), variants,
    };
  });
}

export type Page = { title: string; html: string };
/** Store policies and journal articles, written in Shopify admin. */
export async function fetchPolicies(): Promise<Page[]> {
  type P = { title: string; body: string } | null;
  const d = await query<{ shop: Record<string, P> }>(`{ shop { shippingPolicy { title body } refundPolicy { title body } privacyPolicy { title body } termsOfService { title body } } }`);
  return Object.values(d.shop).flatMap((p) => (p?.body ? [{ title: p.title, html: p.body }] : []));
}
export async function fetchArticles(): Promise<Page[]> {
  const d = await query<{ articles: { nodes: { title: string; contentHtml: string }[] } }>(`{ articles(first: 20, sortKey: PUBLISHED_AT, reverse: true) { nodes { title contentHtml } } }`);
  return d.articles.nodes.map((a) => ({ title: a.title, html: a.contentHtml }));
}

const CART = `id checkoutUrl totalQuantity cost { subtotalAmount { amount currencyCode } }
  lines(first: 100) { nodes { id quantity cost { totalAmount { amount currencyCode } }
    merchandise { ... on ProductVariant { title image { url altText width height } product { title handle } } } } }`;
type RawCart = {
  id: string; checkoutUrl: string; totalQuantity: number; cost: { subtotalAmount: Money };
  lines: { nodes: { id: string; quantity: number; cost: { totalAmount: Money }; merchandise: { title: string; image: RawImage | null; product: { title: string; handle: string } } }[] };
};
type CartPayload = { cart: RawCart | null; userErrors: { message: string }[] };

const toCart = (c: RawCart): Cart => ({
  count: c.totalQuantity, total: money(c.cost.subtotalAmount), checkoutUrl: c.checkoutUrl,
  lines: c.lines.nodes.map((l) => ({
    id: l.id, title: l.merchandise.product.title, variant: l.merchandise.title, quantity: l.quantity, handle: l.merchandise.product.handle,
    price: money(l.cost.totalAmount), image: l.merchandise.image && image(l.merchandise.image, l.merchandise.product.title),
  })),
});
function unwrap(p: CartPayload) {
  if (!p.cart || p.userErrors.length) throw new Error(p.userErrors[0]?.message ?? "Cart not available");
  return { id: p.cart.id, cart: toCart(p.cart) };
}

export async function getShopifyCart(id: string, ip?: string) {
  const d = await query<{ cart: RawCart | null }>(`query($id: ID!) { cart(id: $id) { ${CART} } }`, { id }, ip);
  return d.cart && toCart(d.cart);
}
export async function addToShopifyCart(id: string | undefined, merchandiseId: string, quantity: number, ip?: string) {
  const lines = [{ merchandiseId, quantity }];
  if (id && (await getShopifyCart(id, ip))) {
    const d = await query<{ cartLinesAdd: CartPayload }>(
      `mutation($id: ID!, $lines: [CartLineInput!]!) { cartLinesAdd(cartId: $id, lines: $lines) { cart { ${CART} } userErrors { message } } }`, { id, lines }, ip);
    return unwrap(d.cartLinesAdd);
  }
  const d = await query<{ cartCreate: CartPayload }>(
    `mutation($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) { cart { ${CART} } userErrors { message } } }`, { lines }, ip);
  return unwrap(d.cartCreate);
}
export async function removeFromShopifyCart(id: string, lineId: string, ip?: string) {
  const d = await query<{ cartLinesRemove: CartPayload }>(
    `mutation($id: ID!, $ids: [ID!]!) { cartLinesRemove(cartId: $id, lineIds: $ids) { cart { ${CART} } userErrors { message } } }`, { id, ids: [lineId] }, ip);
  return unwrap(d.cartLinesRemove);
}
export async function updateShopifyCart(id: string, lineId: string, quantity: number, ip?: string) {
  const d = await query<{ cartLinesUpdate: CartPayload }>(
    `mutation($id: ID!, $lines: [CartLineUpdateInput!]!) { cartLinesUpdate(cartId: $id, lines: $lines) { cart { ${CART} } userErrors { message } } }`, { id, lines: [{ id: lineId, quantity }] }, ip);
  return unwrap(d.cartLinesUpdate);
}

import "server-only";
import { cacheLife } from "next/cache";
import { fetchArticles, fetchPolicies, isLive, type Page } from "./shopify";

/** Text pages from Shopify. A missing permission leaves the page empty instead of breaking the site. */
export async function getPages(kind: "policies" | "articles"): Promise<Page[]> {
  "use cache";
  cacheLife("minutes");
  if (!isLive) return [];
  try { return await (kind === "policies" ? fetchPolicies() : fetchArticles()); } catch (e) { console.error(e); return []; }
}

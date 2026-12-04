import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Checkout } from "@/components/Checkout";
import { isLive } from "@/lib/shopify";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

/** Test store only. On a live store Shopify has this page. */
export default function Page() {
  if (isLive) notFound();
  return <Checkout />;
}

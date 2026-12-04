import type { Metadata } from "next";
import { ShopGrid } from "@/components/ShopGrid";

export const metadata: Metadata = { title: "Shop" };
export default function Page() { return <ShopGrid />; }

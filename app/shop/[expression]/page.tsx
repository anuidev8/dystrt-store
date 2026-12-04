import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopGrid } from "@/components/ShopGrid";
import { expressions, expressionTitle } from "@/lib/expressions";

export const generateStaticParams = () => expressions.map((e) => ({ expression: e.handle }));
export async function generateMetadata({ params }: PageProps<"/shop/[expression]">): Promise<Metadata> {
  return { title: expressionTitle((await params).expression) || "Shop" };
}
export default async function Page({ params }: PageProps<"/shop/[expression]">) {
  const { expression } = await params;
  if (!expressionTitle(expression)) notFound();
  return <ShopGrid current={expression} />;
}

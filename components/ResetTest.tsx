"use client";
import { resetShop } from "@/lib/shop";
import { useBag } from "./Bag";

export function ResetTest() {
  const { clear } = useBag();
  return <button className="link" onClick={() => { resetShop(); clear(); }}>Start the test again</button>;
}

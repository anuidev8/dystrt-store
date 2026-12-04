"use client";
import { useSyncExternalStore } from "react";
import type { CartLine } from "./types";

/** Test store only: accounts and orders live in this browser until Shopify is connected. */
export type Details = { email: string; name: string; address: string; city: string; zip: string; country: string };
export type Account = Details & { size: string };
export type Order = { n: string; date: string; owner: string; lines: CartLine[]; total: string | null; to: Details };
export type Person = "skater" | "designer" | "dj" | "barber";
type Shop = { ready: boolean; who: Person; email: string | null; accounts: Record<string, Account>; orders: Order[]; draft: Partial<Details> };

const KEY = "dystrt-test";
const blank: Shop = { ready: false, who: "skater", email: null, accounts: {}, orders: [], draft: {} };
let shop: Shop | null = null;
const listeners = new Set<() => void>();

function read(): Shop {
  if (!shop) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch {}
    shop = { ...blank, ...saved, ready: true };
  }
  return shop;
}
export function setShop(change: Partial<Shop>) {
  shop = { ...read(), ...change };
  try { localStorage.setItem(KEY, JSON.stringify(shop)); } catch {}
  listeners.forEach((l) => l());
}
export const resetShop = () => setShop({ ...blank, ready: true });
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useShop() {
  const s = useSyncExternalStore(subscribe, read, () => blank);
  return { ...s, user: s.email ? s.accounts[s.email] ?? null : null };
}

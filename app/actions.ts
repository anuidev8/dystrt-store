"use server";
import { addLine, clearLocal, setLine } from "@/lib/cart";
import type { Cart } from "@/lib/types";

type Result = { cart: Cart } | { error: string };
async function run(work: Promise<Cart>): Promise<Result> {
  try { return { cart: await work }; } catch (e) { console.error(e); return { error: "That didn't work. Please try again." }; }
}
export async function addToBag(variantId: string, quantity = 1) {
  return run(addLine(String(variantId), Math.min(10, Math.max(1, Math.trunc(Number(quantity)) || 1))));
}
export async function setQuantity(lineId: string, quantity: number) {
  return run(setLine(String(lineId), Math.min(10, Math.max(0, Math.trunc(Number(quantity)) || 0))));
}
export async function emptyBag() { return run(clearLocal()); }

export type FormState = "idle" | "done" | "error";
/** Sends sign-ups and stories to FORMS_WEBHOOK_URL as JSON. */
export async function sendForm(_: FormState, data: FormData): Promise<FormState> {
  const url = process.env.FORMS_WEBHOOK_URL;
  const text = (k: string, max: number) => String(data.get(k) ?? "").trim().slice(0, max);
  const email = text("email", 254);
  if (!url || !/^\S+@\S+\.\S+$/.test(email)) return "error";
  try {
    const res = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ form: text("form", 20), email, name: text("name", 120), story: text("story", 10_000), interests: data.getAll("interests").slice(0, 5).map((i) => String(i).slice(0, 40)) }),
    });
    return res.ok ? "done" : "error";
  } catch (e) { console.error(e); return "error"; }
}

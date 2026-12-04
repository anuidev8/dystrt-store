"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toPiece, toPieces } from "@/lib/pieces";
import { setShop, useShop, type Details } from "@/lib/shop";
import type { Cart } from "@/lib/types";
import { useBag } from "./Bag";
import { Bill, Field } from "./Bill";
import { FittingRoom } from "./FittingRoom";
import { Thumb } from "./Thumb";

const STEPS = ["Delivery", "Payment"];
const TEST: Details = { email: "alex@example.com", name: "Alex Rivera", address: "Calle 10 # 43-21", city: "Medellín", zip: "050021", country: "Colombia" };
/** The summary is always open on wide screens and folds on phones. */
const unfold = (el: HTMLDetailsElement | null) => { if (el && !matchMedia("(max-width:760px)").matches) el.open = true; };

/** Test checkout. Once Shopify is connected the bag goes to Shopify's own checkout instead. */
export function Checkout() {
  const bag = useBag(), shop = useShop(), router = useRouter();
  const [chosen, setStep] = useState<number | null>(null);
  const [paid, setPaid] = useState<Cart | null>(null); // keeps the order on screen while the bag empties
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const cart = paid ?? bag.cart, ready = bag.ready && shop.ready;
  const d: Partial<Details> = { ...shop.user, ...shop.draft };
  const step = chosen ?? (d.email && d.name && d.address && d.city ? 1 : 0);

  // Next keeps visited pages in memory, so leave this one clean for the next order.
  useEffect(() => () => { setPaid(null); setBusy(false); setStep(null); setError(""); }, []);
  function go(to: number) {
    setError(""); setStep(to); scrollTo(0, 0);
    requestAnimationFrame(() => [...document.querySelectorAll<HTMLElement>(".wear")].find((e) => e.offsetWidth)?.focus({ preventScroll: true }));
  }
  async function pay(card: FormDataEntryValue | null) {
    setBusy(true); setError("");
    await new Promise((r) => setTimeout(r, 900));
    if (card !== "ok") { setBusy(false); setError("The card was declined. Nothing was charged. Try the other card."); return; }
    setPaid(cart);
    const problem = await bag.clear();
    if (problem) { setPaid(null); setBusy(false); setError(problem); return; }
    const to = { ...d, email: d.email!.trim().toLowerCase() } as Details;
    const date = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const order = { n: `#T${1001 + shop.orders.length}`, date, owner: shop.email ?? to.email, lines: cart.lines, total: cart.total, to };
    setShop({
      orders: [order, ...shop.orders],
      ...(shop.user && { accounts: { ...shop.accounts, [shop.user.email]: { ...shop.user, ...to, email: shop.user.email } }, draft: {} }),
    });
    router.push("/order");
  }

  return (
    <FittingRoom page="checkout" pieces={toPieces(cart.lines)} loading={!ready || !cart.lines.length} panelKey={`${ready}${step}`}
      say={() => <>
        <h1><span>Almost</span> <b>yours.</b></h1>
        {cart.lines.length > 0 && <details className="sumd" data-interaction="order-summary" ref={unfold}>
          <summary><span className="ths">{cart.lines.slice(0, 3).map((l) => <span className="th" key={l.id}><Thumb piece={toPiece(l)} /></span>)}</span><span>{cart.count} {cart.count > 1 ? "pieces" : "piece"}</span><b>{cart.total}</b></summary>
          <Bill lines={cart.lines} total={cart.total} />
        </details>}
      </>}
      panel={() => !ready ? null : !cart.lines.length ? <>
        <p>Your bag is empty. Pick a size on any piece to add it.</p><Link className="btn" href="/tee-lab">Try something on</Link>
      </> : <>
        <h2>Checkout</h2>
        <ol className="steps" data-interaction="checkout-steps">{STEPS.map((name, i) => <li key={name}><button type="button" aria-current={i === step ? "step" : undefined} disabled={i > step || busy} onClick={() => go(i)}>{i + 1}. {name}</button></li>)}</ol>
        {step === 0 ? <>
          <form className="f" key={shop.email} ref={form} onSubmit={(e) => { e.preventDefault(); setShop({ draft: Object.fromEntries(new FormData(e.currentTarget)) as Details }); go(1); }}>
            <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={d.email} />
            <Field label="Full name" name="name" autoComplete="name" defaultValue={d.name} />
            <Field label="Address" name="address" autoComplete="street-address" defaultValue={d.address} />
            <div className="duo tri">
              <Field label="City" name="city" autoComplete="address-level2" defaultValue={d.city} />
              <Field label="Postal code" name="zip" autoComplete="postal-code" inputMode="numeric" defaultValue={d.zip} />
              <Field label="Country" name="country" autoComplete="country-name" defaultValue={d.country || "Colombia"} />
            </div>
            <button className="btn">Continue to payment</button>
            {!shop.user && <p className="note">Have an account? <Link href="/account?from=checkout">Log in</Link></p>}
          </form>
          <button className="link" type="button" onClick={() => form.current?.querySelectorAll("input").forEach((i) => { i.value = TEST[i.name as keyof Details]; })}>Fill in test details</button>
        </> : <form className="f" onSubmit={(e) => { e.preventDefault(); if (!busy) pay(new FormData(e.currentTarget).get("card")); }}>
          <p className="to" data-interaction="change-address"><span>Going to <b>{d.name}</b><br />{d.address}, {d.city}</span><button type="button" className="link" disabled={busy} onClick={() => go(0)}>Change</button></p>
          <label className="pay"><input type="radio" name="card" value="ok" defaultChecked /><b>Test card 4242<span>Payment goes through</span></b></label>
          <label className="pay"><input type="radio" name="card" value="no" /><b>Test card 0002<span>Payment is declined</span></b></label>
          <p className="err" role="alert">{error}</p>
          <button className="btn" disabled={busy}>{busy ? "Paying" : `Pay ${cart.total}`}</button>
          <p className="note">Test payment. Real card details are never asked for here.</p>
        </form>}
      </>} />
  );
}

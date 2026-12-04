"use client";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import { addToBag, emptyBag, setQuantity } from "@/app/actions";
import { toPiece } from "@/lib/pieces";
import { emptyCart, type Cart } from "@/lib/types";
import { Thumb } from "./Thumb";

type Bag = { cart: Cart; ready: boolean; count: number; open: () => void; add: (variantId: string, quantity?: number) => Promise<string | null>; clear: () => Promise<string | null> };
const Ctx = createContext<Bag | null>(null);
export const useBag = () => useContext(Ctx)!;

export function BagProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const stop = new AbortController();
    fetch("/api/cart", { signal: stop.signal }).then((r) => (r.ok ? r.json() : null)).then((c) => { if (c) setCart(c); setReady(true); }).catch(() => { if (!stop.signal.aborted) setReady(true); });
    return () => stop.abort();
  }, []);

  const open = useCallback(() => { if (!dialog.current?.open) dialog.current?.showModal(); }, []);
  const close = () => dialog.current?.close();
  const take = useCallback((r: { cart: Cart } | { error: string }) => {
    if ("error" in r) return r.error;
    setCart(r.cart); setError(null);
    return null;
  }, []);
  const add = useCallback(async (id: string, quantity = 1) => {
    const problem = take(await addToBag(id, quantity));
    if (!problem) open();
    return problem;
  }, [open, take]);
  const clear = useCallback(async () => take(await emptyBag()), [take]);
  const change = (id: string, quantity: number) => start(async () => setError(take(await setQuantity(id, quantity))));

  return (
    <Ctx value={{ cart, ready, count: cart.count, open, add, clear }}>
      {children}
      <dialog id="bag" ref={dialog} aria-labelledby="bag-title" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="top"><h2 id="bag-title">Your bag</h2><button className="link" onClick={close}>Close</button></div>
        <div id="items" aria-busy={pending}>
          {!cart.lines.length && <p>Your bag is empty. Pick a size on any piece to add it.</p>}
          {cart.lines.map((l) => (
            <div className="item" key={l.id}>
              <div className="th"><Thumb piece={toPiece(l)} /></div>
              <div>
                <b>{l.title}</b><span>{l.variant}</span>{l.price && <span>{l.price}</span>}
                <div className="qty" data-interaction="quantity">
                  <button aria-label={`One less ${l.title}`} disabled={pending} onClick={() => change(l.id, l.quantity - 1)}>−</button><output>{l.quantity}</output>
                  <button aria-label={`One more ${l.title}`} disabled={pending || l.quantity > 9} onClick={() => change(l.id, l.quantity + 1)}>+</button>
                </div>
              </div>
              <button className="link" disabled={pending} onClick={() => change(l.id, 0)} aria-label={`Remove ${l.title}`}>Remove</button>
            </div>
          ))}
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div id="bagfoot" className="f">
          {cart.lines.length > 0 && cart.checkoutUrl ? <>
            <p className="half"><b>Subtotal</b><b>{cart.total}</b></p>
            <p className="note">Delivery and taxes are added at checkout.</p>
            {cart.checkoutUrl.startsWith("/") ? <Link className="btn" href={cart.checkoutUrl} onClick={close}>Checkout</Link> : <a className="btn" href={cart.checkoutUrl}>Checkout</a>}
          </> : <Link className="btn" href="/tee-lab" onClick={close}>Try something on</Link>}
        </div>
      </dialog>
    </Ctx>
  );
}

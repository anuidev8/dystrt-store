"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toPieces, type Piece } from "@/lib/pieces";
import { setShop, useShop, type Account as User } from "@/lib/shop";
import { useBag } from "./Bag";
import { Field } from "./Bill";
import { FittingRoom } from "./FittingRoom";

const SIZES = ["S", "M", "L", "XL", "XXL"], CODE = "246810";
const DOOR: Piece[] = [{ id: "distortk", title: "Distort the Expected Tee", art: "distort", cloth: "k" }];

export function Account() {
  const { ready, user } = useShop();
  return user ? <Wardrobe user={user} /> : <Login key={String(ready)} />;
}

/** Test login: any email, one fixed code. Shopify sends the real codes once it is connected. */
function Login() {
  const { accounts, draft, orders } = useShop(), router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  function enter(code: string, input: HTMLInputElement | null) {
    if (code !== CODE) { input?.select(); setError("That code is not right. Check it and try again."); return; }
    const name = email.split("@")[0].replace(/^./, (c) => c.toUpperCase());
    const size = orders.find((o) => o.owner === email)?.lines[0]?.variant.split(" / ").at(-1) ?? "M";
    const fresh: User = { email, name, address: "", city: "", zip: "", country: "Colombia", size };
    const user: User = { ...fresh, ...accounts[email], ...draft, email };
    if (new URLSearchParams(location.search).get("from") === "checkout") router.push("/checkout");
    setShop({ email, accounts: { ...accounts, [email]: user }, draft: {} });
  }
  return (
    <FittingRoom page="login" pieces={DOOR} panelKey={email}
      say={() => <><h1><span>Come back</span> <b>in.</b></h1><p>Your orders, your details and your wardrobe are in one place.</p></>}
      faces={() => "Who are you today?"}
      panel={() => email ? <>
        <h2>Enter your code</h2>
        <p>We sent six digits to <b>{email}</b>.</p>
        <form className="f" onSubmit={(e) => { e.preventDefault(); const i = e.currentTarget.querySelector("input"); enter(i?.value ?? "", i); }}>
          <Field label="Code" name="code" className="field code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" autoFocus
            onChange={(e) => { setError(""); if (e.target.value.length === 6) e.target.form?.requestSubmit(); }} />
          <p className="err" role="alert">{error}</p>
          <button className="btn">Log in</button>
        </form>
        <p className="note">Test code: {CODE}</p>
        <button className="link" onClick={() => { setError(""); setEmail(""); }}>Use another email</button>
      </> : <>
        <h2>Log in or sign up</h2>
        <form className="f" onSubmit={(e) => { e.preventDefault(); setEmail(String(new FormData(e.currentTarget).get("email")).trim().toLowerCase()); }}>
          <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={draft.email} />
          <button className="btn">Send me a code</button>
        </form>
        <p className="note">No password to remember. New here? The same code creates your account.</p>
      </>} />
  );
}

function Wardrobe({ user }: { user: User }) {
  const shop = useShop(), { add } = useBag(), router = useRouter();
  const [tab, setTab] = useState<"orders" | "details">("orders");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const orders = shop.orders.filter((o) => o.owner === user.email);
  async function again(lines: (typeof orders)[number]["lines"]) {
    for (const l of lines) { const problem = await add(l.id, l.quantity); if (problem) return setError(problem); }
    setError("");
  }
  return (
    <FittingRoom page="account" pieces={toPieces(orders.flatMap((o) => o.lines))} panelKey={tab}
      say={() => <><h1><span>Good to see you,</span> <b>{user.name.split(" ")[0]}.</b></h1><p>{orders.length ? "Everything you own is on the rail. Tap a piece to put it on." : "Nothing on the rail yet."}</p></>}
      faces={() => "This is you"}
      panel={() => <>
        <div className="half">
          <ol className="steps" data-interaction="account-tabs">{(["orders", "details"] as const).map((t) => <li key={t}><button aria-current={t === tab ? "page" : undefined} onClick={() => { setTab(t); setSaved(false); }}>{t === "orders" ? "Orders" : "Details"}</button></li>)}</ol>
          <button className="link" onClick={() => { router.push("/tee-lab"); setShop({ email: null, draft: {} }); }}>Log out</button>
        </div>
        {tab === "details" ? (
          <form className="f" onChange={() => setSaved(false)} onSubmit={(e) => {
            e.preventDefault();
            setShop({ accounts: { ...shop.accounts, [user.email]: { ...user, ...Object.fromEntries(new FormData(e.currentTarget)) } }, draft: {} });
            setSaved(true);
          }}>
            <Field label="Full name" name="name" autoComplete="name" defaultValue={user.name} />
            <Field label="Address" name="address" autoComplete="street-address" defaultValue={user.address} />
            <div className="duo"><Field label="City" name="city" autoComplete="address-level2" defaultValue={user.city} /><Field label="Postal code" name="zip" autoComplete="postal-code" inputMode="numeric" defaultValue={user.zip} /></div>
            <fieldset className="opt"><legend>Your size</legend><div>{SIZES.map((s) => <label key={s}><input type="radio" name="size" value={s} defaultChecked={s === user.size} /><span>{s}</span></label>)}</div></fieldset>
            <button className="btn">{saved ? "Saved" : "Save details"}</button>
          </form>
        ) : orders.length ? orders.map((o) => (
          <div className="ord" key={o.n}>
            <p><b>Order {o.n}</b><span>{o.total}</span></p>
            <span className="note">{o.date}. Paid, test order</span>
            <span>{o.lines.map((l) => <span key={l.id}>{l.title}, {l.variant.split(" / ").at(-1)}{l.quantity > 1 && ` × ${l.quantity}`}<br /></span>)}</span>
            <button className="link" data-interaction="buy-again" onClick={() => again(o.lines)}>Buy again</button>
          </div>
        )) : <><p>You have no orders yet.</p><Link className="btn" href="/tee-lab">Try something on</Link></>}
        {error && <p className="err" role="alert">{error}</p>}
      </>} />
  );
}

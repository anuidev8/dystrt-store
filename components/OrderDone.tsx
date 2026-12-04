"use client";
import Link from "next/link";
import { toPieces } from "@/lib/pieces";
import { useShop } from "@/lib/shop";
import { Bill } from "./Bill";
import { FittingRoom } from "./FittingRoom";

export function OrderDone() {
  const { ready, user, orders } = useShop(), order = orders[0];
  return (
    <FittingRoom key={order?.n} page="order" start="f" pieces={order ? toPieces(order.lines) : []} loading={!order} panelKey={String(ready)}
      say={() => order ? <>
        <h1><span>It’s</span> <b>yours.</b></h1>
        <p>Order {order.n} is in. This is a test, so nothing was charged and nothing will be sent.</p>
        {!user && <p><Link className="link" href="/account">Keep this order in an account</Link></p>}
      </> : ready && <h1><span>No orders</span> <b>yet.</b></h1>}
      panel={() => order ? <>
        <h2>Order {order.n}</h2>
        <Bill lines={order.lines} total={order.total} />
        <p className="note">Going to {order.to.name}, {order.to.address}, {order.to.city}</p>
        <Link className="btn" href={user ? "/account" : "/tee-lab"}>{user ? "See my wardrobe" : "Keep shopping"}</Link>
      </> : ready && <Link className="btn" href="/tee-lab">Try something on</Link>} />
  );
}

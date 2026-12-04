import type { CartLine } from "@/lib/types";

/** Everything in an order, with the total. */
export function Bill({ lines, total }: { lines: CartLine[]; total: string | null }) {
  return (
    <dl className="sum">
      {lines.map((l) => <div key={l.id}><dt>{l.title}, {l.variant.split(" / ").at(-1)}{l.quantity > 1 && ` × ${l.quantity}`}</dt><dd>{l.price}</dd></div>)}
      <div><dt>Delivery</dt><dd>Not set yet</dd></div>
      <div className="tot"><dt>Total</dt><dd>{total}</dd></div>
    </dl>
  );
}
export function Field({ label, ...input }: { label: string; name: string } & React.ComponentProps<"input">) {
  return <label>{label}<input className="field" required {...input} /></label>;
}

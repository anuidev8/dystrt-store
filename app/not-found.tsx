import Link from "next/link";

export default function NotFound() {
  return <main id="content" className="page pad"><div className="story"><section><h1>No signal here.</h1><p>This page does not exist or has moved.</p><Link className="btn" href="/shop">Go to the shop</Link></section></div></main>;
}

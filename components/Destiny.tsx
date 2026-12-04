import Link from "next/link";

export const Destiny = ({ children }: { children: React.ReactNode }) => (
  <section className="destiny pad"><h2>Continue to write your destiny.</h2><div><p>{children}</p><Link className="link" href="/share">Share your story</Link></div></section>
);

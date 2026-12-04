import type { Metadata } from "next";
import { getPages } from "@/lib/pages";

export const metadata: Metadata = { title: "Policies" };
export default async function Page() {
  const live = await getPages("policies");
  return (
    <main id="content" className="two pad">
      <h1>Policies</h1>
      <div className="pol">
        {live.map((p) => <details key={p.title}><summary>{p.title}</summary><div className="rich" dangerouslySetInnerHTML={{ __html: p.html }} /></details>)}
        {!live.length && ["Shipping", "Returns and refunds", "Privacy", "Terms of service"].map((t) => <details key={t}><summary>{t}</summary><p>We’ll publish this policy before the store opens.</p></details>)}
      </div>
    </main>
  );
}

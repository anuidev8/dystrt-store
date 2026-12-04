import type { Metadata } from "next";
import Link from "next/link";
import { getPages } from "@/lib/pages";

export const metadata: Metadata = { title: "Journal" };
export default async function Page() {
  const articles = await getPages("articles");
  return (
    <main id="content" className="two pad">
      <h1>Journal</h1>
      {articles.length
        ? <div>{articles.map((a) => <article key={a.title}><h2>{a.title}</h2><div className="rich" dangerouslySetInnerHTML={{ __html: a.html }} /></article>)}</div>
        : <div><p>No stories yet. Yours could be the first.</p><Link className="btn" href="/share">Share your story</Link></div>}
    </main>
  );
}

"use client";
import { useState } from "react";

/** data-interaction: live-search. Type -> the grid filters -> the count updates. */
export function SearchGrid({ items }: { items: { key: string; text: string; card: React.ReactNode }[] }) {
  const [q, setQ] = useState("");
  const found = items.filter((i) => i.text.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <label className="find">Search designs<input className="field" type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p id="count" role="status">{found.length ? `${found.length} ${found.length === 1 ? "design" : "designs"}` : `Nothing matches “${q}”. Try a design name.`}</p>
      <div className="grid">{found.map((i) => <div key={i.key} style={{ display: "grid" }}>{i.card}</div>)}</div>
    </>
  );
}

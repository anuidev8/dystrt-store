"use client";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/lib/shop";
import { useBag } from "./Bag";
import { Logo } from "./Logo";

export function Header({ test }: { test: boolean }) {
  const { user } = useShop();
  const account = user ? "Account" : "Log in";
  const [menu, setMenu] = useState(false);
  const { count, open } = useBag();
  const close = () => setMenu(false);
  return (
    <header>
      <button id="menu" className="plain" aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu(!menu)}>Menu</button>
      <nav id="main-nav" aria-label="Main" className={menu ? "open" : undefined}>
        <Link href="/shop" onClick={close}>Shop</Link>
        <Link href="/#expressions" onClick={close}>Expressions</Link>
        <Link href="/story" onClick={close}>Our story</Link>
        <Link href="/tee-lab" onClick={close}>Tee Lab</Link>
        <Link className="m" href="/search" onClick={close}>Search</Link>
        {test && <Link className="m" href="/account" onClick={close}>{account}</Link>}
        <Link className="m" href="/club" onClick={close}>Join the club</Link>
      </nav>
      <Link className="logo" href="/" aria-label="DY//STRT home" onClick={close}><Logo /></Link>
      <div className="right">
        <Link href="/search">Search</Link>
        <Link href="/club">Join the club</Link>
        {test && <Link href="/account">{account}</Link>}
        <button className="plain" onClick={open}>Bag ({count})</button>
      </div>
    </header>
  );
}

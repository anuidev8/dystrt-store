import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Intro } from "@/components/Intro";
import { ClubInvite } from "@/components/ClubInvite";
import { Destiny } from "@/components/Destiny";
import { ProductCard } from "@/components/ProductCard";
import { expressions } from "@/lib/expressions";
import { getProducts } from "@/lib/products";

const FEATURED = ["distort-the-expected-tee", "portrait-in-static-tee", "stay-underground-hoodie", "gothic-wordmark-tee"];

export default async function Home() {
  const products = await getProducts();
  const picked = FEATURED.flatMap((h) => products.find((p) => p.handle === h) ?? []);
  const featured = [...picked, ...products.filter((p) => !picked.includes(p))].slice(0, 4);
  return (
    <>
      <Intro />
      <main id="content">
        <Hero />
        <section className="cats pad" id="expressions" aria-label="Expressions">
          {expressions.map((e) => (
            <Link className="cat" href={`/shop/${e.handle}`} key={e.handle}>
              <Image src={e.image} alt="" width={480} height={583} sizes="104px" />
              <span><b>{e.title}</b><span>{e.text}</span><u>Shop {e.title}</u></span>
            </Link>
          ))}
        </section>
        <section className="fifth pad"><h2>Full Distortion</h2><p>The fifth Expression is yours. What would you wear if you could help design it? Bring an idea for a custom piece or a small run the club could wear together.</p><Link className="link" href="/club#full-distortion">See member-led designs</Link></section>
        <section className="banner pad">
          <Image src="/home/banner.webp" alt="Model in the black Club Zip Hoodie, looking away" width={1376} height={768} />
          <div><h2>On your<br />own terms.</h2><p>The Club Zip Hoodie. Small mark on the front, your terms on the back.</p><Link className="btn ink" href="/products/club-zip-hoodie">Shop the hoodie</Link></div>
        </section>
        <section className="facts pad" aria-label="Buying from us">
          <div><b>Made to order</b><span>Printed when you buy it</span></div>
          <div><b>Ships in the U.S.</b><span>Rates shown at checkout</span></div>
          <div><b>Secure checkout</b><span>Handled by Shopify</span></div>
          <div><b>Original artwork</b><span>Designed by DY{"//"}STRT</span></div>
        </section>
        <section className="shop pad" id="shop">
          <div className="head"><h2>Wear the signal</h2><Link className="link" href="/shop">View all</Link></div>
          <div className="grid">{featured.map((p) => <ProductCard key={p.handle} product={p} />)}</div>
        </section>
        <section className="sig pad">
          <div className="sigtext"><h2>Small mark.<br />Whole person.</h2><p>Clean circle or Gothic lettering. Your everyday signature.</p></div>
          <Link href="/products/signature-wordmark-tee"><Image src="/products/signature-wordmark-tee-model.webp" alt="Signature Wordmark Tee worn by a model" width={896} height={1200} sizes="(max-width: 900px) 50vw, 30vw" /><b>Signature</b><span>The clean red circle. Small on the chest.</span></Link>
          <Link href="/products/gothic-wordmark-tee"><Image src="/products/gothic-wordmark-tee-model.webp" alt="Gothic Wordmark Tee worn by a model" width={896} height={1200} sizes="(max-width: 900px) 50vw, 30vw" /><b>Gothic</b><span>The dripping red circle and Gothic lettering.</span></Link>
        </section>
        <Destiny>Your past is part of your story. You get to decide what comes next.</Destiny>
        <ClubInvite />
      </main>
    </>
  );
}

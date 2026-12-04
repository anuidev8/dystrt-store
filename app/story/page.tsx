import type { Metadata } from "next";
import Image from "next/image";
import { ClubInvite } from "@/components/ClubInvite";
import { Destiny } from "@/components/Destiny";
import { Film } from "@/components/Film";
import { Cut, Mark } from "@/components/Logo";

export const metadata: Metadata = { title: "Our story", description: "DY//STRT takes its name from “distort.” For people who build, fix, serve, create and keep going." };
export default function Page() {
  return (
    <main id="content">
      <section className="opener pad">
        <div><h1>Distort the expected.</h1><p>DY{"//"}STRT takes its name from “distort.” The broken spelling and double slash turn an interruption into an identity.</p><p>The No Signal Club is for people who build, fix, serve, create and keep going. You don’t have to change who you are to belong.</p></div>
        <div className="stand"><Cut /><Image data-motion="walk-in" src="/home/hero_print.webp" alt="Model from behind, showing the Distort the Expected print" width={458} height={1300} preload unoptimized /></div>
      </section>
      <Film />
      <section className="dark pad"><Mark /><div><h2>Two slashes. One circle.</h2><p>The red circle stands for belonging. The two slashes interrupt the expected, a reminder to find your voice and take your own direction.</p><p><b>You can belong without blending in.</b></p></div></section>
      <section className="tags pad">
        <h2>The finishing touch</h2>
        <figure><Image src="/brand/hangtags-signature.webp" alt="Signature hang tags in black and white with red cord" width={1400} height={820} sizes="(max-width: 760px) 100vw, 45vw" /><figcaption><b>Signature hang tags</b>Clean DY{"//"}STRT lettering and the classic red circle.</figcaption></figure>
        <figure><Image src="/brand/hangtags-gothic.webp" alt="Gothic hang tags in black and white with red cord" width={1400} height={901} sizes="(max-width: 760px) 100vw, 45vw" /><figcaption><b>Gothic hang tags</b>Gothic lettering and the dripping red circle.</figcaption></figure>
      </section>
      <Destiny>People will have their version of who you are. You get to decide what comes next.</Destiny>
      <ClubInvite />
    </main>
  );
}

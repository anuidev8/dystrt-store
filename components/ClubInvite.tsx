import Image from "next/image";
import Link from "next/link";
import { Mark } from "./Logo";

export const ClubInvite = () => (
  <section className="club pad">
    <div><Mark /><p className="clubname">No Signal Club</p><h2>For the misunderstood.</h2></div>
    <div>
      <p><b>“No Signal” is that feeling of being unheard or misunderstood. No Signal Club is a place to find your voice, make your mark, and help someone else do the same.</b></p>
      <p>A free community for people finding their own way. Read a member’s story, share yours, or invite someone who needs room to belong.</p>
      <div className="acts"><Link className="btn ink" href="/club">Join the club, free</Link><Link className="link" href="/club#james">Meet the people behind it</Link></div>
    </div>
    <Link className="person" href="/club#james"><Image src="/brand/james.webp" alt="" width={96} height={96} /><span><b>James Manzano</b>Creative Director &amp; COO<u>Read James’s welcome</u></span></Link>
  </section>
);

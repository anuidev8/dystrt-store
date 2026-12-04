import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mark } from "@/components/Logo";
import { SignalForm } from "@/components/SignalForm";

export const metadata: Metadata = { title: "No Signal Club", description: "A free community for anyone who’s ever felt misunderstood. Find your voice, make your mark, and help someone else do the same." };
export default function Page() {
  return (
    <main id="content">
      <section className="join pad" id="join">
        <div><Mark /><h1>For anyone who’s ever felt misunderstood.</h1><p>“No Signal” is that feeling of being unheard or misunderstood. No Signal Club is a place to find your voice, make your mark, and help someone else do the same.</p></div>
        <SignalForm form="club" open={Boolean(process.env.FORMS_WEBHOOK_URL)} button="Join the club, free" done="You’re on the list." ink>
          <fieldset><legend>I’m also interested in (optional)</legend>
            <label className="check"><input type="checkbox" name="interests" value="design" />Submitting a design idea</label>
            <label className="check"><input type="checkbox" name="interests" value="support" />Member support</label>
          </fieldset>
        </SignalForm>
      </section>
      <section className="letter pad" id="james">
        <div className="who"><Image src="/brand/james.webp" alt="James Manzano" width={640} height={640} sizes="320px" /><p><b>James Manzano</b><br />Creative Director &amp; COO</p></div>
        <div>
          <h2>I’m still here. You are too.</h2>
          <p>I’m James Manzano. I was born in the Philippines and grew up in the San Francisco Bay Area during the 1980s and 1990s. I watched technology change how the world connects. I also saw people in our cities facing challenges no new device could solve. Those years shaped how I see people and possibility.</p>
          <p>I survived. I’m still alive. I know I’m not the only one with a story that didn’t follow the expected path. That’s why Kevin and I are building DY{"//"}STRT and the No Signal Club. As Creative Director and COO, I want the clothes and the conversation to feel true to the people who wear them.</p>
          <p>Maybe you work a shift, solve problems, raise a family, make art, or are starting again. You don’t have to have everything figured out to belong here. Tell me what changed your path and what you’re making possible now. I’ll be listening as we build this club together.</p>
          <Link className="link" href="/share">Share your story</Link>
        </div>
      </section>
      <section className="dark pad" id="full-distortion">
        <h2>Full Distortion</h2>
        <div><p>The fifth DY{"//"}STRT Expression starts with what club members want to wear.</p><dl><dt>A custom piece</dt><dd>A piece shaped around something personal to you.</dd><dt>A club edition</dt><dd>A member’s idea that could become a limited run for the Club.</dd></dl><p className="small">Your idea stays private. We will agree on artwork permission, credit and any compensation before using it. Submission is not an order.</p></div>
      </section>
      <section className="support pad">
        <h2>A little help.<br />Your next step.</h2>
        <div><p>Our first round of Member Support offers 10 selected members $150 USD each, funded by Kevin Banks.</p><p className="small">For confirmed members aged 18+, worldwide where a lawful payment method is available. Kevin and James review your goal, practical $150 spending plan and achievable next step.</p></div>
      </section>
    </main>
  );
}

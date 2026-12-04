import type { Metadata } from "next";
import { Cut } from "@/components/Logo";
import { SignalForm } from "@/components/SignalForm";

export const metadata: Metadata = { title: "Coming soon", robots: { index: false } };
export default function Page() {
  return (
    <main id="content" className="soon pad">
      <p className="logo big"><span className="vh">DY{"//"}STRT</span><span aria-hidden="true">DY</span><Cut /><span aria-hidden="true">STRT</span></p>
      <div><h1>On your own terms.</h1><p>The No Signal Club store is almost live.</p></div>
      <SignalForm form="notify" open={Boolean(process.env.FORMS_WEBHOOK_URL)} button="Notify me" done="You’re on the list." />
    </main>
  );
}

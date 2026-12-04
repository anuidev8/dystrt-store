import type { Metadata } from "next";
import { SignalForm } from "@/components/SignalForm";

export const metadata: Metadata = { title: "Share your story" };
export default function Page() {
  return (
    <main id="content" className="two pad">
      <div><h1>Share your story</h1><p>Tell us what changed your path and what you’re making possible now.</p><p className="small">Stories only appear on the site after you approve them for publication.</p></div>
      <SignalForm form="story" open={Boolean(process.env.FORMS_WEBHOOK_URL)} button="Send your story" done="Thank you. We’ll write to you before anything is published.">
        <label>Your story<textarea className="field" name="story" rows={8} maxLength={10000} required /></label>
      </SignalForm>
    </main>
  );
}

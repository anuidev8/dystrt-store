"use client";
import { useActionState } from "react";
import { sendForm } from "@/app/actions";

/** data-interaction: send-form. Send -> button says Sending -> the form becomes a confirmation. */
export function SignalForm({ form, open, button, done, ink, children }: { form: string; open: boolean; button: string; done: string; ink?: boolean; children?: React.ReactNode }) {
  const [state, action, pending] = useActionState(sendForm, "idle");
  if (state === "done") return <div className="form"><p className="done" role="status">{done}</p></div>;
  return (
    <form className="form" action={action} data-interaction="send-form">
      <input type="hidden" name="form" value={form} />
      <fieldset className="fields" disabled={!open}>
        {form === "story" && <label>Name<input className="field" name="name" autoComplete="name" maxLength={120} required /></label>}
        <label>Email<input className="field" type="email" name="email" autoComplete="email" maxLength={254} required /></label>
        {children}
      </fieldset>
      <button className={ink ? "btn ink" : "btn"} disabled={!open || pending}>{!open ? "Opens soon" : pending ? "Sending" : button}</button>
      {state === "error" && <p role="alert">That didn’t send. Please try again.</p>}
    </form>
  );
}

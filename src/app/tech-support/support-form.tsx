"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { measureSupportLead } from "@/lib/support-measurement";

const delivered = "Your request was sent. Colin will reply by email.";
export default function SupportForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [pixelId, setPixelId] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (!privacy.globalPrivacyControl && privacy.doNotTrack !== "1") setPixelId(formRef.current?.dataset.pixelId ?? "");
  }, []);
  useEffect(() => { if (confirmation) statusRef.current?.focus(); }, [confirmation]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (submitting.current) return;
    submitting.current = true;
    setPending(true); setError("");
    const fields = new FormData(form);
    const body = new URLSearchParams();
    fields.forEach((value, key) => { if (typeof value === "string") body.append(key, value); });
    try {
      const response = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body });
      const result = await response.json();
      if (!response.ok) { setError(result.error || "We couldn’t send your request. Please try again."); return; }
      if (response.status !== 201 || !(result.eventId === null || typeof result.eventId === "string")) {
        throw new Error("Missing support request acknowledgement");
      }
      setConfirmation(result.preview ? "Preview complete. No email was sent." : delivered);
      if (result.preview) return;
      form.dispatchEvent(new Event("support:request-sent", { bubbles: true }));
      if (pixelId && fields.get("measurement") === "yes" && result.eventId) measureSupportLead(pixelId, result.eventId);
    } catch {
      setError("We couldn’t confirm that your request was sent. You can try again or email Colin directly.");
    } finally { submitting.current = false; setPending(false); }
  }

  return <div>
    <p data-support-success role="status" ref={statusRef} tabIndex={-1} hidden={!confirmation}>{confirmation || delivered}</p>
    <p data-support-preview hidden suppressHydrationWarning className="tech-hint">This preview tests the form without sending email.</p>
    <form className="tech-form" data-support-form suppressHydrationWarning ref={formRef} action="/tech-support/#request" method="post" hidden={Boolean(confirmation)} onSubmit={send}>
      <label htmlFor="support-email">Your email</label>
      <input id="support-email" name="email" type="email" autoComplete="email" maxLength={254} required />
      <label htmlFor="support-message">What do you need help with?</label>
      <textarea id="support-message" name="message" rows={5} maxLength={2000} aria-describedby="support-hint" required />
      <p id="support-hint" className="tech-hint">Please leave out passwords and payment details.</p>
      <div hidden><label htmlFor="support-website">Website</label><input id="support-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      <label className="tech-consent" hidden={!pixelId}><input type="checkbox" name="measurement" value="yes" /> Allow OpenAI to measure this submission for ChatGPT Ads (optional).</label>
      <p data-support-error hidden={!error} role="alert">{error}</p>
      <button className="action-link" type="submit" disabled={pending}>{pending ? "Sending…" : "Send request"}</button>
    </form>
  </div>;
}

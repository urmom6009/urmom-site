"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { inquiryDetails, inquiryRoles, type InquiryKind } from "@/lib/inquiries";
import "./inquiry-form.css";

type InquiryReply = { delivery: "accepted" | "simulated" } | { error: string };
const unconfirmed = "Delivery could not be confirmed. Please try again.";

async function postInquiry(form: HTMLFormElement): Promise<InquiryReply> {
  const fields = new URLSearchParams();
  new FormData(form).forEach((value, name) => {
    if (typeof value === "string") fields.append(name, value);
  });
  const response = await fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: fields });
  const result = await response.json();
  if (!response.ok) return { error: result.error || "Your message could not be sent. Please try again." };

  const acknowledged = ["accepted", "simulated"].includes(result.delivery);
  if (response.status !== 201 || !acknowledged) return { error: unconfirmed };
  return { delivery: result.delivery };
}

export default function InquiryForm({ kind }: { kind: InquiryKind }) {
  const details = inquiryDetails(kind);
  const prefix = kind === "technical_help" ? "support" : kind;
  const music = kind === "chord" || kind === "beta";
  const statusRef = useRef<HTMLParagraphElement>(null);
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (confirmation) statusRef.current?.focus(); }, [confirmation]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (submitting.current || !form.reportValidity()) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const result = await postInquiry(form);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      if (result.delivery === "simulated") {
        setConfirmation("Preview complete. No message was sent.");
      } else {
        form.dispatchEvent(new Event("studio:inquiry-accepted", { bubbles: true }));
        setConfirmation(details.confirmation);
      }
    } catch {
      setError(unconfirmed);
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  return (
    <div className="inquiry-panel" data-inquiry-panel={kind}>
      <p data-inquiry-success role="status" ref={statusRef} tabIndex={-1} hidden={!confirmation}>{confirmation || details.confirmation}</p>
      <p data-inquiry-preview hidden suppressHydrationWarning className="inquiry-hint">Preview mode. This form tests submission without sending a message.</p>
      <form data-inquiry-kind={kind} data-support-form={kind === "technical_help" ? "" : undefined} action={details.path + "/#" + details.anchor}
        method="post" hidden={Boolean(confirmation)} onSubmit={send}>
        <input type="hidden" name="kind" value={kind} />
        <label htmlFor={prefix + "-email"}>Your email</label>
        <input id={prefix + "-email"} name="email" type="email" autoComplete="email" maxLength={254} required />
        {music && <>
          <label htmlFor={prefix + "-role"}>Your role (optional)</label>
          <select id={prefix + "-role"} name="role" defaultValue="">
            <option value="">Select a role</option>
            {inquiryRoles.map(role => <option key={role} value={role}>{role}</option>)}
          </select>
        </>}
        <label htmlFor={prefix + "-message"}>{details.label}</label>
        <textarea id={prefix + "-message"} name="message" rows={kind === "beta" ? 3 : 5} maxLength={2000}
          aria-describedby={kind === "technical_help" ? "support-hint" : undefined} required={kind !== "beta"} />
        {kind === "technical_help" && <p id="support-hint" className="inquiry-hint">Leave out passwords and payment details.</p>}
        <div hidden>
          <label htmlFor={prefix + "-website"}>Website</label>
          <input id={prefix + "-website"} name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <p className="inquiry-hint">By submitting, you agree to the <a href="/terms/">Terms</a> and acknowledge the <a href="/privacy/">Privacy Policy</a>.</p>
        <p data-inquiry-error hidden={!error} role="alert">{error}</p>
        <button className="action-link" type="submit" disabled={pending}>{pending ? "Sending…" : details.button}</button>
      </form>
    </div>
  );
}

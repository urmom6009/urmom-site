"use client";

import type { FormEvent, ReactNode } from "react";

function prepareEmail(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const field = (name: string) => String(values.get(name) ?? "").trim();
  const body = [
    "Hi Colin, I'd like to request technical help.",
    "",
    `Name: ${field("name")}`,
    `Email: ${field("email")}`,
    `For: ${field("scope")}`,
    `Help with: ${field("service")}`,
    `Location / time zone: ${field("location") || "Not specified"}`,
    `Preferred date: ${field("date") || "Flexible"}`,
    "",
    "Details:",
    field("details"),
  ].join("\n");
  const subject = `Technical help request — ${field("service")}`;
  form.dispatchEvent(new Event("booking:email-prepared", { bubbles: true }));
  window.location.href = `mailto:me@colinvargas.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function BookingForm({ children }: { children: ReactNode }) {
  return (
    <form
      id="booking-request"
      action="mailto:me@colinvargas.com?subject=Technical%20help%20request"
      method="post"
      encType="text/plain"
      onSubmit={prepareEmail}
    >
      {children}
    </form>
  );
}

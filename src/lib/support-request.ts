import { inquiries, inquiryRoles, isInquiryKind, type InquiryKind } from "./inquiries";

const supportSender = "requests@notify.urmom.systems";
const maxBodyBytes = 32 * 1024;
const emailPattern = /^[^\s@,;<>\x00-\x1f]+@[^\s@,;<>\x00-\x1f]+\.[^\s@,;<>\x00-\x1f]+$/;

export type FormValues = { email: string; message: string; role: string };
export type RequestResult =
  | { ok: true; kind: InquiryKind; delivery: "accepted" | "simulated" }
  | { ok: false; status: number; error: string; kind?: InquiryKind; values?: FormValues };

export interface SupportServices {
  SUPPORT_EMAIL?: {
    send(message: { from: string; to: string; replyTo: string; subject: string; text: string }): Promise<unknown>;
  };
  SUPPORT_RATE_LIMITER: { limit(input: { key: string }): Promise<{ success: boolean }> };
  SUPPORT_INBOX?: string;
  SUPPORT_PREVIEW?: string;
}

export async function submitInquiry(request: Request, services: SupportServices): Promise<RequestResult> {
  const url = new URL(request.url);
  if (request.headers.get("Origin") !== url.origin) {
    return { ok: false, status: 403, error: "Open the form on this website to send your message." };
  }
  if (request.headers.get("Content-Type")?.split(";", 1)[0] !== "application/x-www-form-urlencoded") {
    return { ok: false, status: 415, error: "The form could not be read. Please try again." };
  }
  const body = await readFormBody(request);
  if (body === null) {
    return { ok: false, status: 413, error: "The request is too long. Shorten your message and try again." };
  }
  const path = url.pathname.replace(/\/$/, "");
  const fields = new URLSearchParams(body);
  const kind = fields.get("kind") ?? (path === "/tech-support" ? "technical_help" : "");
  if (!isInquiryKind(kind) || inquiries[kind].path !== path) {
    return { ok: false, status: 400, error: "Choose a form on this page and try again." };
  }
  const email = fields.get("email")?.trim() ?? "";
  const message = fields.get("message")?.trim() ?? "";
  const role = fields.get("role")?.trim() ?? "";
  const values = { email: email.slice(0, 254), message: message.slice(0, 2000), role };
  if (!emailPattern.test(email) || email.length > 254 || fields.get("website") !== "") {
    return { ok: false, kind, status: 400, error: "Enter a valid email address and try again.", values };
  }
  if ((!message && kind !== "beta") || message.length > 2000) {
    return { ok: false, kind, status: 400, error: "Enter a message of up to 2,000 characters.", values };
  }
  if (role && ((kind !== "beta" && kind !== "chord") || !inquiryRoles.some(option => option === role))) {
    return { ok: false, kind, status: 400, error: "Select a role from the list or leave it blank.", values };
  }
  try {
    const key = request.headers.get("CF-Connecting-IP") ?? "local";
    const { success } = await services.SUPPORT_RATE_LIMITER.limit({ key });
    if (!success) return { ok: false, kind, status: 429, error: "Too many requests. Wait a minute and try again.", values };
    if (services.SUPPORT_PREVIEW === "1") return { ok: true, kind, delivery: "simulated" };
    if (!services.SUPPORT_EMAIL || !services.SUPPORT_INBOX) throw new Error("Delivery is unavailable");
    const details = inquiries[kind];
    const lines = [details.subject, "Reply email: " + email, "Request: " + crypto.randomUUID()];
    if (role) lines.push("Role: " + role);
    if (message) lines.push("", message);
    await services.SUPPORT_EMAIL.send({
      from: supportSender, to: services.SUPPORT_INBOX, replyTo: email,
      subject: "Urmom Systems · " + details.subject, text: lines.join("\n"),
    });
    return { ok: true, kind, delivery: "accepted" };
  } catch {
    console.error("Inquiry delivery failed.");
    return { ok: false, kind, status: 503, error: "Your message could not be sent. Please try again later.", values };
  }
}

async function readFormBody(request: Request): Promise<string | null> {
  if (!request.body) return "";

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return text + decoder.decode();

      size += value.byteLength;
      if (size > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

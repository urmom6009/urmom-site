import { inquiryDetails, type InquiryKind } from "./inquiries";
import { readInquiry, type InquiryFailure, type Submission } from "./inquiry-input";

export type { FormValues } from "./inquiry-input";
export type RequestResult =
  | { ok: true; kind: InquiryKind; delivery: "accepted" | "simulated" }
  | InquiryFailure;

const supportSender = "requests@notify.urmom.systems";

export interface SupportServices {
  SUPPORT_EMAIL?: {
    send(message: { from: string; to: string; replyTo: string; subject: string; text: string }): Promise<unknown>;
  };
  SUPPORT_RATE_LIMITER: { limit(input: { key: string }): Promise<{ success: boolean }> };
  SUPPORT_INBOX?: string;
  SUPPORT_PREVIEW?: string;
}

function emailBody({ kind, values }: Submission): string {
  const lines = [inquiryDetails(kind).subject, "Reply email: " + values.email, "Request: " + crypto.randomUUID()];
  if (values.role) lines.push("Role: " + values.role);
  if (values.message) lines.push("", values.message);
  return lines.join("\n");
}

async function sendEmail(services: SupportServices, submission: Submission) {
  if (!services.SUPPORT_EMAIL || !services.SUPPORT_INBOX) throw new Error("Delivery is unavailable");
  await services.SUPPORT_EMAIL.send({
    from: supportSender, to: services.SUPPORT_INBOX, replyTo: submission.values.email,
    subject: "Urmom Systems · " + inquiryDetails(submission.kind).subject, text: emailBody(submission),
  });
}

async function deliverSubmission(services: SupportServices, key: string, submission: Submission): Promise<RequestResult> {
  const { kind, values } = submission;
  try {
    const { success } = await services.SUPPORT_RATE_LIMITER.limit({ key });
    if (!success) return { ok: false, kind, status: 429, error: "Too many requests. Wait a minute and try again.", values };
    if (services.SUPPORT_PREVIEW === "1") return { ok: true, kind, delivery: "simulated" };
    await sendEmail(services, submission);
    return { ok: true, kind, delivery: "accepted" };
  } catch {
    console.error("Inquiry delivery failed.");
    return { ok: false, kind, status: 503, error: "Your message could not be sent. Please try again later.", values };
  }
}

export async function submitInquiry(request: Request, services: SupportServices): Promise<RequestResult> {
  const submission = await readInquiry(request);
  if ("ok" in submission) return submission;
  return deliverSubmission(services, request.headers.get("CF-Connecting-IP") ?? "local", submission);
}

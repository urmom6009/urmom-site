export const supportInbox = "me@colinvargas.com";
const supportSender = "requests@notify.urmom.systems";
const maxBodyBytes = 32 * 1024;
const emailPattern = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

export type FormValues = { email: string; message: string; measurement: boolean };
export type RequestResult =
  | { ok: true; eventId: string | null }
  | { ok: false; status: number; error: string; values?: FormValues };

export interface SupportServices {
  SUPPORT_EMAIL?: {
    send(message: { from: string; to: string; replyTo: string; subject: string; text: string }): Promise<unknown>;
  };
  SUPPORT_RATE_LIMITER: { limit(input: { key: string }): Promise<{ success: boolean }> };
  SUPPORT_PREVIEW?: string;
  PUBLIC_OPENAI_ADS_PIXEL_ID?: string;
}

export async function submitSupportRequest(request: Request, services: SupportServices): Promise<RequestResult> {
  const origin = request.headers.get("Origin");
  if (origin !== new URL(request.url).origin) {
    return { ok: false, status: 403, error: "Open this page to send a support request." };
  }

  if (request.headers.get("Content-Type")?.split(";", 1)[0] !== "application/x-www-form-urlencoded") {
    return { ok: false, status: 415, error: "The form could not be read. Please try again." };
  }

  const body = await readFormBody(request);
  if (body === null) {
    return { ok: false, status: 413, error: "The request is too long. Shorten your message and try again." };
  }

  const fields = new URLSearchParams(body);
  const email = fields.get("email")?.trim() ?? "";
  const message = fields.get("message")?.trim() ?? "";
  const measurement = fields.get("measurement") === "yes" && Boolean(services.PUBLIC_OPENAI_ADS_PIXEL_ID)
    && request.headers.get("DNT") !== "1" && request.headers.get("Sec-GPC") !== "1";
  const values = { email: email.slice(0, 254), message: message.slice(0, 2_000), measurement };

  if (!emailPattern.test(email) || email.length > 254 || !message || message.length > 2_000 || fields.get("website") !== "") {
    return { ok: false, status: 400, error: "Enter a valid reply email and a message of up to 2,000 characters.", values };
  }

  try {
    const key = request.headers.get("CF-Connecting-IP") ?? "local";
    const { success } = await services.SUPPORT_RATE_LIMITER.limit({ key });
    if (!success) {
      return { ok: false, status: 429, error: "Too many requests. Wait a minute and try again.", values };
    }

    if (services.SUPPORT_PREVIEW === "1") return { ok: true, eventId: null };
    if (!services.SUPPORT_EMAIL) throw new Error("Email binding unavailable");
    const requestId = crypto.randomUUID();
    await services.SUPPORT_EMAIL.send({
      from: supportSender,
      to: supportInbox,
      replyTo: email,
      subject: "New Urmom Systems tech-support request",
      text: `Reply email: ${email}\nRequest: ${requestId}\n\n${message}`,
    });

    return { ok: true, eventId: measurement ? requestId : null };
  } catch {
    console.error("Tech-support request delivery failed.");
    return { ok: false, status: 503, error: "We couldn’t send your request. Try again or email Colin directly.", values };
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

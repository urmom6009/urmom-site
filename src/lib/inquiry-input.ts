import { inquiryDetails, inquiryRoles, isInquiryKind, type InquiryKind } from "./inquiries";

export type FormValues = { email: string; message: string; role: string };
export type Submission = { kind: InquiryKind; values: FormValues };
export type InquiryFailure = { ok: false; status: number; error: string; kind?: InquiryKind; values?: FormValues };

const maxBodyBytes = 32 * 1024;
const maxEmailLength = 254;
const maxMessageLength = 2000;
const emailPattern = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

function validReplyAddress(email: string): boolean {
  if (email.length > maxEmailLength) return false;
  if ([...email].some(character => character.charCodeAt(0) < 32)) return false;
  return emailPattern.test(email);
}

function validMessage(message: string, kind: InquiryKind): boolean {
  const minimumLength = kind === "beta" ? 0 : 1;
  return message.length >= minimumLength && message.length <= maxMessageLength;
}

function validRole(role: string, kind: InquiryKind): boolean {
  if (!role) return true;
  if (kind !== "beta" && kind !== "chord") return false;
  return inquiryRoles.some(option => option === role);
}

function fieldError({ kind, values }: Submission, honeypot: string | null): string | undefined {
  if (!validReplyAddress(values.email) || honeypot !== "") return "Enter a valid email address and try again.";
  if (!validMessage(values.message, kind)) return "Enter a message of up to 2,000 characters.";
  if (!validRole(values.role, kind)) return "Select a role from the list or leave it blank.";
}

function kindForPage(fields: URLSearchParams, path: string): InquiryKind | undefined {
  // Older support forms submitted without an explicit kind.
  const kind = fields.get("kind") ?? (path === "/tech-support" ? "technical_help" : "");
  if (isInquiryKind(kind) && inquiryDetails(kind).path === path) return kind;
}

function submittedValues(fields: URLSearchParams): FormValues {
  const field = (name: string) => (fields.get(name) ?? "").trim();
  return { email: field("email"), message: field("message"), role: field("role") };
}

function parseSubmission(body: string, path: string): Submission | InquiryFailure {
  const fields = new URLSearchParams(body);
  const kind = kindForPage(fields, path);
  if (!kind) return { ok: false, status: 400, error: "Choose a form on this page and try again." };
  const values = submittedValues(fields);
  const submission = { kind, values };
  const error = fieldError(submission, fields.get("website"));
  if (!error) return submission;
  return { ok: false, kind, status: 400, error, values: {
    email: values.email.slice(0, maxEmailLength), message: values.message.slice(0, maxMessageLength), role: values.role,
  } };
}

export async function readInquiry(request: Request): Promise<Submission | InquiryFailure> {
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
  return parseSubmission(body, url.pathname.replace(/\/$/, ""));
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

import type { HTMLRewriterElementContentHandlers } from "@cloudflare/workers-types/index.ts";
import { inquiries, inquiryDetails, type InquiryKind } from "../src/lib/inquiries";
import type { RequestResult } from "../src/lib/support-request";

declare class HTMLRewriter {
  on(selector: string, handlers: HTMLRewriterElementContentHandlers): this;
  transform(response: Response): Response;
}
type Failure = Extract<RequestResult, { ok: false }>;
type PageState = { path: string; preview: boolean; failure?: Failure };
const cookieName = "studio_inquiry_sent";

export function sentCookie(path: string, kind: string, maxAge: number): string {
  return `${cookieName}=${kind}; Max-Age=${maxAge}; Path=${path}; HttpOnly; SameSite=Lax; Secure`;
}

function submittedKind(request: Request, path: string): InquiryKind | undefined {
  if (request.method !== "GET") return;
  const cookie = request.headers.get("Cookie");
  if (!cookie) return;
  const sent = cookie.split(";").map(item => item.trim()).find(item => item.startsWith(cookieName + "="));
  return inquiries.find(form => form.path === path && sent === cookieName + "=" + form.kind)?.kind;
}

function showConfirmation(rewrite: HTMLRewriter, kind: InquiryKind, preview: boolean) {
  rewrite.on(`[data-inquiry-panel="${kind}"] [data-inquiry-success]`, { element(node) {
    node.removeAttribute("hidden");
    if (preview) node.setInnerContent("Preview complete. No message was sent.");
  } }).on(`[data-inquiry-kind="${kind}"]`, { element(node) { node.setAttribute("hidden", ""); } });
}

function showFailure(rewrite: HTMLRewriter, { kind, error, values }: Failure) {
  const panel = kind ? `[data-inquiry-panel="${kind}"]` : "[data-inquiry-panel]";
  rewrite.on(panel + " [data-inquiry-error]", { element(node) {
    node.removeAttribute("hidden");
    node.setInnerContent(error);
  } });
  if (!values) return;
  rewrite.on(panel + ' input[name="email"]', { element(node) { node.setAttribute("value", values.email); } });
  rewrite.on(panel + ' textarea[name="message"]', { element(node) { node.setInnerContent(values.message); } });
  rewrite.on(panel + ' select[name="role"] option', { element(node) {
    if (node.getAttribute("value") === values.role) node.setAttribute("selected", "");
    else node.removeAttribute("selected");
  } });
}

function showSubmission(rewrite: HTMLRewriter, headers: Headers, result: InquiryKind | Failure, preview: boolean) {
  // Keep hydration from replacing the native confirmation or private form values.
  rewrite.on("script", { element(node) { if (node.getAttribute("type") !== "application/ld+json") node.remove(); } });
  if (typeof result === "string") {
    headers.append("Set-Cookie", sentCookie(inquiryDetails(result).path, "", 0));
    showConfirmation(rewrite, result, preview);
  } else {
    showFailure(rewrite, result);
  }
}

export function renderInquiryHTML(page: Response, request: Request, { path, preview, failure }: PageState): Response {
  const result = failure ?? submittedKind(request, path);
  if (!preview && !result) return page;
  const headers = new Headers(page.headers);
  headers.delete("Content-Length");
  headers.delete("ETag");
  const rewrite = new HTMLRewriter();
  if (preview) rewrite.on("[data-inquiry-preview]", { element(node) { node.removeAttribute("hidden"); } });
  if (result) showSubmission(rewrite, headers, result, preview);
  return rewrite.transform(new Response(page.body, { status: failure?.status ?? page.status, headers }));
}

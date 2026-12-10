import type { HTMLRewriterElementContentHandlers } from "@cloudflare/workers-types/index.ts";
import { inquiries, isInquiryKind, type InquiryKind } from "../src/lib/inquiries";
import { submitInquiry, type RequestResult, type SupportServices } from "../src/lib/support-request";

declare class HTMLRewriter {
  on(selector: string, handlers: HTMLRewriterElementContentHandlers): this;
  transform(response: Response): Response;
}
export interface SupportEnv extends SupportServices {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
type Failure = Extract<RequestResult, { ok: false }>;
const cookieName = "studio_inquiry_sent";
const noStore = { "Cache-Control": "no-store" };

function sentCookie(path: string, kind: string, maxAge: number): string {
  return `${cookieName}=${kind}; Max-Age=${maxAge}; Path=${path}; HttpOnly; SameSite=Lax; Secure`;
}

function submittedKind(request: Request, path: string): InquiryKind | undefined {
  if (request.method !== "GET") return;
  const cookie = request.headers.get("Cookie") ?? "";
  const value = cookie.split(";").map(item => item.trim())
    .find(item => item.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  if (!value || !isInquiryKind(value)) return;
  if (inquiries[value].path === path) return value;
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

type PageState = { preview: boolean; sent?: InquiryKind; failure?: Failure };

function renderFormState(page: Response, { preview, sent, failure }: PageState): Response {
  page.headers.delete("Content-Length");
  page.headers.delete("ETag");
  const rewrite = new HTMLRewriter();
  if (preview) rewrite.on("[data-inquiry-preview]", { element(node) { node.removeAttribute("hidden"); } });
  if (sent || failure) {
    // Keep hydration from replacing the native form's per-request confirmation or private fields.
    rewrite.on("script", { element(node) { if (node.getAttribute("type") !== "application/ld+json") node.remove(); } });
  }
  if (sent) {
    page.headers.append("Set-Cookie", sentCookie(inquiries[sent].path, "", 0));
    showConfirmation(rewrite, sent, preview);
  }
  if (failure) showFailure(rewrite, failure);
  return rewrite.transform(page);
}

async function renderPage(request: Request, env: SupportEnv, path: string, failure?: Failure): Promise<Response> {
  const method = request.method === "HEAD" ? "HEAD" : "GET";
  const asset = await env.ASSETS.fetch(new Request(new URL(path + "/", request.url), { method }));
  const headers = new Headers(asset.headers);
  headers.set("Cache-Control", "no-store");
  if (method === "HEAD" || asset.status !== 200) return new Response(asset.body, { status: asset.status, headers });
  const page = new Response(asset.body, { status: failure?.status ?? 200, headers });
  const preview = env.SUPPORT_PREVIEW === "1";
  const sent = submittedKind(request, path);
  const hasSubmissionResult = Boolean(sent || failure);
  if (preview || hasSubmissionResult) return renderFormState(page, { preview, sent, failure });
  return page;
}

function jsonResult(result: RequestResult): Response {
  if (result.ok) return Response.json({ delivery: result.delivery }, { status: 201, headers: noStore });
  return Response.json({ error: result.error }, { status: result.status, headers: noStore });
}

export async function handleInquiries(request: Request, env: SupportEnv): Promise<Response> {
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  if (request.method === "GET" || request.method === "HEAD") return renderPage(request, env, path);
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { ...noStore, Allow: "GET, HEAD, POST" } });
  }
  const result = await submitInquiry(request, env);
  if (request.headers.get("Accept")?.includes("application/json")) return jsonResult(result);
  if (!result.ok) return renderPage(request, env, path, result);
  return new Response(null, { status: 303, headers: {
    ...noStore, Location: path + "/#" + inquiries[result.kind].anchor,
    "Set-Cookie": sentCookie(path, result.kind, 60),
  } });
}

import type { HTMLRewriterElementContentHandlers } from "@cloudflare/workers-types/index.ts";
import { submitSupportRequest, type RequestResult, type SupportServices } from "../src/lib/support-request";

// The Worker exposes HTMLRewriter globally, while the Next app uses the browser Response type.
declare class HTMLRewriter {
  on(selector: string, handlers: HTMLRewriterElementContentHandlers): this;
  transform(response: Response): Response;
}
export interface SupportEnv extends SupportServices {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
const successCookie = "support_request_sent";
const cookieAttributes = "Path=/tech-support; HttpOnly; SameSite=Lax; Secure";
const noStore = { "Cache-Control": "no-store" };

export async function handleSupport(request: Request, env: SupportEnv): Promise<Response> {
  const method = request.method;
  if (!["GET", "HEAD", "POST"].includes(method)) return new Response(null, { status: 405, headers: { ...noStore, Allow: "GET, HEAD, POST" } });
  const preview = env.SUPPORT_PREVIEW === "1";
  let failure: Extract<RequestResult, { ok: false }> | undefined;
  if (method === "POST") {
    const result = await submitSupportRequest(request, env);
    if (request.headers.get("Accept")?.includes("application/json")) {
      return Response.json(result.ok ? { eventId: result.eventId, ...(preview && { preview: true }) } : { error: result.error }, {
        status: result.ok ? 201 : result.status, headers: noStore,
      });
    }
    if (result.ok) return new Response(null, { status: 303, headers: {
      ...noStore, Location: "/tech-support/#request", "Set-Cookie": `${successCookie}=1; Max-Age=60; ${cookieAttributes}`,
    } });
    failure = result;
  }

  // Only the page path is needed by the static asset binding. Never forward submitted fields.
  const html = await env.ASSETS.fetch(new Request(new URL("/tech-support/", request.url), { method: method === "HEAD" ? "HEAD" : "GET" }));
  const headers = new Headers(html.headers);
  headers.set("Cache-Control", "no-store");
  if (method === "HEAD" || html.status !== 200) return new Response(html.body, { status: html.status, headers });
  headers.delete("Content-Length"); headers.delete("ETag");
  const sent = method === "GET" && (request.headers.get("Cookie") || "").split(";").some(value => value.trim() === `${successCookie}=1`);
  const rewrite = new HTMLRewriter();
  if (preview) rewrite.on("[data-support-preview]", { element(node) { node.removeAttribute("hidden"); } });
  const pixel = env.PUBLIC_OPENAI_ADS_PIXEL_ID;
  if (pixel && !preview && request.headers.get("DNT") !== "1" && request.headers.get("Sec-GPC") !== "1") {
    rewrite.on("[data-support-form]", { element(node) { node.setAttribute("data-pixel-id", pixel); } });
  }
  if (sent || failure) {
    // Native submissions render a complete response. Keep the static Next client from replacing these per-request fields.
    rewrite.on("script", { element(node) { if (node.getAttribute("type") !== "application/ld+json") node.remove(); } });
  }
  if (sent) {
    headers.append("Set-Cookie", `${successCookie}=; Max-Age=0; ${cookieAttributes}`);
    rewrite.on("[data-support-success]", { element(node) {
      node.removeAttribute("hidden");
      if (preview) node.setInnerContent("Preview complete. No email was sent.");
    } }).on("[data-support-form]", { element(node) { node.setAttribute("hidden", ""); } });
  }
  if (failure) {
    const { error, values } = failure;
    rewrite.on("[data-support-error]", { element(node) { node.removeAttribute("hidden"); node.setInnerContent(error); } });
    if (values) {
      rewrite.on("#support-email", { element(node) { node.setAttribute("value", values.email); } });
      rewrite.on("#support-message", { element(node) { node.setInnerContent(values.message); } });
    }
  }
  return rewrite.transform(new Response(html.body, { status: failure?.status ?? 200, headers }));
}

import type { HTMLRewriterElementContentHandlers } from "@cloudflare/workers-types/index.ts";
import { inquiries, isInquiryKind } from "../src/lib/inquiries";
import { submitInquiry, type RequestResult, type SupportServices } from "../src/lib/support-request";

declare class HTMLRewriter {
  on(selector: string, handlers: HTMLRewriterElementContentHandlers): this;
  transform(response: Response): Response;
}
export interface SupportEnv extends SupportServices {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
const cookieName = "studio_inquiry_sent";
const noStore = { "Cache-Control": "no-store" };

export async function handleInquiries(request: Request, env: SupportEnv): Promise<Response> {
  const method = request.method;
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  if (!["GET", "HEAD", "POST"].includes(method)) {
    return new Response(null, { status: 405, headers: { ...noStore, Allow: "GET, HEAD, POST" } });
  }
  const preview = env.SUPPORT_PREVIEW === "1";
  const cookieAttributes = `Path=${path}; HttpOnly; SameSite=Lax; Secure`;
  let failure: Extract<RequestResult, { ok: false }> | undefined;
  if (method === "POST") {
    const result = await submitInquiry(request, env);
    if (request.headers.get("Accept")?.includes("application/json")) {
      return Response.json(result.ok ? { delivery: result.delivery } : { error: result.error }, {
        status: result.ok ? 201 : result.status, headers: noStore,
      });
    }
    if (result.ok) return new Response(null, { status: 303, headers: {
      ...noStore, Location: path + "/#" + inquiries[result.kind].anchor,
      "Set-Cookie": `${cookieName}=${result.kind}; Max-Age=60; ${cookieAttributes}`,
    } });
    failure = result;
  }
  const asset = await env.ASSETS.fetch(new Request(new URL(path + "/", request.url), { method: method === "HEAD" ? "HEAD" : "GET" }));
  const headers = new Headers(asset.headers);
  headers.set("Cache-Control", "no-store");
  if (method === "HEAD" || asset.status !== 200) return new Response(asset.body, { status: asset.status, headers });
  const cookieValue = request.headers.get("Cookie")?.split(";").map(item => item.trim())
    .find(item => item.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
  const sent = method === "GET" && cookieValue && isInquiryKind(cookieValue) && inquiries[cookieValue].path === path ? cookieValue : undefined;
  if (!preview && !sent && !failure) return new Response(asset.body, { headers });

  headers.delete("Content-Length");
  headers.delete("ETag");
  const rewrite = new HTMLRewriter();
  if (preview) rewrite.on("[data-inquiry-preview]", { element(node) { node.removeAttribute("hidden"); } });
  if (sent || failure) {
    // A native form POST can render private field values. Prevent hydration replacing the per-request HTML.
    rewrite.on("script", { element(node) { if (node.getAttribute("type") !== "application/ld+json") node.remove(); } });
  }
  if (sent) {
    headers.append("Set-Cookie", `${cookieName}=; Max-Age=0; ${cookieAttributes}`);
    rewrite.on(`[data-inquiry-panel="${sent}"] [data-inquiry-success]`, { element(node) {
      node.removeAttribute("hidden");
      if (preview) node.setInnerContent("Preview complete. No message was sent.");
    } }).on(`[data-inquiry-kind="${sent}"]`, { element(node) { node.setAttribute("hidden", ""); } });
  }
  if (failure) {
    const { kind, error, values } = failure;
    const panels = kind ? `[data-inquiry-panel="${kind}"]` : "[data-inquiry-panel]";
    rewrite.on(panels + " [data-inquiry-error]", { element(node) {
      node.removeAttribute("hidden"); node.setInnerContent(error);
    } });
    if (values) {
      rewrite.on(panels + ' input[name="email"]', { element(node) { node.setAttribute("value", values.email); } });
      rewrite.on(panels + ' textarea[name="message"]', { element(node) { node.setInnerContent(values.message); } });
      rewrite.on(panels + ' select[name="role"] option', { element(node) {
        if (node.getAttribute("value") === values.role) node.setAttribute("selected", "");
        else node.removeAttribute("selected");
      } });
    }
  }
  return rewrite.transform(new Response(asset.body, { status: failure?.status ?? 200, headers }));
}

import { inquiryDetails } from "../src/lib/inquiries";
import { submitInquiry, type RequestResult, type SupportServices } from "../src/lib/support-request";
import { renderInquiryHTML, sentCookie } from "./inquiry-html";

export interface SupportEnv extends SupportServices {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
type Failure = Extract<RequestResult, { ok: false }>;
const noStore = { "Cache-Control": "no-store" };
const readMethods = new Set(["GET", "HEAD"]);

async function renderPage(request: Request, env: SupportEnv, path: string, failure?: Failure): Promise<Response> {
  const method = request.method === "HEAD" ? "HEAD" : "GET";
  const asset = await env.ASSETS.fetch(new Request(new URL(path + "/", request.url), { method }));
  const headers = new Headers(asset.headers);
  headers.set("Cache-Control", "no-store");
  const page = new Response(asset.body, { status: asset.status, headers });
  if (method === "HEAD" || page.status !== 200) return page;
  return renderInquiryHTML(page, request, { path, preview: env.SUPPORT_PREVIEW === "1", failure });
}

function jsonResult(result: RequestResult): Response {
  if (result.ok) return Response.json({ delivery: result.delivery }, { status: 201, headers: noStore });
  return Response.json({ error: result.error }, { status: result.status, headers: noStore });
}

export async function handleInquiries(request: Request, env: SupportEnv): Promise<Response> {
  const path = new URL(request.url).pathname.replace(/\/$/, "");
  if (readMethods.has(request.method)) return renderPage(request, env, path);
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { ...noStore, Allow: "GET, HEAD, POST" } });
  }
  const result = await submitInquiry(request, env);
  if (request.headers.get("Accept")?.includes("application/json")) return jsonResult(result);
  if (!result.ok) return renderPage(request, env, path, result);
  return new Response(null, { status: 303, headers: {
    ...noStore, Location: path + "/#" + inquiryDetails(result.kind).anchor,
    "Set-Cookie": sentCookie(path, result.kind, 60),
  } });
}

import { isServicePath, servicePaths, studioOrigin, supportOrigin } from "../src/lib/support-links";

const readMethods = new Set(["GET", "HEAD"]);
const studioOrigins = new Set([studioOrigin, "https://www.urmom.systems"]);
const supportPaths = new Set<string>([...servicePaths, "/api/interaction"]);
const supportFiles = new Map([
  ["/robots.txt", {
    contentType: "text/plain; charset=utf-8",
    body: `User-agent: *\nAllow: /\nSitemap: ${supportOrigin}/sitemap.xml\n`,
  }],
  ["/sitemap.xml", {
    contentType: "application/xml; charset=utf-8",
    body: '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      servicePaths.map(service => `<url><loc>${supportOrigin}${service}/</loc></url>`).join("") + "</urlset>",
  }],
]);

// Other site pages keep their primary origin, including routes protected there by Access.
function routeSupportHost(url: URL, path: string, method: string): Response | undefined {
  if (supportPaths.has(path)) return;
  if (!readMethods.has(method)) {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }
  const file = supportFiles.get(path);
  if (!file) return Response.redirect(studioOrigin + url.pathname + url.search, 308);
  return new Response(method === "HEAD" ? null : file.body, {
    headers: { "Content-Type": file.contentType },
  });
}

export function routeWebsiteHost(request: Request): Response | undefined {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "");
  if (url.origin === supportOrigin) return routeSupportHost(url, path, request.method);
  if (!studioOrigins.has(url.origin)) return;
  if (!isServicePath(path)) return;
  if (!readMethods.has(request.method)) return;
  return Response.redirect(supportOrigin + path + "/" + url.search, 308);
}

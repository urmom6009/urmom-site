import { isServicePath, servicePaths, studioOrigin, supportOrigin } from "../src/lib/support-links";

// Serve only the two public service pages and their collector on the support domain.
// Other site pages keep their primary origin, including routes protected there by Access.
export function routeWebsiteHost(request: Request): Response | undefined {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, "");
  const onSupport = url.origin === supportOrigin;
  const read = request.method === "GET" || request.method === "HEAD";

  if (onSupport && (path === "/robots.txt" || path === "/sitemap.xml") && read) {
    const sitemap = path === "/sitemap.xml";
    const body = sitemap
      ? '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        servicePaths.map(service => `<url><loc>${supportOrigin}${service}/</loc></url>`).join("") + "</urlset>"
      : `User-agent: *\nAllow: /\nSitemap: ${supportOrigin}/sitemap.xml\n`;
    return new Response(request.method === "HEAD" ? null : body, {
      headers: { "Content-Type": sitemap ? "application/xml; charset=utf-8" : "text/plain; charset=utf-8" },
    });
  }

  if (onSupport && !isServicePath(path) && path !== "/api/interaction") {
    if (!read) return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    return Response.redirect(studioOrigin + url.pathname + url.search, 308);
  }
  if ((url.origin === studioOrigin || url.origin === "https://www.urmom.systems") && isServicePath(path) && read) {
    return Response.redirect(supportOrigin + path + "/" + url.search, 308);
  }
}

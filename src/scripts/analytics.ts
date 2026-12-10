import { allowed, campaigns, channels, creatives, formKinds, isAttribution, mailInterest, media, placementOf, publicPage, sources } from "../lib/interaction";
import { isServicePath, supportOrigin } from "../lib/support-links";
import { inquiries } from "../lib/inquiries";
import { siteURL } from "../lib/site";
import type { Attribution, Interaction } from "../lib/interaction";

const cacheKey = "studio:entry:v2";
const idleLimit = 30 * 60 * 1000;
const paused = () => navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

function tagValue<T extends string>(value: string | null, options: readonly T[]) {
  if (!value) return "none";
  const normalized = value.toLowerCase().replaceAll("-", "_");
  return allowed(options, normalized) ? normalized : "other";
}

const studioHosts = new Set([new URL(siteURL).host, "www.urmom.systems", new URL(supportOrigin).host]);
const ownedLink = (url: URL) => url.protocol === "https:" && studioHosts.has(url.host);
let previousPage: Interaction["page"] | undefined;

function entryContext(page: Interaction["page"], clientNavigation: boolean): Attribution {
  const query = new URLSearchParams(location.search);
  const tag = query.get("utm_campaign");
  const campaign = tag ? (allowed(campaigns, tag) ? tag : "other") : "none";
  const medium = tagValue(query.get("utm_medium"), media);
  const source = tagValue(query.get("utm_source"), sources);
  const creative = tagValue(query.get("utm_content"), creatives);
  let referrer: URL | undefined;
  try { referrer = new URL(document.referrer); } catch { /* Direct visit or suppressed referrer. */ }
  const internal = referrer?.origin === location.origin;
  const fromSisterSite = referrer && !internal && ownedLink(referrer) && ownedLink(new URL(location.href));
  const forwardedLanding = publicPage(query.get("studio_entry") || "unknown");
  const forwardedChannel = query.get("studio_channel");
  const reload = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  // Browsing within the site should keep the original entry point. A fresh external visit replaces it.
  if (clientNavigation || internal || (!referrer && (reload?.type === "reload" || reload?.type === "back_forward"))) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
      const age = Date.now() - saved?.seen;
      if (age >= 0 && age < idleLimit && isAttribution(saved.context)) {
        return saved.context;
      }
    } catch { /* Storage is optional. */ }
  }
  // Browser storage is origin-specific. Only a link from another studio-owned origin may carry this context.
  if (fromSisterSite && forwardedLanding && allowed(channels, forwardedChannel)) {
    return { landing: forwardedLanding, channel: forwardedChannel, campaign, source, medium, creative };
  }
  const host = referrer?.hostname || "";
  const matches = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  let channel: Interaction["channel"] = "direct";
  if (medium === "email" || medium === "newsletter" || medium === "outreach" || source === "email" || source === "newsletter") channel = "email";
  else if (["cpc", "ppc", "paid", "paid_social", "display"].includes(medium || "")) channel = "paid";
  else if (medium === "partner" || source === "partner") channel = "partner";
  else if (medium === "social" || medium === "organic_social" || ["linkedin", "instagram", "facebook", "threads", "bluesky"].includes(source || "") || ["linkedin.com", "lnkd.in", "instagram.com", "facebook.com", "t.co", "x.com", "reddit.com", "bsky.app"].some(matches)) channel = "social";
  else if (medium === "organic" || ["google", "bing", "duckduckgo"].includes(source || "") || ["google.com", "bing.com", "duckduckgo.com", "search.yahoo.com", "search.brave.com"].some(matches)) channel = "search";
  else if (medium === "referral" || (referrer && !internal && !fromSisterSite)) channel = "referral";
  else if (source !== "none" || medium !== "none" || creative !== "none" || tag) channel = "other";
  return { landing: page, channel, campaign, source, medium, creative };
}

export function startAnalytics() {
  const activePage = publicPage(location.pathname);
  if (!activePage || paused()) return;
  const page: Interaction["page"] = activePage;
  const controller = new AbortController();
  const { signal } = controller;
  const context = entryContext(page, previousPage !== undefined && previousPage !== page);
  previousPage = page;
  function record(
    event: Interaction["event"], placement: Interaction["placement"], interest: Interaction["interest"],
  ) {
    if (signal.aborted || paused()) return;
    try { sessionStorage.setItem(cacheKey, JSON.stringify({ context, seen: Date.now() })); } catch { /* Storage is optional. */ }
    void fetch("/api/interaction", {
      method: "POST", headers: { "Content-Type": "application/json" }, mode: "same-origin",
      credentials: "omit", referrerPolicy: "origin", keepalive: true,
      body: JSON.stringify({ event, page, placement, interest, ...context, scope: "none", service: "none" }),
    }).catch(() => {});
  }
  queueMicrotask(() => record("page_view", "body", "none"));

  function click(event: MouseEvent) {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const placement = placementOf(link);
    if (link.protocol === "mailto:") {
      record("email_click", placement, mailInterest(link, page));
      return;
    }
    if (link.protocol !== "https:" && link.protocol !== "http:") return;
    const destination = new URL(link.href);
    // Follow the same cross-host service routes as the Worker, including relative header/footer links.
    if (ownedLink(destination) && ownedLink(new URL(location.href))) {
      const route = destination.pathname.replace(/\/$/, "");
      destination.host = new URL(isServicePath(route) ? supportOrigin : siteURL).host;
    }
    const crossHost = destination.origin !== location.origin;
    if (crossHost && !(ownedLink(destination) && ownedLink(new URL(location.href)))) return;
    const target = publicPage(destination.pathname);
    if (!target) return;
    if (crossHost && !paused() && ![...destination.searchParams.keys()].some(key => key.startsWith("utm_"))) {
      destination.searchParams.set("studio_entry", context.landing);
      destination.searchParams.set("studio_channel", context.channel);
      for (const [key, value] of [["utm_source", context.source], ["utm_medium", context.medium], ["utm_campaign", context.campaign], ["utm_content", context.creative]]) {
        if (value !== "none") destination.searchParams.set(key, value);
      }
      link.href = destination.href;
    }

    const formKind = formKinds.find(kind => target === inquiries[kind].path && destination.hash === "#" + inquiries[kind].anchor);
    if (formKind) {
      record("inquiry_click", placement, formKind);
    } else if (target === "/contact" && target !== page) {
      record("inquiry_click", placement, "general");
    } else if ((target === "/tech-support" || target === "/book") && target !== page) {
      record("inquiry_click", placement, "technical_help");
    } else if (target !== page || crossHost) {
      if (target === "/home" || target === "/sm-biz") record("interest_click", placement, target === "/home" ? "home_support" : "small_business_support");
      else if (target === "/chord" || target === "/systems") record("interest_click", placement, target === "/chord" ? "chord" : "systems");
    }
  }
  document.addEventListener("click", click, { capture: true, signal });
  document.addEventListener("auxclick", event => { if (event.button === 1) click(event); }, { capture: true, signal });

  for (const form of document.querySelectorAll<HTMLFormElement>("form[data-inquiry-kind]")) {
    const kind = form.dataset.inquiryKind;
    if (!allowed(formKinds, kind)) continue;
    form.addEventListener("input", () => {
      record("form_start", "request", kind);
    }, { once: true, signal });
    form.addEventListener("studio:inquiry-accepted", () => record("inquiry_accepted", "request", kind), { signal });
  }
  return () => controller.abort();
}

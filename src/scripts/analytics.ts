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

function siteDestination(link: HTMLAnchorElement): URL | undefined {
  if (link.protocol !== "https:" && link.protocol !== "http:") return;
  const destination = new URL(link.href);
  if (ownedLink(destination) && ownedLink(new URL(location.href))) {
    // The Worker serves service pages on the support host, even when a link is relative.
    const route = destination.pathname.replace(/\/$/, "");
    destination.host = new URL(isServicePath(route) ? supportOrigin : siteURL).host;
  } else if (destination.origin !== location.origin) {
    return;
  }
  return destination;
}

function forwardAttribution(link: HTMLAnchorElement, destination: URL, context: Attribution) {
  if (destination.origin === location.origin || paused()) return;
  const hasCampaignTag = [...destination.searchParams.keys()].some(key => key.startsWith("utm_"));
  if (hasCampaignTag) return;
  destination.searchParams.set("studio_entry", context.landing);
  destination.searchParams.set("studio_channel", context.channel);
  const tags = { utm_source: context.source, utm_medium: context.medium, utm_campaign: context.campaign, utm_content: context.creative };
  for (const [key, value] of Object.entries(tags)) {
    if (value !== "none") destination.searchParams.set(key, value);
  }
  link.href = destination.href;
}

type Page = Interaction["page"];
type LinkAction = { event: "inquiry_click" | "interest_click"; interest: Interaction["interest"] };
const pageActions = new Map<Page, LinkAction>([
  ["/contact", { event: "inquiry_click", interest: "general" }],
  ["/tech-support", { event: "inquiry_click", interest: "technical_help" }],
  ["/book", { event: "inquiry_click", interest: "technical_help" }],
  ["/home", { event: "interest_click", interest: "home_support" }],
  ["/sm-biz", { event: "interest_click", interest: "small_business_support" }],
  ["/chord", { event: "interest_click", interest: "chord" }],
  ["/systems", { event: "interest_click", interest: "systems" }],
]);

function linkAction(page: Page, target: Page, destination: URL): LinkAction | undefined {
  const form = inquiries.find(({ path, anchor }) => target === path && destination.hash === "#" + anchor);
  if (form) return { event: "inquiry_click", interest: form.kind };
  const action = pageActions.get(target);
  if (target !== page) return action;
  if (action?.event === "interest_click" && destination.origin !== location.origin) return action;
}

type PageVisit = { page: Page; context: Attribution; signal: AbortSignal };
type RecordInteraction = (
  event: Interaction["event"], placement: Interaction["placement"], interest: Interaction["interest"],
) => void;

function createRecorder({ page, context, signal }: PageVisit): RecordInteraction {
  return (event, placement, interest) => {
    if (signal.aborted || paused()) return;
    try { sessionStorage.setItem(cacheKey, JSON.stringify({ context, seen: Date.now() })); } catch { /* Storage is optional. */ }
    void fetch("/api/interaction", {
      method: "POST", headers: { "Content-Type": "application/json" }, mode: "same-origin",
      credentials: "omit", referrerPolicy: "origin", keepalive: true,
      body: JSON.stringify({ event, page, placement, interest, ...context, scope: "none", service: "none" }),
    }).catch(() => {});
  };
}

function recordLinkClick(event: MouseEvent, { page, context }: PageVisit, record: RecordInteraction) {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;
  const placement = placementOf(link);
  if (link.protocol === "mailto:") {
    record("email_click", placement, mailInterest(link, page));
    return;
  }
  const destination = siteDestination(link);
  if (!destination) return;
  const target = publicPage(destination.pathname);
  if (!target) return;
  forwardAttribution(link, destination, context);
  const action = linkAction(page, target, destination);
  if (action) record(action.event, placement, action.interest);
}

function listenForLinks(visit: PageVisit, record: RecordInteraction) {
  const options = { capture: true, signal: visit.signal };
  const click = (event: MouseEvent) => recordLinkClick(event, visit, record);
  document.addEventListener("click", click, options);
  document.addEventListener("auxclick", event => { if (event.button === 1) click(event); }, options);
}

function listenForInquiries(signal: AbortSignal, record: RecordInteraction) {
  for (const form of document.querySelectorAll<HTMLFormElement>("form[data-inquiry-kind]")) {
    const kind = form.dataset.inquiryKind;
    if (!allowed(formKinds, kind)) continue;
    form.addEventListener("input", () => {
      record("form_start", "request", kind);
    }, { once: true, signal });
    form.addEventListener("studio:inquiry-accepted", () => record("inquiry_accepted", "request", kind), { signal });
  }
}

export function startAnalytics() {
  const page = publicPage(location.pathname);
  if (!page || paused()) return;

  const controller = new AbortController();
  const context = entryContext(page, previousPage !== undefined && previousPage !== page);
  previousPage = page;
  const visit = { page, context, signal: controller.signal };
  const record = createRecorder(visit);

  queueMicrotask(() => record("page_view", "body", "none"));
  listenForLinks(visit, record);
  listenForInquiries(visit.signal, record);
  return () => controller.abort();
}

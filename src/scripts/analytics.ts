import { allowed, campaigns, creatives, isAttribution, mailInterest, media, placementOf, publicPage, sources } from "../lib/interaction";
import type { Attribution, Interaction } from "../lib/interaction";

const cacheKey = "studio:entry:v2";
const idleLimit = 30 * 60 * 1000;
const paused = () => navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

function tagValue<T extends string>(value: string | null, options: readonly T[]) {
  if (!value) return "none";
  const normalized = value.toLowerCase().replaceAll("-", "_");
  return allowed(options, normalized) ? normalized : "other";
}

function entryContext(page: Interaction["page"]): Attribution {
  const query = new URLSearchParams(location.search);
  const tag = query.get("utm_campaign");
  const campaign = tag ? (allowed(campaigns, tag) ? tag : "other") : "none";
  const medium = tagValue(query.get("utm_medium"), media);
  const source = tagValue(query.get("utm_source"), sources);
  const creative = tagValue(query.get("utm_content"), creatives);
  let referrer: URL | undefined;
  try { referrer = new URL(document.referrer); } catch { /* Direct visit or suppressed referrer. */ }
  const internal = referrer?.origin === location.origin;
  const reload = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  // Browsing within the site should keep the original entry point. A fresh external visit replaces it.
  if (internal || (!referrer && (reload?.type === "reload" || reload?.type === "back_forward"))) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(cacheKey) || "null");
      const age = Date.now() - saved?.seen;
      if (age >= 0 && age < idleLimit && isAttribution(saved.context)) {
        return saved.context;
      }
    } catch { /* Storage is optional. */ }
  }
  const host = referrer?.hostname || "";
  const matches = (domain: string) => host === domain || host.endsWith(`.${domain}`);
  let channel: Interaction["channel"] = "direct";
  if (medium === "email" || medium === "newsletter" || medium === "outreach" || source === "email" || source === "newsletter") channel = "email";
  else if (["cpc", "ppc", "paid", "paid_social", "display"].includes(medium || "")) channel = "paid";
  else if (medium === "partner" || source === "partner") channel = "partner";
  else if (medium === "social" || medium === "organic_social" || ["linkedin", "instagram", "facebook", "threads", "bluesky"].includes(source || "") || ["linkedin.com", "lnkd.in", "instagram.com", "facebook.com", "t.co", "x.com", "reddit.com", "bsky.app"].some(matches)) channel = "social";
  else if (medium === "organic" || ["google", "bing", "duckduckgo"].includes(source || "") || ["google.com", "bing.com", "duckduckgo.com", "search.yahoo.com", "search.brave.com"].some(matches)) channel = "search";
  else if (medium === "referral" || (referrer && !internal)) channel = "referral";
  else if (source !== "none" || medium !== "none" || creative !== "none" || tag) channel = "other";
  return { landing: page, channel, campaign, source, medium, creative };
}

export function startAnalytics() {
  const activePage = publicPage(location.pathname);
  if (!activePage || paused()) return;
  const page: Interaction["page"] = activePage;
  const controller = new AbortController();
  const { signal } = controller;
  const context = entryContext(page);
  function record(
    event: Interaction["event"], placement: Interaction["placement"], interest: Interaction["interest"],
    scope: Interaction["scope"] = "none", service: Interaction["service"] = "none",
  ) {
    if (signal.aborted || paused()) return;
    try { sessionStorage.setItem(cacheKey, JSON.stringify({ context, seen: Date.now() })); } catch { /* Storage is optional. */ }
    void fetch("/api/interaction", {
      method: "POST", headers: { "Content-Type": "application/json" }, mode: "same-origin",
      credentials: "omit", referrerPolicy: "origin", keepalive: true,
      body: JSON.stringify({ event, page, placement, interest, ...context, scope, service }),
    }).catch(() => {});
  }
  queueMicrotask(() => record("page_view", "body", "none"));

  const example = document.querySelector<HTMLElement>("[data-walkthrough]");
  if (example) {
    const section = example.closest("[data-placement='walkthrough']") ?? example;
    let recorded = false;
    let observer: IntersectionObserver | undefined;
    const viewed = () => {
      if (recorded) return;
      recorded = true;
      observer?.disconnect();
      section.removeEventListener("click", interacted);
      record("walkthrough_view", "walkthrough", "chord");
    };
    const interacted = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("a[href], button, summary, input, select")) viewed();
    };
    section.addEventListener("click", interacted, { signal });
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) viewed();
      }, { threshold: 0.5 });
      observer.observe(example);
      signal.addEventListener("abort", () => observer?.disconnect(), { once: true });
    }
  }

  function click(event: MouseEvent) {
    if (event.defaultPrevented || !(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const placement = placementOf(link);
    if (link.protocol === "mailto:") {
      record("email_click", placement, mailInterest(link, page));
      return;
    }
    if (link.origin !== location.origin) return;
    const target = publicPage(link.pathname);
    if (target === page && !((target === "/book" || target === "/tech-support") && link.hash === "#request")) return;
    if (target === "/book" || target === "/tech-support") record("inquiry_click", placement, "technical_help");
    else if (target === "/contact") record("inquiry_click", placement, "general");
    else if (target === "/chord" || target === "/systems") record("interest_click", placement, target === "/chord" ? "chord" : "systems");
  }
  document.addEventListener("click", click, { signal });
  document.addEventListener("auxclick", event => { if (event.button === 1) click(event); }, { signal });

  const supportForm = document.querySelector<HTMLFormElement>("[data-support-form]");
  supportForm?.addEventListener("support:request-sent", () => record("support_request_accepted", "request", "technical_help"), { once: true, signal });
  const form = document.querySelector<HTMLFormElement>("#booking-request");
  (supportForm ?? form)?.addEventListener("input", () => record("form_start", "request", "technical_help"), { once: true, signal });
  form?.addEventListener("booking:email-prepared", () => {
    const selected = (name: string) => {
      const field = form.elements.namedItem(name);
      return field instanceof HTMLSelectElement ? field.value : "";
    };
    const scope = new Map<string, Interaction["scope"]>([
      ["Personal device or home", "personal"], ["Team or small business", "team"], ["Enterprise organization", "enterprise"],
    ]).get(selected("scope")) ?? "none";
    const service = new Map<string, Interaction["service"]>([
      ["Device setup or troubleshooting", "device"], ["Network or account setup", "network"],
      ["Team systems and workflows", "workflow"], ["Infrastructure or enterprise planning", "infrastructure"], ["Something else", "other"],
    ]).get(selected("service")) ?? "none";
    record("email_prepared", "request", "technical_help", scope, service);
  }, { signal });
  return () => controller.abort();
}

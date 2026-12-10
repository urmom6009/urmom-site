import { inquiries, type InquiryKind } from "./inquiries";

// Both the browser and the collector use this vocabulary. No free-text fields enter the dataset.
export const pages = ["/", "/about", "/book", "/chord", "/contact", "/projects", "/research", "/resume", "/tech-support", "/home", "/sm-biz", "/privacy", "/terms", "/systems", "/writing", "/projects/adaptive-cfd-solver", "/projects/minecraft-server-operations", "/projects/urmom-systems-infrastructure"] as const;
const placements = ["hero", "offerings", "service", "studio", "request", "contact", "header", "footer", "walkthrough", "body"] as const;
export const formKinds = Object.keys(inquiries) as InquiryKind[];
const interests = ["none", ...formKinds, "home_support", "small_business_support", "systems", "workflow"] as const;
export const channels = ["direct", "search", "social", "referral", "email", "paid", "partner", "other"] as const;
export const campaigns = ["none", "other", "technical-help", "chord-pilot", "studio-intro", "chord_phx_pilot"] as const;
const events = ["page_view", "inquiry_click", "interest_click", "form_start", "email_click", "email_prepared", "support_request_accepted", "inquiry_accepted", "walkthrough_view"] as const;

const scopes = ["none", "personal", "team", "enterprise"] as const;
const services = ["none", "device", "network", "workflow", "infrastructure", "other"] as const;
export const sources = ["none", "other", "linkedin", "instagram", "facebook", "threads", "bluesky", "google", "bing", "duckduckgo", "partner", "outreach", "email", "newsletter", "website"] as const;
export const media = ["none", "other", "organic", "social", "organic_social", "paid", "paid_social", "cpc", "ppc", "display", "email", "outreach", "newsletter", "referral", "partner", "direct"] as const;
export const creatives = ["none", "other", "open_slot", "booking_handoff", "open_slot_feed", "open_slot_story", "open_slot_square", "open_slot_portrait", "open_slot_landscape", "booking_handoff_feed", "booking_handoff_story", "booking_handoff_square", "booking_handoff_portrait", "booking_handoff_landscape"] as const;

const fields = { event: events, page: pages, placement: placements, interest: interests, landing: pages, channel: channels, campaign: campaigns, scope: scopes, service: services, source: sources, medium: media, creative: creatives };
export type Interaction = { [K in keyof typeof fields]: (typeof fields)[K][number] };
export type Attribution = Pick<Interaction, "landing" | "channel" | "campaign" | "source" | "medium" | "creative">;

export function allowed<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

const fieldOrder = Object.keys(fields) as (keyof Interaction)[];
const acceptanceRoutes = new Map<Interaction["event"], ReadonlyMap<string, string>>([
  ["inquiry_accepted", new Map(formKinds.map(kind => [kind, inquiries[kind].path]))],
  // Earlier versions recorded successful technical support requests under this event.
  ["support_request_accepted", new Map([["technical_help", "/tech-support"]])],
]);

function hasAllowedFields(value: unknown): value is Interaction {
  if (value === null || typeof value !== "object") return false;
  if (Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return Object.keys(record).length === fieldOrder.length
    && fieldOrder.every(key => allowed(fields[key], record[key]));
}

function matchesEventContext({ event, scope, service, placement, interest, page }: Interaction): boolean {
  if (event === "email_prepared") return true;
  if (scope !== "none" || service !== "none") return false;
  const routes = acceptanceRoutes.get(event);
  if (!routes) return true;
  return placement === "request" && routes.get(interest) === page;
}

export function parseInteraction(value: unknown): string[] | undefined {
  if (!hasAllowedFields(value) || !matchesEventContext(value)) return;
  return fieldOrder.map(key => value[key]);
}

export function isAttribution(value: unknown): value is Attribution {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return Object.keys(item).length === 6 && allowed(pages, item.landing) && allowed(channels, item.channel) &&
    allowed(campaigns, item.campaign) && allowed(sources, item.source) && allowed(media, item.medium) && allowed(creatives, item.creative);
}

export function publicPage(path: string): Interaction["page"] | undefined {
  const clean = path.replace(/\/+$/, "") || "/";
  return allowed(pages, clean) ? clean : undefined;
}

export function placementOf(element: Element): Interaction["placement"] {
  const value = element.closest("[data-placement]")?.getAttribute("data-placement");
  if (allowed(placements, value)) return value;
  if (element.closest("header")) return "header";
  if (element.closest("footer")) return "footer";
  return "body";
}

export function mailInterest(element: HTMLAnchorElement, page: string): Interaction["interest"] {
  const value = element.dataset.interest;
  if (allowed(interests, value)) return value;
  if (page === "/book") return "technical_help";
  if (page === "/chord") return "chord";
  return "general";
}

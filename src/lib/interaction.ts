import { inquiries } from "./inquiries";

// Both the browser and the collector use this vocabulary. No free-text fields enter the dataset.
export const pages = ["/", "/about", "/book", "/chord", "/contact", "/projects", "/research", "/resume", "/tech-support", "/home", "/sm-biz", "/privacy", "/terms", "/systems", "/writing", "/projects/adaptive-cfd-solver", "/projects/minecraft-server-operations", "/projects/urmom-systems-infrastructure"] as const;
const placements = ["hero", "offerings", "service", "studio", "request", "contact", "header", "footer", "walkthrough", "body"] as const;
export const formKinds = inquiries.map(definition => definition.kind);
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

const schema = Object.entries(fields);
const acceptanceRoutes = new Map<Interaction["event"], ReadonlyMap<string, string>>([
  ["inquiry_accepted", new Map(inquiries.map(({ kind, path }) => [kind, path]))],
  // Earlier versions recorded successful technical support requests under this event.
  ["support_request_accepted", new Map([["technical_help", "/tech-support"]])],
]);

function orderedValues(input: ReadonlyMap<string, unknown>): string[] | undefined {
  if (input.size !== schema.length) return;
  const blobs: string[] = [];
  for (const [field, choices] of schema) {
    const value = input.get(field);
    if (!allowed(choices, value)) return;
    blobs.push(value);
  }
  return blobs;
}

function matchesEventContext({ event, scope, service, placement, interest, page }: Interaction): boolean {
  if (event === "email_prepared") return true;
  if (scope !== "none" || service !== "none") return false;
  const routes = acceptanceRoutes.get(event);
  if (!routes) return true;
  return placement === "request" && routes.get(interest) === page;
}

export function parseInteraction(value: unknown): string[] | undefined {
  if (value === null || typeof value !== "object") return;
  if (Array.isArray(value)) return;
  const input = new Map<string, unknown>(Object.entries(value));
  const blobs = orderedValues(input);
  if (!blobs) return;
  // Event rules must inspect the same validated field values that will be written.
  if (!matchesEventContext(Object.fromEntries(input) as Interaction)) return;
  return blobs;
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

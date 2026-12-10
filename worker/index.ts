import { inquiries } from "../src/lib/inquiries";
import { handleInteraction, type InteractionDataset } from "./interaction";
import { handleInquiries } from "./support";
import { routeWebsiteHost } from "./routing";

type Env = Parameters<typeof handleInquiries>[1] & {
  INTERACTIONS?: InteractionDataset;
};

const inquiryPaths = new Set<string>(Object.values(inquiries).map(inquiry => inquiry.path));
const resumePaths = new Set(["/resume", "/resume-backup"]);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const routed = routeWebsiteHost(request);
    if (routed) return routed;
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "");
    if (path === "/api/interaction") return handleInteraction(request, env.INTERACTIONS);
    if (inquiryPaths.has(path)) return handleInquiries(request, env);
    if (resumePaths.has(path)) {
      return Response.redirect(new URL("/about#resume", url), 302);
    }
    return env.ASSETS.fetch(request);
  },
};

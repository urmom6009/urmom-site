import { handleInteraction, type InteractionDataset } from "./interaction";
import { handleInquiries } from "./support";
import { routeWebsiteHost } from "./routing";

type Env = Parameters<typeof handleInquiries>[1] & {
  INTERACTIONS?: InteractionDataset;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const routed = routeWebsiteHost(request);
    if (routed) return routed;
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "");
    if (path === "/api/interaction") return handleInteraction(request, env.INTERACTIONS);
    if (path === "/tech-support" || path === "/contact" || path === "/chord") return handleInquiries(request, env);
    if (path === "/resume" || path === "/resume-backup") {
      return Response.redirect(new URL("/about#resume", url), 302);
    }
    return env.ASSETS.fetch(request);
  },
};

import { handleInteraction, type InteractionDataset } from "./interaction";
import { handleSupport } from "./support";

type Env = Parameters<typeof handleSupport>[1] & {
  INTERACTIONS?: InteractionDataset;
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/$/, "");
    if (path === "/api/interaction") return handleInteraction(request, env.INTERACTIONS);
    if (path === "/tech-support") return handleSupport(request, env);
    if (path === "/resume" || path === "/resume-backup") {
      return Response.redirect(new URL("/about#resume", url), 302);
    }
    return env.ASSETS.fetch(request);
  },
};

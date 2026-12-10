import type { MetadataRoute } from "next";
import { canonicalURL } from "@/lib/site";
import { pages } from "@/lib/interaction";
import { isServicePath } from "@/lib/support-links";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...new Set<string>([...pages, "/terms", "/privacy"])]
    .filter(path => path !== "/resume" && !isServicePath(path))
    .map(path => ({ url: canonicalURL(path) }));
}

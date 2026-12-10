import type { MetadataRoute } from "next";
import { canonicalURL } from "@/lib/site";
import { pages } from "@/lib/interaction";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.filter(path => path !== "/resume").map(path => ({ url: canonicalURL(path) }));
}

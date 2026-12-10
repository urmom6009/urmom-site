import type { Metadata } from "next";
import { isServicePath, studioOrigin, supportOrigin } from "./support-links";

export const siteURL = studioOrigin;
export const studioName = "Urmom Systems";

export function canonicalURL(path: string) {
  const cleanPath = path.replace(/\/$/, "");
  return new URL(cleanPath + "/", isServicePath(cleanPath) ? supportOrigin : siteURL).href;
}

type PageOptions = { image?: string; imageAlt?: string; width?: number; height?: number; noindex?: boolean };

export function pageMetadata(path: string, title: string, description: string, options: PageOptions = {}) {
  const url = canonicalURL(path);
  const image = {
    url: new URL(options.image ?? "/brand/studio-card.png", siteURL).href,
    width: options.width ?? 1200,
    height: options.height ?? 630,
    alt: options.imageAlt ?? "Urmom Systems studio wordmark",
  };
  return {
    title,
    description,
    alternates: { canonical: url },
    ...(options.noindex && { robots: { index: false, follow: false } }),
    openGraph: { type: "website", siteName: studioName, locale: "en_US", url, title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  } satisfies Metadata;
}

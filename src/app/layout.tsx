import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/styles/global.css";
import Analytics from "@/components/Analytics";
import BrandLink from "@/components/BrandLink";
import MainNav from "@/components/MainNav";
import { serviceHref } from "@/lib/support-links";
import { siteURL, studioName } from "@/lib/site";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: new URL(siteURL),
  title: studioName,
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/brand/mobile-icon.png",
  },
};

// Apply the saved palette before the document can be painted. With no saved
// choice, CSS follows the operating system even if JavaScript is unavailable.
const applySavedTheme = `(() => {
  let theme;
  try { theme = document.cookie.match(/(?:^|;\\s*)studio_theme=(dark|light)(?:;|$)/)?.[1]; } catch {}
  if (!theme) { try { theme = localStorage.getItem("theme"); } catch {} }
  if (theme === "dark" || theme === "light") document.documentElement.dataset.theme = theme;
  else theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#08080b" : "#f6f9fb";
})();`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <meta name="theme-color" content="#f6f9fb" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header" data-placement="header">
          <div className="studio-wrap nav-inner">
            <BrandLink />
            <MainNav homeService={serviceHref("/home")} businessService={serviceHref("/sm-biz")} />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer" data-placement="footer">
          <div className="studio-wrap footer-inner">
            <BrandLink />
            <nav aria-label="Footer navigation">
              <a href="/about/">About</a>
              <a href="/contact/">Contact</a>
              <a href="/terms/">Service terms</a>
              <a href="/privacy/">Privacy</a>
            </nav>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}

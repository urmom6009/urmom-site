import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/styles/global.css";
import Analytics from "@/components/Analytics";
import BrandLink from "@/components/BrandLink";
import MainNav from "@/components/MainNav";
import ThemeToggle from "@/components/ThemeToggle";
import { siteURL, studioName } from "@/lib/site";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#08080b" };

export const metadata: Metadata = {
  metadataBase: new URL(siteURL),
  title: studioName,
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/brand/mobile-icon.png",
  },
};

const applySavedTheme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="sitemap" type="application/xml" href="/sitemap.xml" />
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header" data-placement="header">
          <div className="studio-wrap nav-inner"><BrandLink compact /><MainNav /></div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer" data-placement="footer">
          <div className="studio-wrap footer-inner">
            <BrandLink />
            <nav aria-label="Footer navigation">
              <a href="/projects/">Engineering archive</a>
              <a href="/tech-support/">Phoenix tech support</a>
              <a href="/contact/">Contact</a>
            </nav>
            <ThemeToggle />
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}

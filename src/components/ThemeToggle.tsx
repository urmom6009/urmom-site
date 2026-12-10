"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function selectedTheme(): Theme {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function syncChrome(theme: Theme) {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#08080b" : "#f6f9fb");
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    function reflect() {
      const active = selectedTheme();
      setTheme(active);
      syncChrome(active);
    }
    function restore() {
      // Browsers can restore a previously visited page when crossing service hosts.
      try {
        const saved = document.cookie.match(/(?:^|;\s*)studio_theme=(dark|light)(?:;|$)/)?.[1];
        if (saved) document.documentElement.dataset.theme = saved;
      } catch { /* The in-page selection still works when storage is blocked. */ }
      reflect();
    }
    function storage(event: StorageEvent) {
      if (event.key !== "theme") return;
      if (event.newValue === "light" || event.newValue === "dark") document.documentElement.dataset.theme = event.newValue;
      else delete document.documentElement.dataset.theme;
      reflect();
    }
    restore();
    system.addEventListener("change", reflect);
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", restore);
    window.addEventListener("focus", restore);
    return () => {
      system.removeEventListener("change", reflect);
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("focus", restore);
    };
  }, []);

  function toggle() {
    const next = selectedTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    syncChrome(next);
    try { localStorage.setItem("theme", next); } catch { /* Storage is optional. */ }
    try {
      const domain = /(^|\.)urmom\.systems$/.test(location.hostname) ? "; Domain=urmom.systems" : "";
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `studio_theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax${domain}${secure}`;
    } catch { /* The current page keeps the selected theme. */ }
  }

  return (
    <button type="button" className="theme-toggle" aria-label="Dark theme" aria-pressed={theme === "dark"}
      title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={toggle} disabled={theme === null}>
      <span className="theme-icon" aria-hidden="true" />
    </button>
  );
}

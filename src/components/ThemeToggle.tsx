"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const saved = document.documentElement.dataset.theme;
      setDark(saved ? saved === "dark" : preference.matches);
    };
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch { /* Storage is optional. */ }
    setDark(!dark);
  }
  return (
    <button type="button" className="theme-toggle" hidden={dark === null} aria-pressed={dark ?? false} onClick={toggle}>
      <span className="theme-icon" aria-hidden="true" /> Dark theme
    </button>
  );
}

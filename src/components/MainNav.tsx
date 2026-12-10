"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

interface Props {
  homeService: string;
  businessService: string;
}

function listenForDismissal(element: HTMLElement) {
  function dismiss(event: Event) {
    const target = event.target;
    if (!(target instanceof Node)) return;
    element.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(detail => {
      if (!detail.contains(target)) detail.open = false;
    });
  }
  function escape(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    const open = element.querySelector<HTMLDetailsElement>("details[open]");
    if (!open) return;
    open.open = false;
    open.querySelector("summary")?.focus();
  }
  document.addEventListener("pointerdown", dismiss);
  document.addEventListener("focusin", dismiss);
  document.addEventListener("keydown", escape);
  return () => {
    document.removeEventListener("pointerdown", dismiss);
    document.removeEventListener("focusin", dismiss);
    document.removeEventListener("keydown", escape);
  };
}

export default function MainNav({ homeService, businessService }: Props) {
  const nav = useRef<HTMLElement>(null);
  const pathname = usePathname()?.replace(/\/$/, "");
  const groups = [
    { label: "Services", links: [
      { href: homeService, path: "/home", label: "Home tech support" },
      { href: businessService, path: "/sm-biz", label: "Small business" },
    ] },
    { label: "Studio", links: [
      { href: "/chord/", path: "/chord", label: "Chord" },
      { href: "/projects/", path: "/projects", label: "Engineering projects" },
    ] },
  ];

  useEffect(() => {
    if (nav.current) return listenForDismissal(nav.current);
  }, []);

  return (
    <nav ref={nav} aria-label="Main navigation" className="main-nav">
      <div className="nav-groups">
        {groups.map(group => (
          <details key={group.label} name="main-nav-group" className="nav-group">
            <summary>{group.label}<span className="nav-chevron" aria-hidden="true" /></summary>
            <ul>
              {group.links.map(({ href, path, label }) => (
                <li key={path}>
                  <a href={href} aria-current={pathname === path ? "page" : undefined}>{label}</a>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <div className="nav-actions">
        <ThemeToggle />
        <a href="/tech-support/#request" className="support-nav">Request support</a>
      </div>
    </nav>
  );
}

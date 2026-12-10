"use client";

import { usePathname } from "next/navigation";

const links = [
  { href: "/chord/", label: "Chord" },
  { href: "/about/", label: "Studio" },
  { href: "/contact/", label: "Contact" },
  { href: "/book/", label: "Get help" },
];

export default function MainNav() {
  const currentPath = usePathname()?.replace(/\/?$/, "/");
  return (
    <nav aria-label="Main navigation">
      {links.map(({ href, label }) => (
        <a key={href} href={href} className={href === "/book/" ? "contact-nav" : undefined}
           aria-current={currentPath === href ? "page" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}

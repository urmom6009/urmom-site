import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/admin/systems",
  "admin systems · colin vargas",
  "Private systems launchpad for authorized urmom.systems administration.",
  { noindex: true },
);

const adminLinks = [
  {
    name: "uptime kuma dashboard",
    href: "https://kuma.urmom.systems",
    detail: "Monitors, alerts, incidents, and public status page controls.",
  },
  {
    name: "netdata live metrics",
    href: "https://netdata.urmom.systems",
    detail: "Host telemetry for CPU, memory, disk, network, containers, and processes.",
  },
  {
    name: "cloudflare dashboard",
    href: "https://dash.cloudflare.com",
    detail: "DNS, access policies, tunnel routing, Pages deployments, and security rules.",
  },
  {
    name: "github repository",
    href: "https://github.com/urmom6009/urmom-site",
    detail: "Source code, branch history, deploy configuration, and future PR workflow.",
  },
];

export default function AdminSystems() {
  return (
    <div className="legacy-content">
      <section className="page-intro">
        <p className="eyebrow">admin / authorized systems</p>
        <h1>private infrastructure control room.</h1>
        <p className="intro-copy">
          This route is meant to sit behind Cloudflare Access. If it is visible without
          authentication, the access policy needs attention before adding more operational detail.
        </p>
      </section>
      <section className="admin-grid">
        {adminLinks.map((item) => (
          <a key={item.href} className="admin-link surface-panel" href={item.href}>
            <p className="eyebrow">private</p>
            <h2>{item.name}</h2>
            <p>{item.detail}</p>
            <span className="text-link">open →</span>
          </a>
        ))}
      </section>
    </div>
  );
}

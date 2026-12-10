import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Colin’s homelab",
  description: "Before Urmom Systems became a software studio, the domain was home to Colin’s personal infrastructure projects.",
};

export const metadata = pageMetadata("/projects/urmom-systems-infrastructure", page.title, page.description);

export default function Project() {
  return (
    <ArchivePage metadata={metadata} {...page} section="Founder’s archive / Infrastructure">
      <section className="content-band split-copy">
        <h2>From a domain to a service</h2>
        <p>The setup brought together Linux services, Docker containers and Cloudflare routing. The Astro site gave visitors an entry point. Uptime Kuma provided a separate place to view the services selected for public monitoring.</p>
      </section>
      <section className="content-band split-copy">
        <h2>Two views of an outage</h2>
        <div>
          <p>A visitor needs to know whether a service responds. The person troubleshooting it also needs logs and host metrics. Public status checks answer the first question while the diagnostic tools stay behind access controls.</p>
          <a className="action-link" href="/systems">Monitoring and public status <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </ArchivePage>
  );
}

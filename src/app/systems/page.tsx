import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Systems and status",
  description: "The public status board is the place to check monitored services on urmom.systems.",
};

export const metadata = pageMetadata("/systems", page.title, page.description);

export default function Systems() {
  return (
    <ArchivePage metadata={metadata} {...page} section="Founder’s archive / Monitoring">
      <section className="content-band split-copy">
        <h2>Service availability</h2>
        <div>
          <p>Uptime Kuma records checks for the services on the board. Open it for the latest results.</p>
          <a className="action-link" href="https://status.urmom.systems">Open the public status board</a>
        </div>
      </section>
      <section className="content-band split-copy">
        <h2>How the monitoring fits together</h2>
        <div>
          <p>The infrastructure project explains how Colin used Linux, Docker and Cloudflare to connect services, and why their public checks have a separate home.</p>
          <a className="action-link" href="/projects/urmom-systems-infrastructure">Read the homelab project <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </ArchivePage>
  );
}

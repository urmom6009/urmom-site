import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Minecraft server operations",
  description: "Running a shared Minecraft world turns a software update into a practical question. Will everyone’s work still be there when they reconnect?",
};

export const metadata = pageMetadata("/projects/minecraft-server-operations", page.title, page.description);

export default function Project() {
  return (
    <ArchivePage metadata={metadata} {...page} section="Founder’s archive / Service operations">
      <section className="content-band split-copy">
        <h2>The world is the data</h2>
        <p>The server program can be replaced. The saved world contains the terrain and builds that players want to keep. That distinction shapes the project’s approach to backups, updates and recovery.</p>
      </section>
      <section className="content-band split-copy">
        <h2>Checking a restart</h2>
        <div>
          <p>A running process is only the first check. A useful restart check goes one step further. Can an authorized player reconnect and see the expected world? That question ties service monitoring to what the players experience.</p>
          <a className="action-link" href="/projects">Engineering archive <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </ArchivePage>
  );
}

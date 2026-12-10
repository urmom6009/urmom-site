import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Engineering notes",
  description: "Two observations from Colin’s work on simulation and service operations.",
};

export const metadata = pageMetadata("/writing", page.title, page.description);

export default function Writing() {
  return (
    <ArchivePage metadata={metadata} {...page} section="Founder’s archive / Writing">
      <section className="content-band split-copy">
        <h2>A conserved total can hide a changing shape</h2>
        <div>
          <p>In the scalar transport experiment, a pulse went around a periodic grid ten times. Its total mass barely changed, yet its peak flattened out. Checking the field against the expected shape exposed error that the mass check could never show.</p>
          <a className="action-link" href="/projects/adaptive-cfd-solver">The solver experiment <span aria-hidden="true">→</span></a>
        </div>
      </section>
      <section className="content-band split-copy">
        <h2>Check what the player sees</h2>
        <div>
          <p>A Minecraft server can accept connections after a restart and still load the wrong world. Reconnecting and finding a familiar build tests a part of recovery that a network check misses.</p>
          <a className="action-link" href="/projects/minecraft-server-operations">Minecraft server operations <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </ArchivePage>
  );
}

import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Engineering archive",
  description: "Research and personal infrastructure projects by Colin Vargas, founder of Urmom Systems.",
};

export const metadata = pageMetadata("/projects", page.title, page.description);

const projects = [
  {
    title: "A finite-volume flow solver",
    detail: "Following a pulse across a grid to check mass conservation and measure numerical diffusion.",
    href: "/projects/adaptive-cfd-solver",
  },
  {
    title: "The urmom.systems homelab",
    detail: "Connecting a public website and status board to the services Colin runs on Linux.",
    href: "/projects/urmom-systems-infrastructure",
  },
  {
    title: "Minecraft server operations",
    detail: "Keeping a shared world intact through software updates, restarts and changes to player access.",
    href: "/projects/minecraft-server-operations",
  },
];

export default function Projects() {
  return (
    <ArchivePage metadata={metadata} {...page}>
      <section className="content-band archive-list" aria-label="Engineering projects">
        {projects.map((project) => (
          <article key={project.href}>
            <h2><a className="plain-link" href={project.href}>{project.title}</a></h2>
            <p>{project.detail}</p>
          </article>
        ))}
      </section>
      <section className="content-band split-copy">
        <h2>Project notes</h2>
        <div>
          <p>Short explanations of decisions from the solver and the homelab.</p>
          <a className="action-link" href="/writing">Read the notes <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </ArchivePage>
  );
}

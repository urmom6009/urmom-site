import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Aerospace flow research",
  description: "Colin’s research asks how to check a flow calculation before using it to study a more complicated aerospace problem.",
};

export const metadata = pageMetadata("/research", page.title, page.description);

export default function Research() {
  return (
    <ArchivePage metadata={metadata} {...page} section="Founder’s archive / Research">
      <section className="content-band split-copy">
        <h2>Start with transport</h2>
        <div>
          <p>A pulse carried by a uniform flow has a known solution. That makes scalar advection a good first experiment. It reveals how a numerical scheme handles the domain boundaries and how much it spreads a sharp feature.</p>
          <a className="action-link" href="/projects/adaptive-cfd-solver">Read the solver results <span aria-hidden="true">→</span></a>
        </div>
      </section>
      <section className="content-band split-copy">
        <h2>Where refinement fits</h2>
        <p>Adaptive mesh refinement concentrates cells where a flow feature needs more detail. Extending the single-level solver in that direction raises a new verification question. Does the calculation still conserve mass when a feature crosses between coarse and fine grids?</p>
      </section>
    </ArchivePage>
  );
}

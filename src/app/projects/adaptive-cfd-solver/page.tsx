import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "A finite-volume flow solver",
  description: "A C++ and AMReX experiment in moving a scalar field across a grid while conserving its total mass.",
};

export const metadata = pageMetadata("/projects/adaptive-cfd-solver", page.title, page.description);

export default function Project() {
  return (
    <ArchivePage metadata={metadata} {...page} section="Founder’s archive / Numerical methods">
      <section className="content-band split-copy">
        <h2>A pulse in a periodic box</h2>
        <div>
          <p>The test starts with a bell-shaped pulse. A constant velocity carries it across a two-dimensional grid. When it leaves one edge, it reappears on the opposite side. That gives the solver an exact reference position at any time.</p>
          <p>Each pair of neighboring cells shares a flux. The amount that leaves one cell enters the next, so the total should stay constant even as the pulse moves.</p>
        </div>
      </section>
      <section className="content-band split-copy">
        <h2>What the test showed</h2>
        <div>
          <p>In a single-level serial run, the integrated mass stayed constant to floating-point precision across ten trips through the domain. The peak still spread out. A separate three-grid study showed the error falling at roughly first order, as expected for this upwind scheme.</p>
          <a className="action-link" href="/research">Research direction <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </ArchivePage>
  );
}

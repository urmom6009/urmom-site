import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import "./about.css";

export const metadata = pageMetadata(
  "/about",
  "About the studio · Urmom Systems",
  "Meet Colin Vargas, founder of Urmom Systems in Phoenix. Learn how the studio approaches software for small teams and its first product concept, Chord.",
);

export default function AboutPage() {
  return (
    <div className="studio-wrap about-page">
      <PageSchema metadata={metadata} />
      <section className="inner-head founder-intro" aria-labelledby="about-title">
        <div>
          <h1 id="about-title">About Urmom Systems</h1>
          <p className="lead">I’m Colin Vargas. I started Urmom Systems in Phoenix to build software for small teams who need the same details to reach the right people.</p>
          <a className="plain-link founder-contact" id="contact" data-placement="contact" href="mailto:me@colinvargas.com">Email Colin</a>
        </div>
        <img className="founder-photo" src="/images/colin-vargas.webp" width="720" height="720" alt="Colin Vargas at his graduation" />
      </section>

      <section className="content-band split-copy" aria-labelledby="focus-title">
        <div>
          <h2 id="focus-title">How I approach the work</h2>
        </div>
        <div className="about-body">
          <p>I ask people to walk me through a recent job. Where did they find the details? What did someone have to confirm twice? Those answers guide what I build.</p>
          <p>Chord, the studio’s first concept, is a live-music booking tool in planning. I’m using a fictional booking to ask Metro Phoenix bookers how they confirm an act.</p>
          <a className="plain-link" href="/chord/#walkthrough">See the Chord walkthrough <span aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="content-band split-copy" id="resume" aria-labelledby="background-title">
        <div>
          <h2 id="background-title">Engineering background</h2>
        </div>
        <div className="about-body">
          <p>My portfolio covers my work in aerospace engineering, computational fluid dynamics, and Linux infrastructure.</p>
          <div className="about-links">
            <a className="plain-link" href="https://colinvargas.com">Personal portfolio</a>
            <a className="plain-link" href="/resume.pdf" download>Download résumé (PDF) <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>
    </div>
  );
}

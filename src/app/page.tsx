import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import ChordWalkthrough from "@/components/ChordWalkthrough";
import styles from "./Home.module.css";

export const metadata = pageMetadata(
  "/",
  "Urmom Systems — Independent software studio in Phoenix",
  "Meet Urmom Systems, a Phoenix software studio for small teams. See Chord’s fictional live-music booking walkthrough, share feedback, or request technical help.",
);

export default function HomePage() {
  return (
    <>
      <PageSchema metadata={metadata} />
      <section id="home" className={styles.homeHero} data-placement="hero" aria-labelledby="home-title">
        <div className={`studio-wrap ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <p className="kicker">Independent software studio <span aria-hidden="true">/</span> Phoenix, AZ</p>
            <h1 id="home-title">one open slot.<br />one confirmed act.</h1>
            <p className={styles.heroLead}>Urmom Systems builds software for small teams. Our first concept, Chord, explores how Metro Phoenix bookers and artists agree on the details of a show.</p>
            <a className="action-link" href="#walkthrough">See the walkthrough <span aria-hidden="true">↓</span></a>
          </div>
          <img className={styles.campaignArt} src="/images/chord-console.webp" width="1536" height="1024" fetchPriority="high" alt="Faders on a live sound mixing console" />
        </div>
      </section>

      <ChordWalkthrough />

      <section id="products" className={styles.directory} data-placement="offerings" aria-labelledby="directory-title">
        <div className={`studio-wrap ${styles.directoryGrid}`}>
          <h2 id="directory-title">Around the studio.</h2>
          <article id="technical-help" data-placement="service">
            <h3>Technical help</h3>
            <p>Get hands-on help with a personal device, a team’s workstations and accounts, or a larger infrastructure project.</p>
            <a className="plain-link" href="/book">Request a session <span aria-hidden="true">→</span></a>
          </article>
          <article>
            <h3>Systems & status</h3>
            <p>Check service availability and see how Linux, Docker, and Cloudflare connect the studio’s infrastructure.</p>
            <a className="plain-link" href="/systems">View systems <span aria-hidden="true">→</span></a>
          </article>
          <article id="studio" data-placement="studio">
            <h3>About the studio</h3>
            <p>Meet Colin Vargas, the engineer behind Urmom Systems, and learn how his work in software and infrastructure shapes the studio.</p>
            <a className="plain-link" href="/about">Meet Colin <span aria-hidden="true">→</span></a>
          </article>
        </div>
      </section>
    </>
  );
}

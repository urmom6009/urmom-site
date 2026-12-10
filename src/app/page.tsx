import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import { serviceHref } from "@/lib/support-links";
import styles from "./Home.module.css";

export const metadata = pageMetadata(
  "/",
  "Phoenix tech support for homes and small businesses · Urmom Systems",
  "Get remote or on-site tech help from Colin Vargas in Metro Phoenix. Explore support for home devices and small businesses, plus projects from Urmom Systems.",
);

export default function HomePage() {
  return (
    <>
      <PageSchema metadata={metadata} />
      <section id="home" className={styles.hero} data-placement="hero" aria-labelledby="home-title">
        <div className={`studio-wrap ${styles.heroGrid}`}>
          <div>
            <p className="kicker">Metro Phoenix · Remote &amp; on-site</p>
            <h1 id="home-title">Tech support for home and small business.</h1>
          </div>
          <div className={styles.heroIntro}>
            <p>I’m Colin. If your Wi-Fi keeps dropping, your new computer needs setting up, or your team needs help with shared tools, tell me what’s going on.</p>
            <a className="plain-link" href="#services">Browse services <span aria-hidden="true">↓</span></a>
          </div>
        </div>
      </section>

      <section id="services" className={`studio-wrap ${styles.services}`} data-placement="offerings" aria-labelledby="services-title">
        <h2 id="services-title">How I can help</h2>
        <div className={styles.serviceList}>
          <a className={styles.serviceLink} href={serviceHref("/home")}>
            <div><h3>Home tech support</h3><p>Personal devices, printers, home Wi-Fi, email, and everyday tech questions.</p></div>
            <span aria-hidden="true">→</span>
          </a>
          <a className={styles.serviceLink} href={serviceHref("/sm-biz")}>
            <div><h3>Small business support</h3><p>Workstations, shared files, accounts, and the tools your team relies on.</p></div>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>

      <section className={styles.directory} data-placement="studio" aria-labelledby="directory-title">
        <div className={`studio-wrap ${styles.directoryInner}`}>
          <h2 id="directory-title">Around the studio</h2>
          <ul>
            <li id="walkthrough"><a className="plain-link" href="/chord/">Chord <span aria-hidden="true">→</span></a><p>What I’m building for artists and venues.</p></li>
            <li><a className="plain-link" href="/projects/">Projects <span aria-hidden="true">→</span></a><p>Engineering work and notes from my homelab.</p></li>
            <li><a className="plain-link" href="/about/">Meet Colin <span aria-hidden="true">→</span></a><p>The person behind Urmom Systems.</p></li>
            <li><a className="plain-link" href="/contact/#inquiry">Send me a note <span aria-hidden="true">→</span></a><p>Get in touch about something else.</p></li>
          </ul>
        </div>
      </section>
    </>
  );
}

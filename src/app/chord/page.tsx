import PageSchema from "@/components/PageSchema";
import Script from "next/script";
import { pageMetadata } from "@/lib/site";
import styles from "./Chord.module.css";

export const metadata = pageMetadata(
  "/chord",
  "Chord — A live-music booking concept · Urmom Systems",
  "Follow a fictional Metro Phoenix booking from an open slot to an accepted offer. Share what you would change about Chord, a product concept by Urmom Systems.",
  {
    image: "/brand/chord-campaign.png",
    imageAlt: "Urmom Systems’ Chord campaign for Metro Phoenix bookers. One open slot. One confirmed act. A fictional booking walkthrough.",
    width: 1440,
    height: 1800,
  },
);

export default function ChordPage() {
  return (
    <>
      <PageSchema metadata={metadata} />
      <section className={styles.chordHero} data-placement="hero" aria-labelledby="chord-title">
        <div className={`studio-wrap ${styles.chordIntro}`}>
          <div>
            <p className="kicker">Live music booking <span aria-hidden="true">/</span> Metro Phoenix</p>
            <h1 id="chord-title">Chord</h1>
            <p className={styles.productLead}>A booking tool in planning at Urmom Systems for independent venues and the artists who play them.</p>
            <a className="action-link" id="walkthrough" href="/#walkthrough">See the walkthrough <span aria-hidden="true">→</span></a>
          </div>
          <div className={styles.workflowCopy}>
            <h2 id="workflow-title">When a slot opens up.</h2>
            <p>A booker needs an act. An artist wants the date, set time, and pay before saying yes. Those details can end up spread across a listing, direct messages, and an email thread.</p>
            <p>We’re exploring a shared record that could follow the booking from the first post to the accepted offer.</p>
          </div>
        </div>
      </section>
      <Script id="chord-walkthrough-destination" strategy="afterInteractive">{`
        (() => {
          const current = new URL(location.href);
          const destination = new URL("/", current);
          for (const tag of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
            if (current.searchParams.has(tag)) destination.searchParams.set(tag, current.searchParams.get(tag));
          }
          destination.hash = "walkthrough";
          document.getElementById("walkthrough").href = destination.href;
          if (current.hash === "#walkthrough" || current.hash === "#feedback") {
            destination.hash = current.hash;
            location.replace(destination.href);
          }
        })();
      `}</Script>
    </>
  );
}

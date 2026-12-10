import InquiryForm from "@/components/InquiryForm";
import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import styles from "./Chord.module.css";

export const metadata = pageMetadata(
  "/chord",
  "Chord for independent artists and venues · Urmom Systems",
  "Colin is exploring how to make booking local shows easier for artists and venues. Share your workflow, or request an update when beta access becomes available.",
);

export default function ChordPage() {
  return (
    <>
      <PageSchema metadata={metadata} />
      <section id="walkthrough" className={styles.overview} data-placement="hero" aria-labelledby="chord-title">
        <div className="studio-wrap">
          <p className="kicker">A project by Urmom Systems</p>
          <h1 id="chord-title">Chord</h1>
          <p>I’m building a tool for independent artists and the people who book them. I want to help both sides spend less time chasing down the details of a show and more time putting it on.</p>
          <p>I’m starting in Metro Phoenix. If you play shows, book a room, or promote local music, I’d like to hear how you do it today.</p>
          <nav className={styles.actions} aria-label="Get involved with Chord">
            <a className="plain-link" href="#feedback">Share your workflow <span aria-hidden="true">↓</span></a>
            <a className="plain-link" href="#beta">Request beta access <span aria-hidden="true">↓</span></a>
          </nav>
        </div>
      </section>
      <div className="studio-wrap">
        <section id="feedback" className={styles.formRow} data-placement="contact" aria-labelledby="feedback-title">
          <div><h2 id="feedback-title">Share your workflow</h2>
            <p>Think about the last show you played or booked. Where did the conversation start? Which details did you have to chase down? I’d love to hear what you’d change.</p>
          </div>
          <InquiryForm kind="chord" />
        </section>
        <section id="beta" className={styles.formRow} data-placement="request" aria-labelledby="beta-title">
          <div><h2 id="beta-title">Request beta access</h2>
            <p>Interested in trying Chord? Leave your details so I can get in touch when I have a beta to share.</p>
          </div>
          <InquiryForm kind="beta" />
        </section>
      </div>
    </>
  );
}

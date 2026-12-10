import PageSchema from "@/components/PageSchema";
import InquiryForm from "@/components/InquiryForm";
import { pageMetadata } from "@/lib/site";
import "./contact.css";

export const metadata = pageMetadata(
  "/contact", "Contact Colin Vargas · Urmom Systems",
  "Send Colin Vargas a note about a studio project, a team workflow, or Urmom Systems.",
);

export default function ContactPage() {
  return (
    <div className="studio-wrap contact-page">
      <PageSchema metadata={metadata} />
      <section className="contact-intro" id="inquiry" data-placement="contact" aria-labelledby="contact-title">
        <div>
          <h1 id="contact-title">Send me a note</h1>
          <p className="lead">I’m Colin. Tell me about your project, a workflow your team wrestles with, or a question about the studio.</p>
          <div className="contact-links">
            <a className="plain-link" href="/tech-support/#request">Request Phoenix tech support</a>
            <a className="plain-link" href="/chord/#feedback">Share Chord booking feedback</a>
          </div>
        </div>
        <InquiryForm kind="general" />
      </section>
    </div>
  );
}

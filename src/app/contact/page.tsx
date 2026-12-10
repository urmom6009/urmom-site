import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import "./contact.css";

export const metadata = pageMetadata(
  "/contact",
  "Contact Colin Vargas · Urmom Systems",
  "Email Urmom Systems founder Colin Vargas about the studio or share feedback on Chord’s fictional Metro Phoenix booking walkthrough.",
);

export default function ContactPage() {
  return (
    <div className="studio-wrap contact-page">
      <PageSchema metadata={metadata} />
      <section className="contact-intro" id="contact-intro" data-placement="hero" aria-labelledby="contact-title">
        <div>
          <h1 id="contact-title">Contact Colin Vargas</h1>
          <p className="lead">For general studio inquiries, email me directly.</p>
          <a className="email-address plain-link" data-interest="general" href="mailto:me@colinvargas.com">me@colinvargas.com</a>
        </div>
        <aside className="feedback-card" aria-labelledby="feedback-heading">
          <h2 id="feedback-heading">Chord booking feedback</h2>
          <p>If you book or play shows in Metro Phoenix, what part of the fictional booking walkthrough would you change?</p>
          <a className="action-link" data-interest="chord" href="mailto:me@colinvargas.com?subject=Chord%20%E2%80%94%20booking%20feedback">Share booking feedback</a>
        </aside>
      </section>

      <section className="contact-options" id="contact-options" data-placement="contact" aria-labelledby="conversation-title">
        <h2 id="conversation-title">Project inquiries</h2>
        <ul>
          <li>
            <a className="plain-link" data-interest="workflow" href="mailto:me@colinvargas.com?subject=A%20workflow%20at%20my%20team">Discuss a team workflow</a>
          </li>
          <li>
            <a className="plain-link" href="/book">Request technical help <span aria-hidden="true">→</span></a>
          </li>
        </ul>
      </section>
    </div>
  );
}

import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/terms", "Terms and conditions · Urmom Systems",
  "Plain-language terms for using the Urmom Systems website, requesting technical help, and giving feedback on Chord.",
);

const sections = [
  {
    title: "Using the site",
    text: "You’re welcome to explore the studio’s work, ask a question, or share feedback. Use the site lawfully and respect other people’s privacy and access. Please keep spam, harmful files, and attempts to disrupt the service out of your submissions.",
  },
  {
    title: "Requesting technical help",
    text: "Tell us how to reach you and what you need. A submission confirmation means we accepted your inquiry for follow-up. Before paid work begins, we’ll agree with you on the scope, any fees, and timing. An appointment is confirmed when you and the studio agree to it.",
  },
  {
    title: "Chord feedback and beta interest",
    text: "Chord is a product concept. The studio is gathering input from people who book and play shows. You can describe a problem, suggest a change, or tell us you’re interested in a beta. We may use your feedback to shape the product and follow up about what you shared. Any invitation, features, or participation terms will be communicated separately.",
  },
  {
    title: "What you share",
    text: "Send information you have permission to share. A summary of the problem is usually enough. Keep passwords, sign-in codes, payment details, and other people’s private information out of the form. If a service requires access to a device or account, we’ll arrange that separately with someone authorized to grant it.",
  },
];

export default function TermsPage() {
  return (
    <article className="studio-wrap inner-head" style={{ maxWidth: "44rem" }}>
      <PageSchema metadata={metadata} />
      <h1>Terms and conditions</h1>
      <p className="lead">These terms cover your use of the Urmom Systems website and the inquiries you send to the studio.</p>
      {sections.map(({ title, text }) => (
        <section key={title} style={{ marginTop: "2rem" }}>
          <h2 style={{ fontSize: "1.4rem", marginBottom: ".5rem" }}>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section style={{ marginTop: "2rem" }}>
        <h2 style={{ fontSize: "1.4rem", marginBottom: ".5rem" }}>Questions</h2>
        <p>You can <a className="plain-link" style={{ display: "inline" }} href="/contact/">contact the studio</a> about these terms. Our <a className="plain-link" style={{ display: "inline" }} href="/privacy/">privacy policy</a> explains what happens to your information.</p>
      </section>
    </article>
  );
}

import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/privacy", "Privacy policy · Urmom Systems",
  "How Urmom Systems handles inquiries, Chord beta interest, browser preferences, and first-party website analytics.",
);

const sections = [
  {
    title: "When you contact us",
    text: "We use your reply email and message to respond to your inquiry. Depending on the form, you may also share a role, venue, or details about the support you need. If you express interest in a Chord beta, we can use those details to follow up about the beta. Please leave passwords, payment details, and confidential client or artist information out of your message.",
  },
  {
    title: "Who handles the information",
    text: "Urmom Systems uses Cloudflare to serve and protect the site and process form submissions. The studio’s email providers handle delivery and storage of correspondence. Cloudflare processes ordinary connection information, including IP addresses, as part of serving requests and limiting repeated form submissions. If you reply to a message from the studio, your own email provider also processes that reply.",
  },
  {
    title: "How we measure the site",
    text: "We use first-party analytics to count activity such as page views, service link clicks, form starts, and accepted contact, support, feedback, or beta-interest submissions. Counts can include the landing page, link placement, campaign category, or a selected service category. Names, reply addresses, message text, and full referral URLs stay out of these analytics events. We use the totals to understand which pages lead to inquiries and where people stop.",
  },
  {
    title: "Browser storage and your choices",
    text: "A tab can remember its landing and campaign categories as you move through the site. We reuse that context for up to 30 minutes after the last measured activity. Our analytics honors Global Privacy Control and Do Not Track. When you choose a theme, a first-party studio_theme cookie remembers it across studio subdomains. The theme cookie lasts up to a year. The site can also read a previously saved theme from local storage. A short-lived form confirmation cookie can show a success message after you submit without JavaScript. You can clear this data in your browser settings.",
  },
  {
    title: "Keeping and managing your information",
    text: "We keep correspondence as needed to respond, follow up, and maintain relevant service records. You can ask us to correct or delete information you sent, or to stop contacting you about a beta. Some records may need to be retained for an active service request or a legal obligation.",
  },
];

export default function PrivacyPage() {
  return (
    <article className="studio-wrap inner-head" style={{ maxWidth: "44rem" }}>
      <PageSchema metadata={metadata} />
      <h1>Privacy policy</h1>
      <p className="lead">Here’s how Urmom Systems handles the information you share and the activity we measure on this site.</p>
      {sections.map(({ title, text }) => (
        <section key={title} style={{ marginTop: "2rem" }}>
          <h2 style={{ fontSize: "1.4rem", marginBottom: ".5rem" }}>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section style={{ marginTop: "2rem" }}>
        <h2 style={{ fontSize: "1.4rem", marginBottom: ".5rem" }}>Privacy requests</h2>
        <p>Use the <a className="plain-link" style={{ display: "inline" }} href="/contact/">contact form</a> and describe your request. Include the email address you used so we can find the correspondence. We may ask you to confirm control of that address before sharing or deleting personal information.</p>
      </section>
    </article>
  );
}

import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import SupportForm from "./support-form";
import "./support.css";

export const metadata = pageMetadata(
  "/tech-support", "Phoenix tech support · Urmom Systems",
  "Remote and on-site tech support in Metro Phoenix for older adults, households, and small businesses. Ask Colin for help with devices, printers, Wi-Fi, or email.",
  { image: "/brand/support-card.png", imageAlt: "Urmom Systems offers remote and on-site tech support in Metro Phoenix.", width: 1200, height: 630 },
);

const email = "me@colinvargas.com";
const services = [
  { id: "home", title: "Tech help at home", description: "Step-by-step help for older adults and anyone getting comfortable with everyday tech.", examples: ["Set up a phone, tablet, or computer.", "Troubleshoot a printer or home Wi-Fi.", "Get help with email, apps, and account settings."] },
  { id: "small-business", title: "Small business support", description: "Help for owners and teams setting up shared tools or getting back to work.", examples: ["Connect work devices, printers, and Wi-Fi.", "Set up team email and shared files.", "Solve recurring device or software problems."] },
];

export default function TechSupportPage() {
  return (
    <div className="tech-page">
      <PageSchema metadata={metadata} />
      <section className="tech-intro" data-placement="hero" aria-labelledby="support-title"><div className="studio-wrap">
        <p className="kicker">Tech support · Metro Phoenix</p>
        <h1 id="support-title">Tech help for home and work.</h1>
        <p>I’m Colin from Urmom Systems. I help people and small businesses set up and troubleshoot everyday tech, remotely or on-site in Metro Phoenix.</p>
        <a className="action-link" href="#request">Request tech support <span aria-hidden="true">↓</span></a>
      </div></section>
      <div className="studio-wrap tech-options">
        {services.map(service => <section key={service.id} id={service.id} aria-labelledby={`${service.id}-title`}>
          <h2 id={`${service.id}-title`}>{service.title}</h2><p>{service.description}</p>
          <ul>{service.examples.map(example => <li key={example}>{example}</li>)}</ul>
        </section>)}
      </div>
      <section id="request" className="studio-wrap tech-request" data-placement="request" aria-labelledby="request-title">
        <div><h2 id="request-title">Request tech support</h2><p>Describe what’s happening. I’ll reply by email to work out the next step.</p>
          <p>Prefer email? <a className="plain-link" data-interest="technical_help" href={`mailto:${email}?subject=Urmom%20Systems%20tech%20support`}>{email}</a></p>
        </div>
        <SupportForm />
      </section>
    </div>
  );
}

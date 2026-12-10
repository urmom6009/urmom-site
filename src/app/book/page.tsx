import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import "./book.css";

const services = [
  { title: "Personal devices", text: "Setup, backups, home networks, and troubleshooting." },
  { title: "Teams & businesses", text: "Workstations, shared tools, account access, and onboarding." },
  { title: "Enterprise solutions", text: "Infrastructure planning, deployment, monitoring, and integration." },
];

export const metadata = pageMetadata(
  "/book",
  "Request technical help · Urmom Systems",
  "Request technical setup and support from Colin Vargas for a personal device, a team, or enterprise infrastructure.",
  {
    image: "/brand/support-card.png",
    imageAlt: "Urmom Systems offers tech help for home and work in Metro Phoenix, remote and on-site by appointment.",
    width: 1200,
    height: 630,
  },
);

export default function BookPage() {
  return (
    <div className="book-page">
      <PageSchema metadata={metadata} />
      <section className="book-hero" id="book-intro" data-placement="hero" aria-labelledby="book-title">
        <div className="studio-wrap book-grid">
          <div>
            <h1 id="book-title">Technical setup<br />and support</h1>
            <p className="book-lead">Remote and on-site technical help by appointment. For everyday device or network issues, see <a className="phoenix-link" href="/tech-support/">Phoenix tech support</a>.</p>
            <a className="action-link" href="/tech-support/#request">Start a request <span aria-hidden="true">↓</span></a>
          </div>
          <div className="service-list" id="services" data-placement="service" aria-label="Support services">
            {services.map((service) => (
              <div key={service.title}>
                <h2>{service.title}</h2>
                <p>{service.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="request-section studio-wrap" id="request" data-placement="request" aria-labelledby="request-title">
        <div className="request-intro">
          <h2 id="request-title">Request a session</h2>
          <p>Tell me what you need help with and when you’re available. I’ll reply to work out the next step.</p>
        </div>
        <div>
          <a className="action-link" href="/tech-support/#request">Send a support request <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </div>
  );
}

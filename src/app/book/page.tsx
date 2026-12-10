import PageSchema from "@/components/PageSchema";
import { pageMetadata } from "@/lib/site";
import BookingForm from "./booking-form";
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
            <a className="action-link" href="#request">Start a request <span aria-hidden="true">↓</span></a>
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
          <p>Prepare a draft below, then send it from your email app. I’ll reply to confirm a time.</p>
          <a className="plain-link" data-interest="technical_help" href="mailto:me@colinvargas.com?subject=Technical%20help%20request">Email Colin directly</a>
        </div>
        <BookingForm>
          <fieldset>
            <legend>About the work</legend>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="scope">Who is this for?</label>
                <select id="scope" name="scope" required>
                  <option value="">Choose one</option>
                  <option>Personal device or home</option>
                  <option>Team or small business</option>
                  <option>Enterprise organization</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="service">What do you need?</label>
                <select id="service" name="service" required>
                  <option value="">Choose one</option>
                  <option>Device setup or troubleshooting</option>
                  <option>Network or account setup</option>
                  <option>Team systems and workflows</option>
                  <option>Infrastructure or enterprise planning</option>
                  <option>Something else</option>
                </select>
              </div>
              <div className="field full">
                <label htmlFor="details">Describe the setup or problem</label>
                <textarea id="details" name="details" rows={4} required aria-describedby="details-note" placeholder="Which devices or systems are involved? What are you trying to do?" />
                <p className="form-note" id="details-note">Please leave out passwords and account codes.</p>
              </div>
            </div>
          </fieldset>
          <fieldset>
            <legend>Your details</legend>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="name">Your name</label>
                <input id="name" name="name" autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="field">
                <label htmlFor="location">Location or time zone <span>(optional)</span></label>
                <input id="location" name="location" autoComplete="address-level2" placeholder="e.g. Phoenix, AZ" />
              </div>
              <div className="field">
                <label htmlFor="date">Preferred date <span>(optional)</span></label>
                <input id="date" name="date" type="date" />
              </div>
            </div>
          </fieldset>
          <button className="action-link" type="submit">Prepare booking email</button>
        </BookingForm>
      </section>
    </div>
  );
}

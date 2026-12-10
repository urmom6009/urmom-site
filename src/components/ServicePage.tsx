import PageSchema, { type SchemaMetadata } from "./PageSchema";
import { supportRequestHref } from "@/lib/support-links";
import styles from "./ServicePage.module.css";

interface ServicePageProps {
  metadata: SchemaMetadata;
  title: string;
  description: string;
  topics: { title: string; description: string }[];
  requestDetail: string;
}

export default function ServicePage({ metadata, title, description, topics, requestDetail }: ServicePageProps) {
  return (
    <>
      <PageSchema metadata={metadata} />
      <section className={styles.intro} data-placement="hero" aria-labelledby="service-title">
        <div className="studio-wrap">
          <p className="kicker">Metro Phoenix · Remote &amp; on-site</p>
          <h1 id="service-title">{title}</h1>
          <p className={styles.lead}>{description}</p>
          <a className="action-link" href={supportRequestHref()}>Request support <span aria-hidden="true">→</span></a>
        </div>
      </section>
      <section className={`studio-wrap ${styles.services}`} data-placement="service" aria-labelledby="topics-title">
        <h2 id="topics-title">What I can help with</h2>
        <div className={styles.topics}>{topics.map((topic) => (
          <article key={topic.title}><h3>{topic.title}</h3><p>{topic.description}</p></article>
        ))}</div>
      </section>
      <section className={styles.contact} data-placement="request" aria-labelledby="request-title">
        <div className={`studio-wrap ${styles.contactInner}`}>
          <div><h2 id="request-title">Tell me what’s going on</h2><p>{requestDetail}</p></div>
          <a className="plain-link" href={supportRequestHref()}>Start a support request <span aria-hidden="true">→</span></a>
        </div>
      </section>
    </>
  );
}

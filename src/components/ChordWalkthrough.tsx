import styles from "./ChordWalkthrough.module.css";

const steps = [
  { actor: "Venue", action: "Post the slot", detail: "Mesa Room posts a Friday opening with the set time, length, and pay.", field: "Open slot", value: "8:00 pm · 45 min · $150" },
  { actor: "Artist", action: "Send the music", detail: "Static Bloom shares a live recording and lets the booker know the band is free.", field: "Application", value: "Static Bloom · Live set" },
  { actor: "Venue", action: "Make a private offer", detail: "The booker sends the band the terms and a Thursday reply deadline.", field: "Reply by", value: "Thursday · 6:00 pm" },
  { actor: "Artist", action: "Accept the booking", detail: "The band accepts. The booker and artist can refer back to the same agreed details.", field: "Booking", value: "Friday · Static Bloom" },
];
const feedbackEmail = "mailto:me@colinvargas.com?subject=Chord%20%E2%80%94%20booking%20feedback";

export default function ChordWalkthrough() {
  return (
    <section id="walkthrough" className={styles.walkthrough} data-placement="walkthrough" aria-labelledby="walkthrough-title">
      <div className="studio-wrap">
        <div className={styles.walkthroughIntro}>
          <div>
            <p className="kicker">Fictional booking walkthrough</p>
            <h2 id="walkthrough-title">How a slot gets filled.</h2>
          </div>
          <p>Follow a Friday show at Mesa Room, from the first listing to the artist’s reply.</p>
        </div>
        <ol className={styles.steps}>
          {steps.map(({ actor, action, detail, field, value }, index) => (
            <li key={action} data-walkthrough={index === 0 ? "" : undefined}>
              <div className={styles.stepMeta}><span aria-hidden="true">0{index + 1}</span> {actor}</div>
              <h3>{action}</h3>
              <p>{detail}</p>
              <dl>
                <dt>{field}</dt>
                <dd>{value}</dd>
              </dl>
            </li>
          ))}
        </ol>
        <div className={styles.feedback} id="feedback">
          <div>
            <h3>Where does your booking process get stuck?</h3>
            <p>If you book or play shows in Metro Phoenix, tell Colin what happened the last time a slot opened.</p>
          </div>
          <a className="action-link" href={feedbackEmail} data-interest="chord">Share booking feedback</a>
        </div>
      </div>
    </section>
  );
}

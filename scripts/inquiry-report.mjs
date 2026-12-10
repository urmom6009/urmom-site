const { CLOUDFLARE_ACCOUNT_ID: accountId, CLOUDFLARE_API_TOKEN: token } = process.env;

const weeklyEvents = `
  FROM studio_interactions
  WHERE index1 = 'urmom.systems'
    AND timestamp >= NOW() - INTERVAL '7' DAY
`;

const feedbackReview = "Review the feedback log for qualified replies (keep unknown sources), calls booked, and calls completed. Record the next outreach or product adjustment alongside those outcomes.";

async function query(sql) {
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/analytics_engine/sql`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "text/plain" },
    body: sql,
  });
  if (!response.ok) {
    throw new Error(`Analytics Engine returned HTTP ${response.status}. ${(await response.text()).slice(0, 500)}`);
  }
  const { data } = await response.json();
  if (!Array.isArray(data)) throw new Error("Analytics Engine returned an unexpected report format.");
  return data;
}

async function reportChordPilot() {
  const pilot = await query(`
    SELECT blob6 AS channel, blob10 AS source, blob11 AS medium, blob12 AS creative,
           blob1 AS event, blob4 AS interest, SUM(_sample_interval) AS events
    ${weeklyEvents}
      AND blob7 = 'chord_phx_pilot'
      AND (
        (blob1 = 'page_view' AND blob2 = blob5 AND blob2 IN ('/', '/chord'))
        OR (blob1 = 'walkthrough_view' AND blob4 = 'chord')
        OR (blob1 = 'email_click' AND blob4 = 'chord')
        OR (blob1 = 'inquiry_accepted' AND blob4 IN ('chord', 'beta'))
      )
    GROUP BY channel, source, medium, creative, event, interest
    ORDER BY channel, source, medium, creative, event, interest
    FORMAT JSON
  `);
  console.log("\nChord Phoenix pilot · Past 7 days");
  if (pilot.length) {
    const labels = new Map([
      ["page_view", "Landing page views (includes reloads)"],
      ["walkthrough_view", "Walkthrough views (earlier site)"],
      ["email_click", "Feedback email clicks"],
      ["inquiry_accepted", "Accepted Chord feedback"],
    ]);
    console.table(pilot.map(({ event, interest, ...dimensions }) => ({
      ...dimensions,
      action: event === "inquiry_accepted" && interest === "beta" ? "Accepted beta signups" : labels.get(event),
    })));
  } else console.log("No pilot landing views, walkthrough views, feedback email clicks, feedback submissions, or beta signups were recorded.");
}

async function report() {
  if (!accountId || !token) {
    throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN to read the inquiry report.");
  }
  const bySource = await query(`
    SELECT blob6 AS channel, blob7 AS campaign, blob10 AS source, blob11 AS medium,
           blob12 AS creative, blob1 AS event, SUM(_sample_interval) AS events
    ${weeklyEvents}
    GROUP BY channel, campaign, source, medium, creative, event
    ORDER BY channel, campaign, source, medium, creative, events DESC
    FORMAT JSON
  `);
  console.log("Urmom Systems · Past 7 days · Sample-weighted event counts");
  if (!bySource.length) {
    console.log("No events were recorded in this period.");
    console.log(feedbackReview);
    return;
  }

  const byPlacement = await query(`
    SELECT blob2 AS page, blob3 AS placement, blob4 AS interest, blob1 AS event,
           SUM(_sample_interval) AS events
    ${weeklyEvents}
      AND blob1 IN ('inquiry_click', 'interest_click', 'form_start', 'email_click')
    GROUP BY page, placement, interest, event
    ORDER BY events DESC, page, placement
    FORMAT JSON
  `);
  console.log("\nEvents by acquisition source");
  console.table(bySource);

  const outcomes = await query(`
    SELECT blob2 AS page, blob4 AS category, blob1 AS event, SUM(_sample_interval) AS events
    ${weeklyEvents}
      AND blob1 IN ('inquiry_accepted', 'support_request_accepted', 'email_prepared')
    GROUP BY page, category, event
    ORDER BY page, category, event
    FORMAT JSON
  `);
  console.log("\nInquiry outcomes by page and category");
  const outcomeLabels = new Map([
    ["inquiry_accepted", "Accepted inquiry"],
    ["support_request_accepted", "Accepted technical support request (earlier form)"],
    ["email_prepared", "Email draft opened (earlier booking form)"],
  ]);
  if (outcomes.length) {
    console.table(outcomes.map(({ event, ...row }) => ({ ...row, event, outcome: outcomeLabels.get(event) })));
  } else console.log("No accepted inquiries or booking email drafts were recorded.");

  await reportChordPilot();
  console.log(feedbackReview);

  console.log("\nInquiry clicks, form starts and expressions of interest by page and placement");
  if (byPlacement.length) console.table(byPlacement);
  else console.log("No inquiry or interest actions were recorded in this period.");
  if (outcomes.some((row) => row.event === "email_prepared")) {
    const byService = await query(`
      SELECT blob8 AS scope, blob9 AS service, SUM(_sample_interval) AS drafts
      ${weeklyEvents}
        AND blob1 = 'email_prepared'
      GROUP BY scope, service
      ORDER BY drafts DESC
      FORMAT JSON
    `);
    console.log("\nBooking email drafts by support scope and service");
    console.table(byService);
  }
  console.log("\nAccepted requests count observed submission acknowledgements. Qualification, replies and confirmed appointments are tracked by the studio.");
  console.log("email_prepared counts handoffs to an email app. Sending and appointment confirmation happen off-site.");
}

report().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

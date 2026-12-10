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
      AND blob1 IN ('inquiry_click', 'interest_click', 'form_start', 'email_click', 'email_prepared', 'support_request_accepted')
    GROUP BY page, placement, interest, event
    ORDER BY events DESC, page, placement
    FORMAT JSON
  `);
  console.log("\nEvents by acquisition source");
  console.table(bySource);

  const pilot = await query(`
    SELECT blob6 AS channel, blob10 AS source, blob11 AS medium, blob12 AS creative,
           blob1 AS event, SUM(_sample_interval) AS events
    ${weeklyEvents}
      AND blob7 = 'chord_phx_pilot'
      AND (
        (blob1 = 'page_view' AND blob2 = blob5 AND blob2 IN ('/', '/chord'))
        OR (blob1 = 'walkthrough_view' AND blob4 = 'chord')
        OR (blob1 = 'email_click' AND blob4 = 'chord')
      )
    GROUP BY channel, source, medium, creative, event
    ORDER BY channel, source, medium, creative, event
    FORMAT JSON
  `);
  console.log("\nChord Phoenix pilot · Past 7 days");
  if (pilot.length) {
    const labels = {
      page_view: "Landing page views (includes reloads)",
      walkthrough_view: "Walkthrough views",
      email_click: "Feedback email clicks",
    };
    console.table(pilot.map(({ event, ...dimensions }) => ({ ...dimensions, action: labels[event] })));
  } else console.log("No pilot landing views, walkthrough views, or feedback email clicks were recorded.");
  console.log(feedbackReview);

  console.log("\nInquiries and expressions of interest by page and placement");
  if (byPlacement.length) console.table(byPlacement);
  else console.log("No inquiry or interest actions were recorded in this period.");
  if (byPlacement.some((row) => row.event === "email_prepared")) {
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
  console.log("\nsupport_request_accepted counts production support submissions acknowledged by the email binding and observed by the browser.");
  console.log("email_prepared counts handoffs to an email app. Sending and appointment confirmation happen off-site.");
}

report().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

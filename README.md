# Urmom Systems

The marketing site uses the Next.js App Router and exports static HTML. Cloudflare Workers serves the exported files, records aggregate interactions, and handles the existing Phoenix tech-support request form. The site self-hosts IBM Plex Sans and IBM Plex Mono. IBM distributes both under the SIL Open Font License in [public/fonts/OFL.txt](public/fonts/OFL.txt).

## Local development

Use Node.js 22.12 or later. Run `npm ci` to install dependencies. Use `npm run dev` while editing Next pages. Use `npm run preview` to build the export and test the site with the local Cloudflare Worker, including its API routes. The preview simulates Phoenix support submissions and uses an isolated analytics dataset.

The studio walkthrough lives at `/#walkthrough`. The `/book/` form prepares an email draft. The `/tech-support/` form uses the Worker email binding in production and confirms receipt only after the binding accepts the message.

## Migration comparison

Both implementations pre-render the marketing pages and serve static files from Cloudflare. Both can deliver the same brand design and collect the same inquiry events. Next.js adds React components and App Router conventions that could be reused in a future interactive booking product. This branch still uses a small Worker for email delivery and analytics. Features that need a Next.js server at request time would require a different deployment setup.

On a cold Chromium load of the same simplified homepage, Astro downloaded one external JavaScript file and Next.js downloaded six. Compressing those files separately with gzip produced **2.6 KiB for Astro** and **136.4 KiB for Next.js**. This comparison excludes inline scripts, photos, CSS and fonts. It measures payload size, not a page-speed score.

For the current studio and campaign goals, Astro has the lighter footprint. The preview lets the studio review the Next.js authoring model and confirm whether its React component reuse justifies that additional runtime.

## Inquiry analytics

The site posts aggregate interaction events to `/api/interaction` on its own origin. Before releasing, enable Workers Analytics Engine for the Cloudflare account that hosts `urmom.systems` (Cloudflare dashboard → Workers & Pages → Analytics Engine). Deploy through the usual `npm run deploy` workflow. The `INTERACTIONS` binding in `wrangler.jsonc` writes to `studio_interactions`. The first accepted production event creates the dataset. To verify, visit `/book`, edit a field, and check that `POST /api/interaction` returns 204 in browser DevTools. Reports can take a few minutes to show new data.

**Operating estimate.** At 10,000 visits per month and four tracked actions per visit, the collector would make about 40,000 Worker requests and 40,000 Analytics Engine writes per month. With available Workers Free quota, that represents an estimated $0 in additional monthly charges. Cloudflare currently waives Analytics Engine usage charges. The separate Workers Paid plan starts at $5 per account per month. Allow 30–60 minutes with account access to enable collection, deploy an approved version, and verify a tagged event in the production report. This estimate excludes the migration and assumes the account has sufficient quota. [Analytics Engine pricing](https://developers.cloudflare.com/analytics/analytics-engine/pricing/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

Run `npm run report:inquiries` with `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` set in your shell. The report token needs Account Analytics Read access to the hosting account. Keep it out of the website and client-side environment variables.

| Event | Observed action |
| --- | --- |
| `page_view` | A public page loaded with measurement enabled |
| `walkthrough_view` | At least half the fictional slot example came into view, or a visitor first used a link or control in the walkthrough. Counted once per page load |
| `interest_click` | A visitor followed a link to Chord or Systems |
| `inquiry_click` | A visitor followed a booking or contact CTA, including the booking form anchor |
| `form_start` | First edit to the booking or Phoenix support form on this page load; the page path identifies which form |
| `email_click` | A visitor used a direct email link (general, workflow, Chord feedback, or technical help) |
| `email_prepared` | The booking form validated and handed a prepared message to the browser |
| `support_request_accepted` | The `/tech-support/` browser form received a production HTTP 201 acknowledgement after the email binding accepted delivery |

The support count excludes simulated submissions, rejected requests, visitors who disable JavaScript, and visitors using Do Not Track or Global Privacy Control. It counts accepted delivery requests. A reply or completed appointment must be reconciled separately. Only fixed event, page, placement, and attribution categories enter this report. Email addresses, messages, and ad event IDs stay out of it. The optional advertising pixel is independent.

A booking email handoff cannot confirm an email was sent, a request was received, or a session was booked. Counts measure actions and can include repeat visits. The aggregate report cannot reconstruct an individual's journey.

Use the acquisition channel and landing page to compare traffic sources. For example, use `/?utm_source=linkedin&utm_medium=social&utm_campaign=technical-help` on a technical-help campaign. Supported campaign names are `chord_phx_pilot`, `technical-help`, `chord-pilot`, and `studio-intro`. Other names are grouped as `other`. The browser classifies the referrer and supported UTM values locally, and carries the landing context across internal navigation in the same tab for up to 30 minutes of inactivity. A fresh external entry starts a new context. Disabled session storage can limit attribution to the current page.

Each row stores the event, current page, link placement, interest, landing page, channel, campaign, customer scope, service category, UTM source, UTM medium, and creative (`utm_content`) in that order. Only a prepared booking email includes the two fixed-choice categories. All other events use `none` for both. The collector accepts only known values for these twelve fields. Global Privacy Control and Do Not Track disable collection. Unknown and administrative page paths are excluded.

### Chord pilot attribution

Use `utm_campaign=chord_phx_pilot`. For example, `/chord/?utm_source=linkedin&utm_medium=organic_social&utm_campaign=chord_phx_pilot&utm_content=open_slot#walkthrough` tracks an organic LinkedIn post featuring Open Slot. A Facebook feed post can use `utm_source=facebook&utm_medium=organic_social&utm_campaign=chord_phx_pilot&utm_content=booking_handoff_feed`. Use `utm_source=outreach&utm_medium=email` for direct email outreach. Source, medium and creative are matched against the allowlists in `src/lib/interaction.ts`. Supported creative tags are `open_slot` and `booking_handoff`, optionally suffixed with `_feed`, `_story`, `_square`, `_portrait` or `_landscape`. Unknown values become `other` and absent tags become `none`. Confirm each tracked link against its final placement before release.

The seven-day report groups tagged landing-page views, walkthrough views and feedback email clicks by campaign placement. To complete the readout, reconcile replies with the feedback inbox and lead log for the same period. Record qualified replies from Metro Phoenix venues, promoters or bookers who identify a specific problem or agree to a feedback call. Count unknown-source replies separately, record booked and completed conversations separately, and note the next adjustment. Keep the lead log and booking terms outside the analytics dataset.

For a placement breakdown, run this query in the Cloudflare Analytics Engine SQL interface or send it to the account's `/analytics_engine/sql` API. `SUM(_sample_interval)` accounts for dataset sampling.

```sql
SELECT blob3 AS placement, blob4 AS interest, SUM(_sample_interval) AS clicks
FROM studio_interactions
WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'inquiry_click'
GROUP BY placement, interest
ORDER BY clicks DESC
```

To see which requests reached the email handoff, group by the fixed options from the booking form.

```sql
SELECT blob8 AS scope, blob9 AS service, SUM(_sample_interval) AS prepared
FROM studio_interactions
WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'email_prepared'
GROUP BY scope, service
ORDER BY prepared DESC
```

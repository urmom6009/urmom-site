# Urmom Systems

The marketing site uses the Next.js App Router and exports static HTML. Cloudflare Workers serves the exported files, records aggregate interactions, and delivers support, general, Chord feedback and beta inquiries. The site self-hosts IBM Plex Sans and IBM Plex Mono. IBM distributes both under the SIL Open Font License in [public/fonts/OFL.txt](public/fonts/OFL.txt).

## Local development

Use Node.js 22.12 or later. Run `npm ci` to install dependencies. Use `npm run dev` while editing Next pages. Use `npm run preview` to build the export and test the site with the local Cloudflare Worker, including its API routes. The preview simulates all form submissions and uses an isolated analytics dataset.

Home and small-business services are published on `support.urmom.systems/home/` and `/sm-biz/`. The local preview serves both paths on its own host. Visitors can request help at `/tech-support/#request`, send a note at `/contact/#inquiry`, or share a booking workflow and register beta interest at `/chord/`. Production forms confirm receipt after the Worker email binding accepts the message.

Before the first production release of these forms, set the Worker secret `SUPPORT_INBOX` to the verified destination authorized by the existing `SUPPORT_EMAIL` binding. Use `npx wrangler secret put SUPPORT_INBOX` for the production Worker. The receiver stays out of the browser bundle. The no-send local preview works without this secret.

## Migration comparison

Both implementations pre-render the marketing pages and serve static files from Cloudflare. Both can deliver the same brand design and collect the same inquiry events. Next.js adds React components and App Router conventions that could be reused in a future interactive booking product. This branch still uses a small Worker for email delivery and analytics. Features that need a Next.js server at request time would require a different deployment setup.

On a cold Chromium load of the same simplified homepage, Astro downloaded one external JavaScript file and Next.js downloaded six. Compressing those files separately with gzip produced **2.6 KiB for Astro** and **136.4 KiB for Next.js**. This comparison excludes inline scripts, photos, CSS and fonts. It measures payload size, not a page-speed score.

For the current studio and campaign goals, Astro has the lighter footprint. The preview lets the studio review the Next.js authoring model and confirm whether its React component reuse justifies that additional runtime.

## Inquiry analytics

The site posts aggregate interaction events to `/api/interaction` on its own origin. Before releasing, enable Workers Analytics Engine for the Cloudflare account that hosts `urmom.systems` (Cloudflare dashboard → Workers & Pages → Analytics Engine). Deploy through the usual `npm run deploy` workflow. The `INTERACTIONS` binding in `wrangler.jsonc` writes to `studio_interactions`. The first accepted production event creates the dataset. To verify a form start, visit `/contact/#inquiry`, edit a field, and check that `POST /api/interaction` returns 204 in browser DevTools. Reports can take a few minutes to show new data.

**Operating estimate.** At 10,000 visits per month and four tracked actions per visit, the collector would make about 40,000 Worker requests and 40,000 Analytics Engine writes per month. With available Workers Free quota, that represents an estimated $0 in additional monthly charges. Cloudflare currently waives Analytics Engine usage charges. The separate Workers Paid plan starts at $5 per account per month. Allow 30–60 minutes with account access to enable collection, deploy an approved version, and verify a tagged event in the production report. This estimate excludes the migration and assumes the account has sufficient quota. [Analytics Engine pricing](https://developers.cloudflare.com/analytics/analytics-engine/pricing/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

Run `npm run report:inquiries` with `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` set in your shell. The report token needs Account Analytics Read access to the hosting account. Keep it out of the website and client-side environment variables.

| Event | Observed action |
| --- | --- |
| `page_view` | A public page loaded with measurement enabled, including the home and small-business support pages |
| `walkthrough_view` | Historical view of the former interactive Chord walkthrough |
| `interest_click` | A visitor followed a Chord, Systems, home support, or small-business support link |
| `inquiry_click` | A visitor followed a link to a technical support, contact, Chord feedback, or Chord beta inquiry |
| `form_start` | First edit to an individual inquiry form on this page load |
| `inquiry_accepted` | The browser observed a live server acknowledgement for a general inquiry, technical support request, Chord feedback or Chord beta request |
| `email_click` | A visitor selected a direct email link |
| `email_prepared` | Historical event for a prepared booking email draft |
| `support_request_accepted` | Historical event for a live acknowledgement from the previous technical-support form |

Counts describe actions and can include repeat visits. The report shows delivered-request acknowledgements separately from draft handoffs. Qualification, actual replies and confirmed appointments come from the business's records. Preview acknowledgements, rejected requests, requests using the no-JavaScript fallback, and visitors with Do Not Track or Global Privacy Control are excluded from current acceptance counts. The browser transmits only fixed event categories and public route names. Email addresses, form answers, free text and individual identifiers stay out of the dataset.

Use the acquisition channel and landing page to compare traffic sources. For example, use `/?utm_source=linkedin&utm_medium=social&utm_campaign=technical-help` on a technical-help campaign. Supported campaign names are `chord_phx_pilot`, `technical-help`, `chord-pilot`, and `studio-intro`. Other names are grouped as `other`. The browser classifies the referrer and supported UTM values locally, and carries the landing context across internal navigation in the same tab for up to 30 minutes of inactivity. When a visitor follows a service link between the studio and `support.urmom.systems`, only allowlisted campaign tags, the public landing route (`studio_entry`) and channel (`studio_channel`) travel with the link. A receiving studio host accepts the two entry fields only for a referral from another studio host. A fresh external entry starts a new context. Disabled session storage can limit attribution to the current page.

Each row stores the event, current page, link placement, interest, landing page, channel, campaign, customer scope, service category, UTM source, UTM medium, and creative (`utm_content`) in that order. The two former booking categories remain queryable for historical `email_prepared` rows. Current forms use `none` for those columns and their fixed form kind in the interest column. The collector accepts only known values for these twelve fields. Global Privacy Control and Do Not Track disable collection. Unknown and administrative page paths are excluded.

### Chord pilot attribution

Use `utm_campaign=chord_phx_pilot`. For example, `/chord/?utm_source=linkedin&utm_medium=organic_social&utm_campaign=chord_phx_pilot&utm_content=open_slot#feedback` tracks an organic LinkedIn post featuring Open Slot. A Facebook feed post can use `utm_source=facebook&utm_medium=organic_social&utm_campaign=chord_phx_pilot&utm_content=booking_handoff_feed`. Use `utm_source=outreach&utm_medium=email` for direct email outreach. Source, medium and creative are matched against the allowlists in `src/lib/interaction.ts`. Supported creative tags are `open_slot` and `booking_handoff`, optionally suffixed with `_feed`, `_story`, `_square`, `_portrait` or `_landscape`. Unknown values become `other` and absent tags become `none`. Confirm each tracked link against its final placement before release.

The seven-day report groups tagged landing-page views, accepted feedback, beta requests, and historical walkthrough views and feedback email clicks by campaign placement. To complete the readout, reconcile replies with the feedback inbox and lead log for the same period. Record qualified replies from Metro Phoenix venues, promoters or bookers who identify a specific problem or agree to a feedback call. Count unknown-source replies separately, record booked and completed conversations separately, and note the next adjustment. Keep the lead log and booking terms outside the analytics dataset.

For a placement breakdown, run this query in the Cloudflare Analytics Engine SQL interface or send it to the account's `/analytics_engine/sql` API. `SUM(_sample_interval)` accounts for dataset sampling.

```sql
SELECT blob3 AS placement, blob4 AS interest, SUM(_sample_interval) AS clicks
FROM studio_interactions
WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'inquiry_click'
GROUP BY placement, interest
ORDER BY clicks DESC
```

To see which channels led to accepted inquiries, group by the form category and acquisition channel.

```sql
SELECT blob4 AS category, blob6 AS channel, SUM(_sample_interval) AS accepted
FROM studio_interactions
WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'inquiry_accepted'
GROUP BY category, channel
ORDER BY accepted DESC
```

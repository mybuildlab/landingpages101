# LandingPage101 Change Summary

## 2026-12-31 - Show booked call slots as "Not available"

- The slots API now returns every slot with an `available` flag, instead of hiding booked ones. The booking page shows booked slots as disabled buttons labelled "Not available".
- Verification: `npm run lint` and `npm run build` passed. A temporary booking was inserted for one slot; the API listed it with `available: false`; the row was then deleted and the slot returned to `available: true`. One existing booking (31 Dec 2026, 21:50 UTC) was left untouched.

## 2026-12-31 - Add a sum check to the admin sign-in

- The admin sign-in now shows a simple sum question (for example "What is 7 + 12?"). Login is refused until the answer is correct, and the password is only checked after the answer passes.
- `GET /od/api/admin/captcha` issues a question. The answer is signed into the token with `od_admin_session_secret`, so the browser never receives the answer in plain text. Each question expires after 5 minutes and can be used once; after any failed attempt a new question is loaded.
- Built in-house so no external account or key is needed. The used-question list is kept in memory, so with several server instances this should move to shared storage.
- Verification: `npm run lint` and `npm run build` passed; a missing or wrong answer returns 400; a reused question returns 400; a correct answer with a wrong password returns 401; a correct answer with the right password returns 200.

## 2026-12-31 - Add admin page for booked calls and review requests

- New page `/od/admin`: shows a sign-in form, then two tables: booked calls (`od_call_bookings`) and review requests (`od_demo_leads`, shown as "invites" in the request), newest first, up to 200 each.
- Sign-in: `POST /od/api/admin/login` checks the username and password from `.env.local` (`od_admin_username`, `od_admin_password`) with constant-time comparison. A signed session cookie (`od_admin_session`, HttpOnly, SameSite=Strict, 8 hours) is set. `POST /od/api/admin/logout` clears it. Login is rate-limited like the other public routes and fails closed if any admin setting is missing.
- `od_admin_session_secret` was generated locally and written to `.env.local`. `od_admin_password` is a dummy value and must be changed before going live.
- Cookie and database reads are inside a `<Suspense>` boundary (required by this Next.js config for prerendering).
- Verification: `npm run lint` and `npm run build` passed; `/od/admin` shows the sign-in form without a cookie; a wrong password returns 401; the correct password returns 200 with the cookie; the dashboard shows both tables with the cookie; a tampered cookie returns to sign-in; logout clears the cookie.

## 2026-12-31 - Add "Book a call" page for OmniDue

- New page `/od/book`: visitors pick a time zone, a day and a 20-minute slot, then enter full name and work email to confirm.
- Availability comes from `.env.local`: `booking_time_zone=Asia/Kolkata`, `booking_available_from=21:00`, `booking_available_until=05:00` (9:00 PM to 5:00 AM India time, overnight window), `booking_slot_minutes=20`, `booking_days_ahead=14`. Invalid values stop bookings with a server error instead of offering wrong times.
- Slots are generated on the server, skip times less than 1 hour away and times already booked. Times are shown in the visitor's own time zone.
- New migration `004_create_od_call_bookings.sql` (new table `od_call_bookings`, unique `slot_start`). Applied to the database (table created, rolled-back test insert succeeded); `GET /od/api/booking/slots` now returns 336 slots.
- New API routes: `GET /od/api/booking/slots` and `POST /od/api/booking` (same-origin check, honeypot field, rate limit, 409 when a time was just taken).
- Shared request helpers moved to `src/app/od/lib/request-guards.js`; the demo route now uses them with unchanged behaviour.
- Hero "Book a 20-minute call" now links to `/od/book`. The external `bookingUrl` setting was removed.
- Verification: `npm run lint` and `npm run build` passed; `/od/book` returns HTTP 200; POST validation returns 400 without writing; slot logic checked with a scratch copy (24 slots per night, 9:00 PM to 5:00 AM IST, correct across midnight). No real booking has been made.

## 2026-12-30 - Keep only name and email in the OmniDue review form

- Removed the optional "Agency website" and "How many unpaid invoices" fields from the form in `OmniDuePage.js`, and their options from `content.js`.
- `demo-lead.service.js` and `demo-lead.repository.js` no longer read or write `agency_website` or `unpaid_invoice_range`, so the form does not need migration `003_agency_review_requests.sql`. That migration is not applied and is no longer needed for this form.
- Removed the two fields from the privacy page's list of collected data.
- Verification: `npm run lint` and `npm run build` passed; `/` returns HTTP 200 and has no `agencyWebsite` or unpaid-invoice field; a POST with an empty email returns HTTP 400 "Please provide a valid email address." (no row written). A real test submission has not been made.

## 2026-12-30 - Remove FAQ section from OmniDue landing page (again)

- Removed the FAQ section from `OmniDuePage.js`, its content (`faqSection`, `faqs`) from `content.js`, its styles from `od.css`, and the "FAQ" link from the header navigation.
- Verification: `npm run lint` and `npm run build` passed; `/` returns HTTP 200 and the HTML no longer contains "faq".

## 2026-12-30 - Hide unconfirmed OmniDue contact and founder values

- Cleared the placeholder values in `SITE_SETTINGS` in `src/app/od/home/content.js` (booking URL, contact email, business address, LinkedIn URL, founder name, photo). Empty values hide the matching link, section or line, so no example.com or dummy value is published.
- Verification: `npm run lint` and `npm run build` passed; `/` and `/privacy` return HTTP 200; the page has no placeholder text and the founder section is hidden; layout at 375, 768 and 1440 px has no horizontal overflow.
- Not yet done: migration `003_agency_review_requests.sql` is not applied, so the review form will return 503 until it is applied.

## 2026-12-28 - Remove FAQ section from OmniDue landing page

- Removed the FAQ section, its question list and its styles. The hero and feature-card changes from the previous entry remain.
- Verification: `npm run lint` and `npm run build` passed; the root page returns HTTP 200 and no longer contains the FAQ.

## 2026-12-28 - Tighten OmniDue hero, feature cards, and add FAQ

- Hero now targets small agencies tracking invoices in Excel, with the headline "Know what’s overdue. Know who to follow up with next." The button keeps "Join early access →"; the "pilot" wording was not used because it is not confirmed.
- Replaced the three feature cards with concrete supported capabilities: partial payments, next follow-up, and one list instead of scattered files.
- Added a three-question FAQ (accounting software, how early access works, what happens to submitted details) using native `<details>` elements. Answers only describe existing behaviour: no integrations, automatic reminders, or payment collection are claimed.
- Verification: `npm run lint` and `npm run build` passed; the root page returns HTTP 200 and contains the new headline and FAQ.

## 2026-12-28 - Add Google Tag Manager container

- Configured `GTM-KZXP8GDR` through `NEXT_PUBLIC_GTM_ID` in `.env.local` and added the standard GTM bootstrap plus noscript fallback to the root layout with Next.js `Script` using `afterInteractive`.
- Verification: `npm run lint` and `npm run build` passed; the root page returns HTTP 200 and includes the configured GTM bootstrap and noscript URL.

## 2026-12-28 - Add OmniDue orange O favicon

- Added an SVG favicon using the OmniDue orange mark on the cream brand background and removed the default Next.js favicon so the new icon is used in browser tabs.
- Verification: `npm run lint` and `npm run build` passed; root page and `/icon.svg` both returned HTTP 200, and the page advertises the SVG icon.

## 2026-12-28 - Prevent false signup success and reload DB config

- Found the port 3003 production server had started before `.env.local` was updated; restarted it after rebuilding so it uses the current database configuration.
- Changed the honeypot path to return an error instead of a success response without inserting a lead, and made its input a hidden field to reduce browser autofill interference.
- Verification: `npm run lint` and `npm run build` passed. A honeypot request returned HTTP 400 with `success: false`; a read-only lead count confirmed the check inserted no row.

## 2026-12-28 - Show OmniDue landing page at the site root

- Replaced the default Next.js starter at `/` with the OmniDue landing page, using the same metadata and structured data as `/od/home`. `/od/home` is unchanged.
- Verification: `npm run lint` and `npm run build` passed; `http://localhost:3003/` and `/od/home` both return HTTP 200 and `/` contains the OmniDue headline.

## 2026-12-27 - Align OmniDue hero, mockup and signup with the brief

- Hero copy now uses the brief's eyebrow, headline, description and supporting line. Header and hero CTAs open the same signup form.
- Brand wordmark is "OmniDue" in the header, footer and product mockup, with teal logo icon and orange "Due".
- Replaced the dashboard image with a simpler, larger-text version: three amount tiles (USD 15,200 open, USD 13,040 overdue, USD 2,160 due soon) and an invoice list with text status labels. Removed the chart and unconfirmed panels (email opens, disputes).
- Full name is now optional on every signup form; email remains required.
- Section heading and step copy updated to the brief.
- Early access offer not added: the one-year-free offer was not confirmed.
- Verification: `npm run lint` and `npm run build` passed; no horizontal scrolling at 390px or 1440px; `/od/home` returned HTTP 200.

## 2026-12-27 - Use QuickBooks-style green for OmniDue landing page

- Replaced the teal primary with a QuickBooks-style green (`#2CA01C`, darker `#1E7B12` for gradients and hover) across buttons, logo mark, headline accent, eyebrow, benefit numbers, focus rings and the signup accents. Coral accents are unchanged.
- Verification: `npm run lint` and `npm run build` passed; `/od/home` returned HTTP 200 and the hero was checked in a headless browser screenshot.

## 2026-12-27 - Apply green and coral theme to OmniDue landing page

- Switched the page palette to a teal-green primary (buttons, logo mark, headline accent, eyebrow, benefit numbers, early-access band) with a coral secondary accent (wordmark, step connectors, overdue figures) and a warm off-white background, following the reference card.
- Updated hero shadows, grid lines, input focus rings and popup accents to match. Layout, copy and signup behaviour are unchanged.
- Verification: `npm run lint` and `npm run build` passed; `/od/home` returned HTTP 200 and the hero was checked in a headless browser screenshot.

## 2026-12-27 - Clarify OmniDue positioning and mobile preview

- Broadened the hero copy from Excel to spreadsheets, removed absolute outcome wording, and clarified that customers add invoice details rather than implying spreadsheet import.
- Clarified signup helper copy to match the required name and email fields.
- Kept the dashboard image for larger screens, simplified its lower sample panels to invoice and balance details, and added a more legible invoice card for narrow screens.
- Verification: `npm run lint` and `npm run build` passed; `/od/home` returned HTTP 200 with the updated copy.

## 2026-12-27 - World-class visual redesign of OmniDue landing page

- Restyled `/od/home` with an editorial, high-contrast look: sticky glass header, warm gradient hero with a subtle grid, gradient headline accent, larger invoice visual with readable type, elevated benefit cards, numbered how-it-works cards with connectors, and a dark early-access band with the signup card.
- Kept all visitor copy, the logo, orange brand color, the `/od/api/demo` signup flow, UTM capture, honeypot, and confirmation feedback unchanged. Sign-in page styles that share `od.css` are preserved.
- Light markup changes only: section wrappers for full-bleed backgrounds, no new copy, no new dependencies.
- Verification: `npm run lint` and `npm run build` passed. Screenshots checked at desktop and 492px widths; no horizontal overflow at either.

## 2026-12-27 - Refine OmniDue early access page

- Updated the hero, benefits, and calls to action to the supplied small-team receivables copy; added a three-step “How it works” section.
- Kept the OmniDue logo, orange styling, and side-by-side invoice mockup. Labeled the mockup currency as USD and aligned the three invoice amounts with the displayed total.
- Reduced early access signup to a required email only, retained attribution and success/error feedback, and updated server validation. Added migration `002_allow_email_only_early_access.sql` to allow the existing lead table’s other fields to be empty.
- Verification: `npm run lint` and `npm run build` passed.

## 2026-12-27 - Simplify OmniDue early access landing page

- Replaced the multi-section marketing page and oversized dashboard mockup with a short product explanation, a compact invoice follow-up visual, three benefit statements, and a focused early access signup.
- Applied a warm orange visual theme and updated page metadata to match the simpler message.
- Kept the existing lead API and attribution capture; the signup asks only for name, work email, company, and team size.
- Verification: `npm run lint` and `npm run build` passed; `/od/home` returned HTTP 200 with the updated headline.

This file tracks application changes and useful verification results. New entries should be added at the top, with the date, what changed, and any relevant verification.

## 2026-11-27 - Clarify hero goal

- Rewrote the hero headline and supporting copy to make OmniDue's goal explicit: help teams move overdue invoices toward payment by organizing reminders, assigned follow-ups, payment reports, and disputes.
- Updated the dashboard preview labels to emphasize collections work.
- Verification: lint and production build passed; restarted the local production server and confirmed `/od/home` returns HTTP 200 with the updated headline.

## 2026-11-27 - Simplify landing page to four sections

- Reviewed [EasyInvoice](https://easyinvoice.com/) as a reference for its direct hero message, product visual, focused feature content, and clear calls to action.
- Reduced OmniDue to four main page sections: hero, collection workflow, product capabilities, and a combined FAQ / early-access demo area.
- Kept the dashboard visual and PostgreSQL-backed contact form while preserving the no-direct-accounting-integrations and human-review disclosures.
- Verification: `npm run lint` and `npm run build` both passed.

## 2026-11-27 - Demo form confirmation popup

- Added an accessible HTML confirmation popup that appears after the early-access demo request is successfully saved.
- Added close-button, backdrop-click, Escape-key dismissal, and focus return to the submit button. Failed submissions continue to show the inline error.
- Verification: `npm run lint` and `npm run build` both passed.

## 2026-11-27 - Move landing page to `/od/home`

- Moved the OmniDue landing page, content, and styles into `src/app/od/home/`, which maps to `/od/home`.
- Kept `/od` as a redirect to `/od/home` for existing links.
- Updated the demo lead source path and the sign-in page's home links to `/od/home`.
- Verification: `npm run lint` and `npm run build` both passed.

## 2026-11-26 - OmniDue landing page redesign

- Reworked `/od` to match the updated OmniDue brief and visual direction: navy typography, warm off-white sections, teal accents, restrained status colors, and a more compact page focused on collections operations.
- Updated visitor-facing branding and metadata from OmniDew to OmniDue.
- Replaced the previous long marketing layout with the invoice-to-outcome workflow, current capabilities, customer collaboration, collection ownership, receivables reporting, and a concise FAQ.
- Clarified that direct accounting integrations are not currently available, including QuickBooks. Clarified that Agents do not autonomously collect or post payments and that payment submissions can require human review.
- Kept the contact form and its PostgreSQL-backed `/od/api/demo` submission. Updated the primary CTA and form copy to request an early-access demo.
- Verification: `npm run lint` and `npm run build` both passed.

## 2026-11-26 — OmniDew landing page

- Added the OmniDew marketing site under `src/app/od/`, with the landing page at `/od` and an honest sign-in availability page at `/od/sign-in`.
- Added responsive sections for the product overview, receivables workflow, concept dashboard and product tabs, planned AI agents, benefits, planned integrations, pricing inquiry, FAQ, and demo request. Illustrative figures, planned capabilities, and unconfirmed pricing are labeled to avoid presenting them as live product claims.
- Added SEO metadata and SoftwareApplication structured data for the OmniDew route.
- Added the demo request form and `/od/api/demo` handler with server-side validation, parameterized database writes, honeypot and same-origin checks, and per-process rate limiting. Demo leads store contact details, selected accounting software, source path and permitted UTM fields.
- Added the `pg` dependency and centralized pool, service, repository, and SQL migration under `src/app/od/`.
- Applied the migration to the configured PostgreSQL database. The `od_demo_leads` table and its indexes are ready; no lead/test records were inserted.
- Verification: `npm run lint` and `npm run build` both passed.

## 2026-11-26

- **Project baseline:** Git history contains the Create Next App initial commit. The current home page is still the default Next.js starter screen; no subsequent application feature changes are recorded in Git.
- **Database connectivity check:** Read the connection settings from `.env.local` without displaying secrets. The PostgreSQL host accepted a connection, and an authenticated `SELECT 1` succeeded. This was a diagnostic check only; no application files or database data were changed.
- **Change log added:** Created this file to record future LandingPage101 application changes.

## Existing working-tree note

- `AGENTS.md` already had uncommitted changes when this summary was created. Those instructions were left untouched and are not counted as an application feature change.

# SiteForge V40 — staging handoff

This release groups the V24–V40 product work after the verified V23 build. It uses the existing Next.js app and database. It does not change pricing, charge a customer, purchase services, activate the AI provider, or turn on checkout. The project is still a beta, not a claim of public-launch readiness.

## Delivery ledger

| Milestone | Implemented in this branch | Boundary |
|---|---|---|
| V24 | Workspace publication-state metrics, status filtering and project actions | Counts reflect the loaded projects and owner publication metadata. |
| V25 | Component library: service cards, process, portfolio, FAQ, story, contact | Editable starter copy, not invented evidence of business achievements. |
| V26 | Drag reorder, keyboard-accessible move controls, duplicate, numeric CTA remapping | Hero and footer anchored; existing 12-section schema bound remains. |
| V27 | Fixed Home, Services, About, Gallery and Contact views with page editor controls | Existing query-parameter routing, not arbitrary nested routes. |
| V28 | Expanded structured AI output style, variants, navigation, spacing and brand marks | Mocked response tests only; model, quota and provider activation unchanged. |
| V29 | Six recent successful chat instructions and change summaries | In-memory conversation context, not persistent chat or separate autonomous agents. |
| V30 | Free template instructions for FAQ, process, showcase, spacing, card/list display | Deterministic edits; no paid calls or generated code. |
| V31 | Curated local media selection | Existing illustrative assets, not customer images or generated photos. |
| V32 | Browser-generated abstract palette artwork PNG | Download only; no paid image generator, image uploads or live image attachment. |
| V33 | Search-result preview and internal button repair | Beta public pages remain intentionally noindex. |
| V34 | Domain preparation stages, exact TXT check status in the current session | No purchase, DNS modification, actual host assignment, TLS or custom-domain routing. |
| V35 | Calendar-day activity (7/30 days), totals, peak, daily accessible table | Page loads, not unique visitors or attribution. Eastern Time. |
| V36 | Inquiry inbox search, status filter, escaped CSV export of loaded records | Latest 100 inquiries; private client information, owner-only existing access. |
| V37 | Private seven-day account-to-account, read-only snapshots | New SQL in supabase/pending/v40_design_reviews.sql tested in local PGlite, **not applied to hosted database**. Missing storage fails closed. No comments, live collaboration, email invitations or edit rights. Owner revocation and seven-day expiry; up to 50 saved shares per owner, unrelated to website count. |
| V38 | Contrast-aware CTA ink, contrast checks, skip link and focus styling | Not a full accessibility audit. |
| V39 | Static multi-page HTML/CSS ZIP, local illustration when available, README | Does not include hosted forms, custom developer-editor overrides or connected GitHub OAuth synchronization. User can manually host exported files after reviewing them. |
| V40 | Regression suites, isolated DB acceptance, production build and review branch | Hosted signed-in acceptance and wider launch review remain required. |

## Verification commands
Run npm ci with the committed lockfile, then npm run lint, npm run typecheck, all scripts/v*-check.cjs, node scripts/v22-local-db-check.mjs --v40, npm run build. Local database tests use synthetic accounts and roll back test mutations. Provider tests inject mock transport; no API call or paid usage.

## Deployment and security
Use the existing siteforge-v9-clean root directory. Keep the current production deployment and environment settings unchanged. The new private review storage is deliberately not active: a separate reviewed migration and hosted acceptance are necessary. Never enable RLS bypass or publish service secrets. No migrations for existing credits, publishing, or user accounts are needed for this branch. Do not activate payments or AI billing. Review beta status, https/redirect behavior, account deletion/retention processes, actual signed-in behavior, accessibility, security and operational costs before public launch.

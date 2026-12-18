# SiteForge V7 — workspace and publishing beta

Apply the entire V7 SQL migration to the existing Supabase database after V5. This adds tables and functions without replacing projects. Copy the full SQL (begin through commit) and run it once in a new query. Tested by applying both migrations locally and reapplying V7.

Upload the ZIP contents into the actual Next.js project root (the folder containing package.json and src), not into a new folder. Preserve existing Vercel environment variables. No secret or production database credentials are included.

## Included
- Public pricing and selectable Lite plan; monthly credit add-on quote preview without login. Paid prices are proposed, not guaranteed profitable; no charge or new entitlement is created.
- Free beta credit ledger: 3 renewable daily credits (00:00 Eastern, including DST), 10 monthly credits, daily credits spent first. 5 credits for a metered generation and 1 for an AI edit. Free template mode and manual editing/publishing do not consume any. A separate global beta cap of 25 reserved metered requests per calendar month applies; failed/unknown requests count as reservations. Live paid AI remains disabled by default.
- Public website publishing at /s/your-address, separate from the private draft, no site-count quota, republishing, unpublishing and publication history. Site links are deliberately noindex in beta.
- Manual visual editor, brand colors and typography, layout variants, section edits, basic website inspector.
- Optional English/French second-language document; manually edit, review and enable it. No automatic translation.
- Optional contact form and private owner inquiry inbox. Form sends no email; 20 submissions per site per 24 hours. Basic publicly triggered page-load event counter is not unique visitors or verified traffic.
- No custom-domain connection, true AI logo/image generation, photo upload, automatic translation, full CRM/e-commerce/booking, live billing or paid entitlements in this release.

## Before inviting public customers
Test with the actual hosted database and deployment; review dependency advisories, security, moderation, spam protection, data retention/privacy, availability and hosting costs. Public publishing is a beta; no unlimited-capacity guarantee. The public renderer does not execute generated HTML or JavaScript.

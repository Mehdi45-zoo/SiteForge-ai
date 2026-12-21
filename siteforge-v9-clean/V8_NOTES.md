# SiteForge V8 — feature-based pricing and workspace tools

This update is built on V7. It does not require a new database migration. If V7 has not been installed, run its existing SQL migration first. The ZIP includes the consolidated V7+V8 source, public assets, and the V7 migration file.

## New in V8
- Five proposed launch plans with richer feature descriptions, the $4.99 CAD Lite plan, selectable recurring credit add-ons, a full grouped feature comparison and FAQ.
- The comparison identifies features available in the current free beta separately from future paid-plan entitlements; no subscription or payment changes are made.
- A credit-free Plan tab builds a structured brief from a business profile, goal, style and desired sections. It transfers to the existing composer for review. This is a local form, not AI planning chat. The template engine does not follow every prompt instruction.
- Export HTML downloads a static, self-contained copy of the current draft (or reviewed alternate language). It preserves text, theme and basic section styling with SiteForge branding. It is not an exact copy of the hosted preview and does not include images, hosted forms, account data or live backend functionality.
- Inspector enhancements: missing section headings, link targets supported by the actual renderer, long headings that may wrap on mobile, and alternate-language review reminders. These are basic checks.
- Mobile pricing comparison is horizontally scrollable; existing template generation, visual editing, publishing and credit ledgers remain intact.

## Not yet active
Paid subscriptions and tier allowances, custom domains, badge removal, credit rollover, AI-assisted planning chat, AI image/logo generation, automatic translation, reference site import, full design systems, advanced analytics, multi-user permissions, client management, priority support and other planned features are not delivered by this release. No new live API or checkout activity was enabled. Proposed prices are not a profitability guarantee.

Upload the extracted ZIP contents into the current project root containing package.json and src. Do not create a duplicate directory. Keep existing environment variables. No credentials are included.

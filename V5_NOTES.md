# SiteForge V5 — generation and usage foundation

This update preserves existing V4 designs and projects. It adds three structured layouts, local template editing, a server-side structured-output provider adapter, a private usage page, and an additive database migration.

## Installation
The ZIP is **project-relative**. Upload its contents (not the containing folder) into the existing repository directory `siteforge-ai-launch-package/siteforge-ai` on the intended branch. Do not remove existing files. The archive does not include secrets, node_modules, or build outputs.

The file `supabase/migrations/20261218_generation_usage.sql` creates the usage ledger and atomic reservation function. It is additive and repeatable; no project or subscription data is changed. The usage screen reports unavailable data if the migration has not been applied.

## Current operation
- Default mode is free, local template generation; no billable generation calls are made.
- Metered AI is an opt-in server-side beta, left disabled in this release. It is not live-tested, and the app has no real provider usage history yet. The administrative view is restricted to a separately authorized owner identity; customers only see their own records.
- The beta meter records actual returned token usage, not invented costs. It retains unknown/reserved requests when provider usage is unavailable, and rates observed tokens using published standard GPT-6.1 Terra rates checked on December 18, 2026. Recorded rates are not invoice totals. Cache-write charges, taxes, conversion fees, hosting, images, and other charges need reconciliation.
- The beta request ceiling is five requests per user per UTC day and 25 globally per UTC month. Requests with unknown outcomes are counted. This is an application-level request limit, not a guarantee of total provider charges.
- Images are existing illustrative assets; no paid image generation or arbitrary executable website code is enabled.
- Existing pricing remains provisional. No payments, new recurring subscriptions, domain publishing or final credit prices were activated.

## Local verification
Production build/lint/type checks passed. Local browser tests confirmed template creation, editing, saving, reopening and the private empty usage view. Provider parsing and usage calculations were tested with synthetic responses only. The SQL was installed twice and tested in a local PostgreSQL-compatible database for request ceilings, row-level privacy and write restrictions. The live Supabase/Vercel environment and billable provider calls have not been tested.

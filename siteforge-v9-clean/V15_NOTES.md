# SiteForge V11–V15 — consolidated beta upgrade

This upgrade keeps the existing siteforge-v9-clean Vercel root, Supabase project, accounts, saved website records, and V7 database migration. No additional database migration is required for these changes. Do not delete the old source directories or live data.

## Versions

- V11 — Workspace: search/filter/sort, rename, duplicate as private draft, typed delete confirmation, publication state, account and password recovery screens, browser-local draft recovery.
- V12 — Publishing: saved-draft versus publication status, copy/share the public address, page-specific preview/metadata, confirmation before changing an existing public slug, local custom-domain planner (no DNS or TLS integration).
- V13 — Creation: four coordinated design directions, additional business templates, explicit brief fields, targeted template edits, improved visual controls. Template generation remains deterministic, not general AI.
- V14 — Hardening: same-origin and bounded JSON guards on mutating endpoints, authenticated ownership checks, best-effort process-local rate limiting, safer route middleware and security headers. Updated Next.js/Zod and PostCSS dependency resolution; removed unused OpenAI SDK wrapper. Public checkout and billing webhook return 503; paid subscriptions remain inactive. Existing server configuration is preserved; no paid AI/provider activation.
- V15 — Beta support: help center, informational privacy/content guidance, feature availability checklist, branded error and 404 pages, responsive/reduced-motion improvements.

## Verification

Run npm ci, npm run typecheck, node scripts/v10-check.cjs, node scripts/v15-check.cjs, npm run build, npm audit. At the time of this upgrade the two regression scripts and both full and production-only dependency audits passed (zero reported known advisories). Dependency audit is not a full security audit.

Before broadly launching, test the real deployed app with a test account: sign up, login, logout, password recovery (including authentication-provider redirect configuration), create/edit/save/duplicate a draft, refresh and recover a local draft, preview, publish, change a public address, submit an inquiry, unpublish, and confirm deletion only on a disposable test project. Verify an independent account cannot access a private project and that public snapshots do not include private fields. Test the mobile layout.

## Remaining limits and gates

Custom domains are planning only; verified routing, ownership and certificates are not implemented. Local recovery/history is device-local, not cross-device cloud backup. The per-process rate guard is not a durable distributed rate limit. Existing metered AI and billing configuration has not been activated. Public checkout is deliberately inactive; no payments or paid entitlements should be promised. Marketing pricing remains illustrative. A wider release also needs live monitoring, backups, abuse reporting/moderation, durable resource quotas, reviewed privacy/terms and support procedures, and an independent security review. Any paid-provider arrangement requires its own eligible account owner and approval.

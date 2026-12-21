# SiteForge V22 — security hardening review

V22 is an English-language beta security update. It does not activate AI billing,
payments, domain hosting, new account entitlements or a lifetime website limit.
The operator explicitly approved the migration. Supabase applied it successfully
on December 21, 2026 at migration version 20261221230213.
The exact applied SQL is recorded in
`supabase/migrations/20261221230213_siteforge_v22_security_hardening.sql`.
Do not reapply it to the production database.

## Database changes (applied)
- Moves eleven existing SiteForge SECURITY DEFINER implementations into
  `siteforge_internal`. Existing permitted RPC names and argument/return
  contracts are preserved by SECURITY INVOKER wrappers, with explicit EXECUTE
  grants only to the roles which previously had access. The obsolete unchecked
  publish function has no public or authenticated callable wrapper. Service-only
  credit reservation is unchanged. Private implementation functions that must be
  called through invoker wrappers retain the narrowly required role grants.
- **Verified before and after migration:** the Data API exposes only `public` and
  `graphql_public`; an API request selecting `siteforge_internal` receives
  PGRST106 / HTTP 406. Existing RLS remains enabled.
- Adds a deny-by-default private per-user minute bucket for direct draft
  mutations (45/minute) and publish/restore operations (15/minute).
  Unpublishing remains available when the publication budget is exhausted;
  repeated takedown is idempotent. Existing API-level counters remain separate.
  Limits are operational rate ceilings, not a cap on projects or publications.
- Validates name length and JSON-object/80,000-byte maximum draft size in the
  database. Existing four projects fit these bounds (checked using aggregate
  metadata, without reading their content). The guard advances revision timestamps
  when a direct client update does not advance them.
- The public document RPC returns only known typed fields, including nested theme,
  design, sections/items and reviewed translation; unknown private properties are
  excluded from public responses. Owner drafts and historical snapshots remain
  unchanged. A malformed or invalid document may still be rejected by the renderer;
  this is not complete server-side Zod equivalence or content moderation.
- Bounds public slug inputs and avoids further analytics writes after the existing
  100,000/day counter ceiling. Analytics is approximate and still susceptible to
  artificial traffic; this is not a comprehensive distributed DDoS defense.
- No existing records are deleted. No RLS policies or grants on existing user
  tables are relaxed. Migration is transactional; locks and API schema refresh
  need monitoring. Recheck Security Advisor after application and run all
  rollback-only acceptance scripts; do not run the migration twice.

## Application changes
- Account settings: authenticated "Sign out other devices" with explicit user
  action and scoped refresh-token revocation. Already-issued access tokens may
  remain valid until expiration. Sign-out now surfaces provider failure instead
  of falsely confirming success.
- Explicit local workspace cleanup removes only known SiteForge draft recovery,
  code, history and old domain idea keys from the browser (including copies for
  other accounts on that browser). Confirmation describes loss of unsaved local
  work; no automatic deletion of server data or credentials.
- Signup/reset enforce an additional **local-only** obvious-password guard and
  generic auth errors. This is not a full leaked-password check or identity
  provider enforcement. Do not send passwords or hashes to third parties.
- Private workspace/auth/API response headers disable storage, indexing and
  referrer sharing. Content Security Policy restricts network/image/font/style
  destinations and framing by other sites; fonts are bundled from pinned
  Fontsource packages instead of fetched from Google Fonts. A stricter nonce-based
  script CSP is still pending: the code editor currently runs user-authorized
  JavaScript inside an opaque sandbox and needs a separately reviewed preview
  architecture before imposing a strict parent script policy. No claim of complete
  XSS or network-exfiltration prevention is made.
- Malformed and cross-origin API input now fails before charging a user's
  generation/save/publish request quota. V22 readiness is reported separately
  from the V21 core database check, so a review build does not pretend the new
  database safeguards are installed.
- No live billing, secrets, new analytics vendor, or third-party password service.

## Verification
- `npm run check:db:v22`: PGlite isolated PostgreSQL environment with mock auth
  roles and synthetic UUIDs, recreates V7/V17/V21 migrations, applies V22, and
  runs V20/V21/V22 rollback tests. Tests cover privacy isolation, projection,
  direct write constraints, publish ceilings, takedown, credits, inquiries and
  rollback. This does not exercise Supabase Auth or hosted PostgREST.
- `npm run check:v22`: local handler and utility regression tests; no real
  account sessions modified.
- Existing V10, V15, V16, V20, V21 local application suites remain passing.
- Production build passed on Next 15.5.31. The dependency audit reported zero known findings at verification time (not a security guarantee). Local HTTP smoke check: /trust and /login returned 200, private login headers were present, and cross-origin session mutation returned 403. Vercel preview and authenticated hosted acceptance remain separate checks.
- After the **separately approved** migration: verify actual migration history,
  RLS and role grants, V22 readiness, rollback-only database tests, advisor,
  and actual preview/API compatibility. Never read or send customer records for
  testing. A dedicated test account and authenticated browser acceptance are needed.

## Hosted database acceptance — December 21, 2026
- Migration history confirms 20261221230213 / siteforge_v22_security_hardening.
- All V20, V21 and V22 rollback-only SQL acceptance tests passed against the
  actual Supabase database. Four existing projects remain; no test projects or
  write counters were left behind. All public/private SiteForge tables use RLS.
- Public beta readiness and security readiness returned true; zero SiteForge
  SECURITY DEFINER functions remain in the public schema.
- Security advisor now reports only the existing leaked-password protection
  warning. The anonymous and authenticated SECURITY DEFINER warnings are gone.
- Actual Data API public read returned HTTP 200 for a synthetic nonexistent slug,
  while the internal schema is still not exposed. Hosted authenticated browser
  acceptance remains a separate task.
- This is a review branch. No production Vercel alias or billing was changed.

## Provider and operational decisions still pending
- Supabase's Security Advisor identified disabled breached-password protection.
  Its built-in leaked-password check is available on Pro and above; no paid plan
  or subscription is activated. Local obvious-password rejection does not replace
  server-side policies. Review server-side minimum password length, reauthentication,
  MFA, email delivery, JWT expiration, recovery and session revocation separately;
  changes require explicit operator approval and compatibility tests.
- Review the Data API exposed schemas, provider backup/restore, external monitoring
  and alerts, abuse operations, official privacy contact and legal documents. No
  legal/security certification or guarantee against all abuse is implied.
- Official guidance:
  https://supabase.com/docs/guides/auth/password-security
  https://supabase.com/docs/guides/auth/signout
  https://supabase.com/docs/guides/database/database-linter
  https://nextjs.org/docs/app/api-reference/config/next-config-js/headers

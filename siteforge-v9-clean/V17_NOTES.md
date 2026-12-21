# SiteForge V17 — verified production publishing safeguards

On 2026-12-21 the production Supabase migration `siteforge_v17_public_privacy_and_reviewed_publishing` (version `20261221081929`) was applied and verified. The migration is recorded under `supabase/migrations/20261221081929_siteforge_v17_public_privacy_and_reviewed_publishing.sql`; it supersedes the earlier optional V16 privacy draft.

## Changes
- The anonymous public getter only exposes live snapshots and removes disabled or absent alternate-language drafts.
- The reviewed publishing RPC checks authenticated project ownership, locks the row and verifies its exact timestamp, and rejects unreviewed alternate languages.
- Direct grants to the old unchecked publish RPC were revoked for anonymous and authenticated callers. The owner-owned implementation remains callable inside the reviewed function. Older deployments that call the unchecked RPC must use the current release for publishing.
- The V17 application requires the reviewed RPC and fails safely when it is unavailable. It never falls back to the older direct RPC.
- All existing table RLS settings, policies, accounts, project records, and credit balances were preserved. No table data was deleted, and no paid provider or checkout was activated.

## Verification
The live SQL test in `scripts/v17-db-check.sql` passed using an isolated temporary fixture, including anonymous public projection, owner/nonowner RLS, rejection of stale revisions and disabled translation, and reviewed publishing. The fixture was rolled back and aggregate row counts verified unchanged. Direct function grants were separately verified after the change. The live migration is recorded in Supabase migration history.

## Remaining launch gates
Supabase security advisors still flag intentional privileged RPCs used for public websites/inquiries and authenticated operations. These functions require continued security and abuse-control review; this release is not a complete audit. The provider reported leaked-password protection disabled; authentication settings were not changed. Review: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection . Security-definer advisory reference: https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable .

V18: real browser account, save/conflict, public URL, version restore, unpublish and inquiry tests using disposable test data, plus password recovery delivery. V19/V20: domain routing, monitoring, backups, durable limits and operational/privacy review. Live metered generation and billing remain inactive.

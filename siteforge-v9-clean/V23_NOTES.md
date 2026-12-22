# SiteForge V23 — draft import and quality checks

## Feature
- The dashboard and account settings link to the authenticated /account/import route.
- A version 1 SiteForge saved-drafts JSON file is parsed locally and validated against the existing site schema. No file is sent until the user explicitly selects and imports a draft.
- Import is intentionally one draft at a time, and creates a new private project through the existing authenticated, rate-limited save route. Original project IDs, ownership, timestamps, publication metadata and unknown fields are not transmitted. Existing projects and publications are not overwritten. No AI credits are consumed.
- Up to 3.01 MB for a single backup (allowing for the backup header), 5,000 entries per import file, and the existing 60 KB save request size limit apply. These are file-operation limits, not website-count limits. Unreadable or oversized entries are reported individually. The user can import supported entries independently.
- The import screen reports success with a link to the new draft. If a network error or ambiguous result occurs, check the dashboard before retrying; this operation has no server-side idempotency token. A duplicate private copy may otherwise be created.
- This does not restore credentials, inquiries, custom domain ownership, browser-only edits, source code, publication history, credits, or full account backup. Publication is a separate reviewed action.
- Help and beta-status guidance reflect this feature. Existing SiteForge visual identity and English UI are preserved.

## Quality
- ESLint now excludes generated build files and allows the deliberate CommonJS imports only in the existing test harnesses; application lint rules are not relaxed.
- V23 tests exercise the versioned file parser, malformed/oversized inputs, unsupported entries, stripped source identifiers and unknown fields, authenticated owner-derived insert, rate limits and cross-origin rejection using synthetic fixtures.
- Existing V10–V22 application and local PostgreSQL rollback suites pass. No hosted database mutation, billing enablement, provider switch or production alias promotion is part of V23.
- Hosted authenticated UI acceptance and backup-import review are still required before production promotion.

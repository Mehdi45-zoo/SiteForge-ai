# SiteForge V21 — Trust & compliance beta
## Scope
Completes the working V18–20 code and adds an English-language Trust Center. Documents are provisional beta notices, not legal advice, verified operator terms, or a certification of compliance. The existing stable preview remains separate from the old public production alias until an authorized production migration.

### Customer-facing functionality
- Public Privacy, Beta terms, Acceptable use, Billing & refunds, Trust Center and Report pages.
- Linked privacy information on signup, public inquiry forms, published pages and account settings. Signup acknowledgement is a UI acknowledgment only, not a legally auditable consent record; no user-edited metadata is relied on for authorization.
- Authenticated privacy request center with access, rectification, portability, deletion, objection, complaints; durable record, one open request per kind and bounded detail. Creation never deletes or grants access to personal information.
- Category-only public site reports, database deduplication and daily/site cap; no report submitter contact email or IP collected by the report table, no automatic takedown; platform logs may exist.
- Draft JSON export (saved content only, not a complete personal-data export). Domain request and informational TXT check; no host connection. Database-backed API request guards and minimal readiness endpoint.
- Signup UI uses passwords of at least 12 characters and up to 72 UTF-8 bytes; reset checks same, existing accounts are not locked out. This is client-side strengthening only; provider minimum length, leaked-password protection, MFA, abuse and recovery controls still require operator review.
- Paid provider, billing and subscriptions remain disabled by default; no plan entitlements or credit allowances altered.

## Operational obligations before general release
1. A qualified adult operator and legal reviewer must establish legal business identity, jurisdiction, public point of contact and responsibility for privacy/security. The public privacy/contact page must not publish personal contact details without owner authorization. Set a monitored business privacy address only after verification; the optional contact field is intentionally absent until configured.
2. Inventory personal data, purposes, sources, vendors, locations, access, lawful basis, retention and deletion lifecycle. Assess data transfers and supplier terms, including hosting, authentication, backups and any future AI provider. No promise of a specific residency region or full erasure until verified.
3. Check queue daily: authorized database operators can review new rows from siteforge_privacy_requests and siteforge_abuse_reports using the provider console. Avoid exporting sensitive data to unrelated systems. Assign a responsible operator; acknowledge and meet applicable legal deadlines (Quebec access/rectification generally 30 days). Independently verify identity before responding; never disclose another person's records. A deletion request is NOT deletion authorization. Obtain appropriate, specific authorization before irreversible action; preserve legal retention obligations and consider backup/log/local copies. Keep a minimal procedural record. Do not mark closed until action or review and response are documented.
4. Establish incident plan: detect, contain, preserve evidence safely, assess risk, document incident, notify regulators and affected people where required, recover and conduct post-incident review. Set an actual incident register, monitoring/alerts and responsible operator. The health endpoint is not an external monitor. Draft downloads are not managed disaster recovery. Confirm backup availability, retention and a restore test without altering live data.
5. Establish abuse review and escalation, including verified contact for formal notices, safety responses and appeals. A category-only report is a signal, not proof. No reporting mechanism guarantees prevention.
6. Review accessible design (keyboard navigation, focus visibility, contrast, reflow, screen reader, labels and errors, generated website templates). Basic inspector and UI focus improvements are not WCAG certification.
7. Review rights and terms for markets actually served; an international English-first platform does not automatically exempt a Quebec-based operator from local law. Review consumer protection, privacy, language and any commercial launch with a qualified legal reviewer. Keep checkout inactive.
8. Complete authenticated live browser acceptance on an authorized test account, password recovery delivery, publish/unpublish, report, privacy intake and export. Never use real customer records for test fixtures or activate a paid service.

Official reference starting points (review with qualified counsel):
- Quebec CAI: https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25
- Quebec CAI incident response: https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/incidents-confidentialite-mesures-securite-entreprises
- Quebec OPC distance contracts: https://www.opc.gouv.qc.ca/commercant/pratique-commerce/contrats-distance/contenu
- Canada OPC AI principles: https://www.priv.gc.ca/fr/sujets-lies-a-la-protection-de-la-vie-privee/technologie/intelligence-artificielle/gd_principes_ia/


## Verified database migration and review deployment
- Applied the authorized migration `20261221223217_siteforge_v20_v21_trust_and_domains` on 2026-12-21. Supabase migration history confirms success; do not run this migration again on that database. SQL is archived under the exact migration version.
- The V20 and V21 rollback-only integration tests passed against the real database. The V20 test's unpublish operation and visibility check now use separate statements because the STABLE visibility function's snapshot within the same statement can precede the mutation. No application behavior was changed by this test fix.
- All four existing projects were retained; the four new tables have RLS enabled, no anonymous SELECT, and no direct authenticated INSERT/UPDATE/DELETE. Only the relevant owner-scoped tables allow authenticated SELECT. Synthetic fixture rows and temporary changes rolled back. Database readiness returned true.
- Vercel confirmed a successful build/deployment of the V21 review commit. The stable branch and production alias were not promoted; authenticated browser acceptance remains pending.
- Supabase Security Advisor still flags callable SECURITY DEFINER RPCs (intentional public/authenticated entrypoints; review their authorization and abuse boundaries before general release), and disabled leaked-password protection (operator review required). Two deny-by-default internal tables have RLS with no policies and no direct client table grants. These checks are not a complete security audit.

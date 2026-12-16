# SiteForge AI — Launch checklist

## What is ready in this codebase
- Next.js application structure and marketing site
- Supabase email/password authentication integration
- Authenticated workspace and project storage integration
- OpenAI-backed structured website generation endpoint
- Component-based website preview (generated content is data, not executable code)
- Stripe Checkout and webhook starting points
- Vercel project configuration

## What must happen before a public launch
This project has **not** been deployed or production-tested. A live URL cannot be created without access to the owner's hosting and service accounts.

1. Create/connect a Supabase project; run `supabase/schema.sql`.
2. Add Supabase URL and anon key to hosting environment variables.
3. Add an OpenAI API key and select a supported model. API billing is separate from ChatGPT.
4. Deploy the repository to Vercel and add the environment variables.
5. Configure Stripe test-mode products and webhook; verify checkout and webhook events.
6. Add subscription entitlement enforcement and per-user AI rate/usage limits.
7. Build and test public tenant publishing, custom-domain verification, abuse controls, backups and account deletion.
8. Complete privacy, terms, cookie, tax and Quebec Law 25 reviews before accepting public customers.

## Important
The current preview is private to the signed-in project owner. It is not yet a public multi-tenant publishing service. Do not advertise public publishing or charge customers until that feature and the security controls are implemented and tested.

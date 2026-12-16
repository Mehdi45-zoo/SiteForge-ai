# SiteForge AI

A starter SaaS for generating small-business website drafts through conversation.

## Included in this project

- Marketing landing page and pricing section
- Supabase email/password authentication
- Authenticated customer dashboard
- AI website generation and conversational updates
- Structured website JSON validated with Zod
- Safe component-based website preview (AI output is never executed as code)
- Project persistence with Supabase Row Level Security
- Stripe Checkout subscription endpoint and signed webhook foundation
- Environment-variable template and deployment notes

## Important status

This is a functional starter foundation, **not a production-ready hosted service**. The AI generation route works after credentials and database setup. Publishing custom domains, public visitor hosting, email verification settings, subscription entitlement enforcement, rate limiting, abuse prevention, usage metering, backups, legal pages and production security review still need to be completed before accepting customers.

## Run locally

Requirements: Node.js 20.9+ and npm.

1. Copy `.env.example` to `.env.local`.
2. Create a Supabase project and copy its project URL and anon key into `.env.local`.
3. In Supabase SQL Editor, run `supabase/schema.sql`.
4. In Supabase Authentication settings, enable email/password and set the site URL to `http://localhost:3000`.
5. Create an OpenAI API key and set `OPENAI_API_KEY`. API usage is billed separately from a ChatGPT subscription.
6. Install and run:

```bash
npm install
npm run dev
```

7. Open `http://localhost:3000`, create an account and generate a test website.

## Configure Stripe test mode

1. Create Starter and Pro recurring prices in Stripe **test mode**.
2. Add their price IDs to `STRIPE_PRICE_STARTER` and `STRIPE_PRICE_PRO`.
3. Set `STRIPE_SECRET_KEY` to a test secret key.
4. Add a webhook endpoint at `/api/billing/webhook` and subscribe to:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Add the webhook signing secret to `STRIPE_WEBHOOK_SECRET`.
6. Set `NEXT_PUBLIC_APP_URL` to the deployed app URL.

The checkout endpoint is a foundation only. Do not launch paid plans until subscription status is enforced in every paid feature and webhook retries/idempotency are tested.

## Deploy

Deploy the Next.js project to Vercel or another Node-compatible host. Configure all environment variables in the hosting dashboard. Run the Supabase SQL migration before enabling signups.

## Architecture

- Next.js App Router: frontend and server API
- Supabase Auth + Postgres: accounts and projects
- OpenAI API: structured website generation
- Stripe: recurring billing foundation
- Component renderer: renders validated JSON as a website preview

## Before production

- Add per-user rate limits and monthly AI usage quotas.
- Add a job queue for long-running generations.
- Add subscription entitlement checks and billing portal.
- Add email/password reset and account deletion flows.
- Add public-site hosting with tenant isolation and custom-domain verification.
- Add content moderation, spam controls, abuse reporting and audit logs.
- Add analytics, monitoring, backups and privacy/terms/cookie pages.
- Review Quebec/Canadian privacy obligations (including Law 25), tax and consumer rules.
- Have security and payment flows independently reviewed.

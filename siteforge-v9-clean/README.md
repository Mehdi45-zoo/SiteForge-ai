# SiteForge V9 — clean reinstall

This is the full standalone Next.js project, including the existing package lock, configuration, source code and assets. No account credentials are included.

GitHub: upload the extracted directory named siteforge-v9-clean to the repository root on the siteforge-v2 branch. The repository should contain siteforge-v9-clean/package.json and siteforge-v9-clean/src/components/developer-studio.tsx, not a set of loose source files or the ZIP itself.

Vercel: use the existing project and change Settings > Build and Deployment > Root Directory to siteforge-v9-clean. Keep all existing environment variables and the same Supabase project. Deploy the new commit on siteforge-v2. Keep the former project directory until the new deployment has been tested. No database migration or account reset is needed if V7 was successfully installed.

Run npm install and npm run build for local validation. See V9_NOTES.md for features, beta limitations and security considerations. Do not enable paid AI billing. Existing dependency advisories still require review before public production use.

# LeadPilot AI

Phase 0 foundation for a multi-tenant real estate agency workspace. The app provides Supabase authentication, agency creation and invitations, profile settings, and a responsive dashboard shell.

## Requirements

Use Node.js 22 or newer and npm. For a local Supabase instance, install the Supabase CLI and Docker. A hosted Supabase project also works.

## Start locally

1. From this directory run `npm ci`. Use `npm install` when changing dependencies.
2. Start Supabase with `supabase start`. The initial startup applies the migrations. If you need to recreate the local database, use `supabase db reset`. This deletes local data.
3. Copy `.env.example` to `.env.local`. Set the URL and public anon or publishable key from `supabase status`.
4. Run `npm run dev` and open http://localhost:5173.
5. Register and confirm the email using the local mail viewer shown by `supabase status`. Create an agency from Overview.

For a hosted project, apply the SQL migration using the Supabase CLI or SQL editor. Configure the Auth site URL and allow redirects to `/auth` and `/reset-password` on your app origin. Use only the public key in the browser. The application rejects service role keys.

## Agency invitations

An owner or admin creates an invitation in Settings with the recipient email and role. Share the displayed token privately. The recipient signs in with the confirmed email and chooses Join agency. Tokens expire after seven days and can be used once.

## Checks

Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. Install Playwright browsers with `npx playwright install`, then run `npm run test:e2e`. Run `supabase test db` against the local stack to check database authorization.

The browser test builds the app and starts a preview server on port 4179.

## Project guide

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database and authorization](docs/DATABASE.md)
- [Development roadmap](docs/DEVELOPMENT_ROADMAP.md)
- [P0 acceptance and hosted setup](docs/P0_ACCEPTANCE.md)

Lead management, property management, messaging, analytics and AI agents are planned. Their navigation entries show a coming soon page.

# P0 acceptance and hosted setup

## Scope

P0 covers Supabase Auth, profiles, agency creation, invitations, membership switching and the responsive dark dashboard. Lead, property, messaging and AI workflows remain future phases. Sample dashboard data is opt-in and is labeled as illustrative.

## Hosted setup

1. Create or select the intended Supabase project. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` using the project URL and publishable or legacy anon key. Never put a secret or service-role key in a `VITE_` variable.
2. Sign in with `supabase login`, then link with `supabase link --project-ref <project-ref>`. Enter database credentials through the CLI prompt when required.
3. Inspect `supabase migration list` and the existing remote schema before deploying. If the remote project contains conflicting objects or untracked data, stop and reconcile migration history and schema first. Do not reset the hosted database.
4. Review `supabase db push --dry-run`. For the verified target and expected migration, run `supabase db push`.
5. In Authentication URL Configuration, set the site URL to the app origin and allow `<origin>/auth` and `<origin>/reset-password`. Use `http://localhost:5173` for local development and the actual HTTPS origin for deployment. Keep email confirmation enabled.
6. Start the app with `npm run dev`. Verify signup and email confirmation, sign-in, password recovery, sign-out, agency creation and switching, and an invitation accepted by its confirmed recipient.

If the foundation was installed through the SQL Editor, the CLI migration history may be absent. Compare the hosted schema with the repository migrations and reconcile the migration history before running `supabase db push`. The profile backfill migration is idempotent and preserves existing profiles.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test` and `npm run build`. With Docker and the Supabase CLI available, run `supabase start` and `supabase test db` against the local stack. The SQL tests use a transaction and roll back their fixtures. Install Playwright browsers and run `npm run test:e2e` for browser checks.

Check that anonymous users cannot read tenant data or invoke protected functions, members cannot access another tenant, direct writes are denied, and one user can belong to multiple agencies. Invitation tokens are single-use and bound to the confirmed email. Test hosted Auth and policies in the intended environment before marking deployment verified.

The browser's selected agency is a display preference. PostgreSQL checks the authenticated identity and membership for every protected operation. Review any future migration for grants, RLS and definer-function permissions.

# Architecture

The browser uses React, TypeScript and Vite. Tailwind supplies design tokens and reusable components follow the shadcn/ui pattern. Feature directories contain authentication, dashboard and settings screens. Shared controls live under `src/components`.

Supabase Auth persists and refreshes sessions. The route guard waits for session restoration. React Hook Form and Zod validate forms. TanStack Query loads profile and membership data using keys scoped to the signed in user.

The browser uses a public Supabase key. PostgreSQL policies control reads. Restricted database functions handle writes and derive identity from the authenticated request. Agency selection controls the interface only. The database checks access independently.

The `workspace-identity` Edge Function demonstrates authenticated server execution. It verifies the bearer token with Supabase Auth. No AI runtime is included in this phase.

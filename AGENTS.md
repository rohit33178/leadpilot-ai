# LeadPilot AI development

- Keep TypeScript strict and organize changes by feature.
- Use Supabase Auth for identity and database policies for authorization.
- Keep privileged credentials on the server. Browser variables must contain public configuration only.
- Add migrations for database changes. Check tenant access and privilege boundaries in database tests.
- Run typecheck, lint, unit tests and build after changes. Browser and database checks require their respective local dependencies.
- Keep Phase 0 focused on the foundation. Consult the roadmap before adding product features.

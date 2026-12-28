# Database and authorization

The foundation migration creates profiles, tenants, memberships and invitations. UUIDs identify records. Memberships link users to agencies with a unique pair and an owner, admin or agent role. Timestamps are maintained by triggers.

Profiles are initialized when an Auth user is created. Users read their own profiles. Agency members can read their agencies and the membership lists for those agencies. RLS is enabled on all four tables. Clients cannot write directly to these tables.

## Restricted functions

- `create_tenant` creates an agency and its owner in one transaction.
- `create_invitation` requires an owner or admin. It stores a SHA-256 hash of a random token and returns the token once.
- `accept_invitation` locks the invitation, checks expiry and confirmed email, and creates the assigned membership. Replays fail.
- `update_profile` changes the caller's name.
- `rename_tenant` requires an owner or admin of the supplied agency.

Definer functions use a fixed empty search path and qualified table names. Membership helpers check the current authenticated identity and avoid recursive RLS policies. Deferred constraints ensure each existing agency retains an owner. Direct access to invitation hashes is denied.

The SQL test in `supabase/tests/` exercises tenant isolation, direct write denial, invitation acceptance and replay protection. Run it with `supabase test db` after starting the local stack.

# Product requirements

LeadPilot AI helps real estate agencies capture enquiries, qualify buyers, match properties, coordinate visits and follow up. Each agency has its own workspace. A person may belong to several agencies.

## Foundation

Users register, confirm their email, sign in, reset their password and sign out through Supabase Auth. A signed in user can create an agency as its owner or join through an invitation. Owners and admins can rename the agency and invite agents or admins. All users can edit their profile.

The overview displays actual agency memberships. Product metrics and navigation for future features are marked as coming soon until their data and workflows exist.

## Success criteria

The app runs locally with a configured Supabase instance. Database policies prevent users from reading other agencies. Membership creation and invitations enforce identity and role rules. The dashboard adapts to desktop and mobile screens.

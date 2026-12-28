export type MembershipRole = 'owner' | 'admin' | 'agent';
type Table<Row> = { Row: Row; Insert: never; Update: never; Relationships: [] };
type Timestamps = { created_at: string; updated_at: string };
export type Profile = Timestamps & { id: string; full_name: string | null };
export type Tenant = Timestamps & { id: string; name: string };
export type Membership = Timestamps & {
  id: string;
  tenant_id: string;
  user_id: string;
  role: MembershipRole;
};
export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile>;
      tenants: Table<Tenant>;
      tenant_memberships: Table<Membership>;
      tenant_invitations: Table<
        Timestamps & { id: string; tenant_id: string; email: string; role: MembershipRole }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      create_tenant: { Args: { p_name: string }; Returns: string };
      create_invitation: {
        Args: { p_tenant_id: string; p_email: string; p_role: 'admin' | 'agent' };
        Returns: string;
      };
      accept_invitation: { Args: { p_token: string }; Returns: string };
      update_profile: { Args: { p_name: string }; Returns: undefined };
      rename_tenant: { Args: { p_tenant_id: string; p_name: string }; Returns: undefined };
    };
    Enums: { membership_role: MembershipRole };
    CompositeTypes: Record<string, never>;
  };
};

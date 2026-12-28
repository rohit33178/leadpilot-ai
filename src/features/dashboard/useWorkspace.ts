import { useQuery, useQueryClient } from '@tanstack/react-query';
import { browserConfig } from '../../lib/supabase/client';
import { useAuth } from '../auth/AuthProvider';
import type { MembershipRole, Tenant } from '../../types/database';

export type Agency = Tenant & { role: MembershipRole };
export function useWorkspace() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['agencies', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Agency[]> => {
      const client = browserConfig.client!;
      const [memberships, tenants] = await Promise.all([
        client.from('tenant_memberships').select('tenant_id, role').eq('user_id', userId!),
        client.from('tenants').select('*').order('created_at'),
      ]);
      if (memberships.error) throw memberships.error;
      if (tenants.error) throw tenants.error;
      return tenants.data.flatMap((tenant) => {
        const membership = memberships.data.find((item) => item.tenant_id === tenant.id);
        return membership ? [{ ...tenant, role: membership.role }] : [];
      });
    },
  });
  return {
    ...query,
    refresh: () => queryClient.invalidateQueries({ queryKey: ['agencies', userId] }),
  };
}

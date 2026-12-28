import { useQuery } from '@tanstack/react-query';
import { browserConfig } from '../../lib/supabase/client';
import { useAuth } from './AuthProvider';

export function useProfile() {
  const { session } = useAuth();
  const userId = session?.user.id;
  return useQuery({
    queryKey: ['profile', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await browserConfig
        .client!.from('profiles')
        .select('*')
        .eq('id', userId!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

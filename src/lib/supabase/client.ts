import { createClient } from '@supabase/supabase-js';
import { validateEnv } from '../env';
import type { Database } from '../../types/database';

export function createBrowserClient(input: Record<string, unknown>) {
  const result = validateEnv(input);
  if (!result.success) {
    return { client: null, error: result.error.issues.map((issue) => issue.message).join('. ') };
  }
  return {
    client: createClient<Database>(
      result.data.VITE_SUPABASE_URL,
      result.data.VITE_SUPABASE_ANON_KEY,
      {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      },
    ),
    error: null,
  };
}

export const browserConfig = createBrowserClient(import.meta.env);

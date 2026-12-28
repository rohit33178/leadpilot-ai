import { z } from 'zod';

const publicKey = z
  .string()
  .min(20, 'Provide a Supabase public key')
  .refine((key) => {
    if (key.startsWith('sb_publishable_')) return true;
    try {
      const payload = key.split('.')[1];
      if (!payload) return false;
      const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as {
        role?: string;
      };
      return decoded.role === 'anon';
    } catch {
      return false;
    }
  }, 'Use a publishable or anon key, never a privileged key');

const envSchema = z.object({
  VITE_SUPABASE_URL: z
    .string()
    .url()
    .refine((url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === 'https:' ||
          (parsed.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(parsed.hostname))
        );
      } catch {
        return false;
      }
    }, 'Use HTTPS except for local Supabase'),
  VITE_SUPABASE_ANON_KEY: publicKey,
});

export function validateEnv(input: Record<string, unknown>) {
  return envSchema.safeParse(input);
}

import { describe, expect, it } from 'vitest';
import { validateEnv } from './env';
import { createBrowserClient } from './supabase/client';

const anon = 'header.' + btoa(JSON.stringify({ role: 'anon' })) + '.signature';
const privileged = 'header.' + btoa(JSON.stringify({ role: 'service_role' })) + '.signature';
const input = { VITE_SUPABASE_URL: 'http://localhost:54321', VITE_SUPABASE_ANON_KEY: anon };
describe('Supabase configuration', () => {
  it('accepts a local URL and public key', () => {
    expect(validateEnv(input).success).toBe(true);
    expect(createBrowserClient(input).client).toBeTruthy();
  });
  it('rejects missing and privileged keys before creating a client', () => {
    expect(createBrowserClient({}).client).toBeNull();
    expect(createBrowserClient({ ...input, VITE_SUPABASE_ANON_KEY: privileged }).client).toBeNull();
  });
  it('requires HTTPS for remote hosts', () => {
    expect(validateEnv({ ...input, VITE_SUPABASE_URL: 'http://example.com' }).success).toBe(false);
    expect(validateEnv({ ...input, VITE_SUPABASE_URL: 'https://example.com' }).success).toBe(true);
  });
});

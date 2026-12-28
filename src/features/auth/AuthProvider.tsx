import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { browserConfig } from '../../lib/supabase/client';

type AuthState = { session: Session | null; loading: boolean; error: string | null };
const AuthContext = createContext<AuthState>({ session: null, loading: true, error: null });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: true, error: null });
  useEffect(() => {
    const client = browserConfig.client;
    if (!client) {
      setState({ session: null, loading: false, error: browserConfig.error });
      return;
    }
    let active = true;
    let changed = false;
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      changed = true;
      if (active) setState({ session, loading: false, error: null });
    });
    void client.auth
      .getSession()
      .then(({ data, error }) => {
        if (active && !changed)
          setState({ session: data.session, loading: false, error: error?.message ?? null });
      })
      .catch(() => {
        if (active && !changed)
          setState({ session: null, loading: false, error: 'Unable to restore your session.' });
      });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  return useContext(AuthContext);
}

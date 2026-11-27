import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../core/api";
import { AuthContext } from "./auth-context";

const loadSession = () => api.auth.me().catch(() => null);

export function AuthProvider({ children }) {
  // undefined = ainda a verificar; null = sem sessão.
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    let active = true;
    loadSession().then((current) => active && setSession(current));
    return () => {
      active = false;
    };
  }, []);

  const refresh = useCallback(async () => setSession(await loadSession()), []);

  const value = useMemo(
    () => ({
      session: session ?? null,
      loading: session === undefined,
      refresh,
      login: async (credentials) => {
        await api.auth.login(credentials);
        await refresh();
      },
      register: async (payload) => {
        await api.auth.register(payload);
        await refresh();
      },
      logout: async () => {
        await api.auth.logout();
        setSession(null);
      },
    }),
    [session, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

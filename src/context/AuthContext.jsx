import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../services/auth";
import { tokenStore } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(!!tokenStore.get());

  useEffect(() => {
    if (!tokenStore.get()) return;
    authApi.me()
      .then((r) => { setUser(r.user); setPermissions(r.permissions); })
      .catch(() => tokenStore.clear())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onExpired = () => { setUser(null); setPermissions([]); };
    window.addEventListener("lm:unauthorized", onExpired);
    return () => window.removeEventListener("lm:unauthorized", onExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await authApi.login(email, password);
    tokenStore.set(r.accessToken);
    setUser(r.user); setPermissions(r.permissions);
    return r.user;
  }, []);

  const acceptInvite = useCallback(async (token, password) => {
    const r = await authApi.acceptInvite(token, password);
    tokenStore.set(r.accessToken);
    setUser(r.user); setPermissions(r.permissions);
    return r.user;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch { /* token may already be invalid */ }
    tokenStore.clear(); setUser(null); setPermissions([]);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, acceptInvite, logout, can: (p) => permissions.includes(p) }),
    [user, loading, login, acceptInvite, logout, permissions]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

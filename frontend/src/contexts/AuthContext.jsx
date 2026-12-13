import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./auth-context";
import { authService } from "../api/authService";
import { AUTH_EXPIRED_EVENT } from "../api/client";
import { tokenStorage } from "../utils/tokenStorage";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only "loading" when there is a stored token that still has to be verified.
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  // Restore the session on first load.
  useEffect(() => {
    if (!tokenStorage.get()) return;

    let cancelled = false;
    (async () => {
      try {
        const { data } = await authService.me();
        if (!cancelled) setUser(data.user);
      } catch {
        // 401 is cleared by the axios interceptor. For network errors we keep
        // the token and simply start signed-out.
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Token rejected by the server while using the app -> sign out locally.
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired);
  }, []);

  const login = useCallback(async ({ username, password, remember = true }) => {
    const { data } = await authService.login({ username, password });
    tokenStorage.set(data.token, remember);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ name, username, password }) => {
    const { data } = await authService.register({ name, username, password });
    return data.message;
  }, []);

  // After the profile is edited, keep the header and greeting in sync.
  const updateUser = useCallback((next) => setUser(next), []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      /* token may already be invalid; still sign out locally */
    } finally {
      tokenStorage.clear();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateUser,
    }),
    [user, loading, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

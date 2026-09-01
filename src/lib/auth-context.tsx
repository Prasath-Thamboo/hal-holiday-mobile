import { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { authApi } from './api';
import { tokenStorage } from './secure-storage';
import type { AuthUser } from './types';

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, acceptedTerms: boolean) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    accessToken: null,
    isLoading: true,
  });

  const applyTokens = useCallback(async (accessToken: string, refreshToken: string) => {
    await tokenStorage.set(refreshToken);
    const user = await authApi.me(accessToken);
    setState({ user, accessToken, isLoading: false });
  }, []);

  useEffect(() => {
    (async () => {
      const rt = await tokenStorage.get();
      if (!rt) {
        setState((s) => ({ ...s, isLoading: false }));
        return;
      }
      try {
        const tokens = await authApi.refresh(rt);
        await applyTokens(tokens.access_token, tokens.refresh_token);
      } catch {
        await tokenStorage.clear();
        setState((s) => ({ ...s, isLoading: false }));
      }
    })();
  }, [applyTokens]);

  const login = useCallback(
    async (email: string, password: string) => {
      const tokens = await authApi.login(email, password);
      await applyTokens(tokens.access_token, tokens.refresh_token);
    },
    [applyTokens],
  );

  const register = useCallback(
    async (email: string, password: string, acceptedTerms: boolean) => {
      const tokens = await authApi.register(email, password, acceptedTerms);
      await applyTokens(tokens.access_token, tokens.refresh_token);
    },
    [applyTokens],
  );

  const logout = useCallback(async () => {
    const rt = await tokenStorage.get();
    if (rt) {
      authApi.logout(rt).catch(() => {});
      await tokenStorage.clear();
    }
    setState({ user: null, accessToken: null, isLoading: false });
  }, []);

  // Recharge le profil (utilisé après une mise à jour du compte/des préférences).
  const refreshUser = useCallback(async () => {
    setState((s) => {
      if (!s.accessToken) return s;
      authApi.me(s.accessToken).then((user) => setState((s2) => ({ ...s2, user })));
      return s;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, register, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

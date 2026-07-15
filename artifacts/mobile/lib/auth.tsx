import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import * as SecureStore from 'expo-secure-store';

const AUTH_TOKEN_KEY = 'auth_session_token';

export const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : '';

export interface AuthUser {
  id: string;
  email: string | null;
  displayName: string | null;
  avatarEmoji: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signup: (email: string, password: string, displayName: string) => Promise<{ error?: string }>;
  signin: (email: string, password: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: { displayName?: string; avatarEmoji?: string }) => Promise<{ error?: string }>;
  getToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  signup: async () => ({}),
  signin: async () => ({}),
  logout: async () => {},
  updateProfile: async () => ({}),
  getToken: async () => null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const getToken = useCallback(async (): Promise<string | null> => {
    try {
      return await SecureStore.getItemAsync(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }, []);

  const fetchMe = useCallback(async (token: string): Promise<AuthUser | null> => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data.user ?? null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    (async () => {
      const token = await getToken();
      if (token) {
        const me = await fetchMe(token);
        setUser(me);
      }
      setIsLoading(false);
    })();
  }, [getToken, fetchMe]);

  const signup = useCallback(async (
    email: string,
    password: string,
    displayName: string,
  ): Promise<{ error?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? 'Sign up failed' };
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, data.token);
      setUser(data.user);
      return {};
    } catch {
      return { error: 'Network error — please try again' };
    }
  }, []);

  const signin = useCallback(async (
    email: string,
    password: string,
  ): Promise<{ error?: string }> => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? 'Sign in failed' };
      await SecureStore.setItemAsync(AUTH_TOKEN_KEY, data.token);
      setUser(data.user);
      return {};
    } catch {
      return { error: 'Network error — please try again' };
    }
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (
    updates: { displayName?: string; avatarEmoji?: string },
  ): Promise<{ error?: string }> => {
    try {
      const token = await getToken();
      if (!token) return { error: 'Not authenticated' };
      const res = await fetch(`${API_BASE}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) return { error: data.error ?? 'Update failed' };
      setUser(data.user);
      return {};
    } catch {
      return { error: 'Network error — please try again' };
    }
  }, [getToken]);

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      signup,
      signin,
      logout,
      updateProfile,
      getToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}

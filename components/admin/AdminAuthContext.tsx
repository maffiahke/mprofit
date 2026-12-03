'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AdminSessionUser } from '@/types/admin';

interface AdminAuthContextValue {
  token: string | null;
  admin: AdminSessionUser | null;
  initialized: boolean;
  envConfigured: boolean;
  checkingStatus: boolean;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  setupAdmin: (
    email: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => void;
  refreshStatus: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminSessionUser | null>(null);
  const [initialized, setInitialized] = useState<boolean>(true);
  const [envConfigured, setEnvConfigured] = useState<boolean>(false);
  const [checkingStatus, setCheckingStatus] = useState<boolean>(true);

  const refreshStatus = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/admin/auth/status', {
        headers,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          initialized: boolean;
          envConfigured: boolean;
          authenticated: boolean;
          admin: AdminSessionUser | null;
        };
        setInitialized(Boolean(data.initialized));
        setEnvConfigured(Boolean(data.envConfigured));
        if (!data.authenticated && token) {
          setToken(null);
          setAdmin(null);
        } else if (data.admin) {
          setAdmin(data.admin);
        }
      }
    } catch {
      // Keep current state on transient network failure
    } finally {
      setCheckingStatus(false);
    }
  }, [token]);

  useEffect(() => {
    let active = true;
    const headers: Record<string, string> = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    fetch('/api/admin/auth/status', { headers, cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            initialized: boolean;
            envConfigured: boolean;
            authenticated: boolean;
            admin: AdminSessionUser | null;
          } | null
        ) => {
          if (!active || !data) return;
          setInitialized(Boolean(data.initialized));
          setEnvConfigured(Boolean(data.envConfigured));
          if (!data.authenticated && token) {
            setToken(null);
            setAdmin(null);
          } else if (data.admin) {
            setAdmin(data.admin);
          }
        }
      )
      .catch(() => {
        // Keep current state on transient network failure
      })
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        admin?: AdminSessionUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.admin) {
        return { ok: false as const, error: data.error || 'Authentication failed.' };
      }
      setToken(data.token);
      setAdmin(data.admin);
      setInitialized(true);
      return { ok: true as const };
    } catch {
      return { ok: false as const, error: 'Unable to reach authentication server.' };
    }
  }, []);

  const setupAdmin = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/admin/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        token?: string;
        admin?: AdminSessionUser;
        error?: string;
      };
      if (!res.ok || !data.token || !data.admin) {
        return { ok: false as const, error: data.error || 'Setup failed.' };
      }
      setToken(data.token);
      setAdmin(data.admin);
      setInitialized(true);
      return { ok: true as const };
    } catch {
      return { ok: false as const, error: 'Unable to complete admin setup.' };
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setAdmin(null);
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      token,
      admin,
      initialized,
      envConfigured,
      checkingStatus,
      login,
      setupAdmin,
      logout,
      refreshStatus,
    }),
    [
      token,
      admin,
      initialized,
      envConfigured,
      checkingStatus,
      login,
      setupAdmin,
      logout,
      refreshStatus,
    ]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}

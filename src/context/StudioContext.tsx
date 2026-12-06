import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_STUDIO_DATA } from '../shared/studioSeed';
import type { StudioPublicState } from '../shared/studioTypes';

interface AuthStatus {
  authenticated: boolean;
  needsBootstrap: boolean;
  envPasscodeConfigured: boolean;
}

interface StudioContextValue {
  data: StudioPublicState;
  loading: boolean;
  adminToken: string | null;
  authStatus: AuthStatus;
  refreshPublicData: () => Promise<void>;
  refreshAuthStatus: (tokenOverride?: string | null) => Promise<AuthStatus>;
  loginAdmin: (password: string) => Promise<void>;
  bootstrapAdmin: (password: string) => Promise<void>;
  logoutAdmin: () => void;
  adminFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const initialPublicState: StudioPublicState = {
  siteContent: INITIAL_STUDIO_DATA.siteContent,
  settings: INITIAL_STUDIO_DATA.settings,
  services: INITIAL_STUDIO_DATA.services,
  portfolioCategories: INITIAL_STUDIO_DATA.portfolioCategories,
  portfolioItems: INITIAL_STUDIO_DATA.portfolioItems,
  testimonials: INITIAL_STUDIO_DATA.testimonials,
  faqs: INITIAL_STUDIO_DATA.faqs,
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<StudioPublicState>(initialPublicState);
  const [loading, setLoading] = useState(true);
  // Session token kept strictly in React memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    authenticated: false,
    needsBootstrap: false,
    envPasscodeConfigured: false,
  });

  const refreshPublicData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/bootstrap');
      if (res.ok) {
        const json = (await res.json()) as StudioPublicState;
        setData(json);
      }
    } catch {
      // Fall back cleanly to initial state if offline
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAuthStatus = useCallback(
    async (tokenOverride?: string | null): Promise<AuthStatus> => {
      const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
      const res = await fetch('/api/auth/status', {
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
      });
      if (!res.ok) {
        const fallback: AuthStatus = {
          authenticated: false,
          needsBootstrap: false,
          envPasscodeConfigured: false,
        };
        setAuthStatus(fallback);
        return fallback;
      }
      const status = (await res.json()) as AuthStatus;
      setAuthStatus(status);
      if (!status.authenticated && activeToken) {
        setAdminToken(null);
      }
      return status;
    },
    [adminToken]
  );

  useEffect(() => {
    void refreshPublicData();
    void refreshAuthStatus(null);
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loginAdmin = useCallback(
    async (password: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        throw new Error(json.error || 'Authentication failed.');
      }
      setAdminToken(json.token);
      await refreshAuthStatus(json.token);
    },
    [refreshAuthStatus]
  );

  const bootstrapAdmin = useCallback(
    async (password: string) => {
      const res = await fetch('/api/auth/bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        throw new Error(json.error || 'Setup failed.');
      }
      setAdminToken(json.token);
      await refreshAuthStatus(json.token);
    },
    [refreshAuthStatus]
  );

  const logoutAdmin = useCallback(() => {
    setAdminToken(null);
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
  }, []);

  const adminFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (adminToken) {
        headers.set('Authorization', `Bearer ${adminToken}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        setAdminToken(null);
        setAuthStatus((prev) => ({ ...prev, authenticated: false }));
      }
      return res;
    },
    [adminToken]
  );

  return (
    <StudioContext.Provider
      value={{
        data,
        loading,
        adminToken,
        authStatus,
        refreshPublicData,
        refreshAuthStatus,
        loginAdmin,
        bootstrapAdmin,
        logoutAdmin,
        adminFetch,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used within StudioProvider');
  }
  return ctx;
}

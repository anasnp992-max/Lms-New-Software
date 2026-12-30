'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AiChatMessage,
  AttendanceRecord,
  AuditLogEntry,
  CertificateRecord,
  Classroom,
  CurriculumDay,
  InvoiceRecord,
  Locale,
  PublicUser,
  SchoolTenant,
  StudentLessonProgress,
  TeamInnovationProject,
  UserRole,
  VirtualRobotProject,
  VrMissionProgress,
} from '@/lib/types';
import type { AnalyticsSummary } from '@/lib/domain-rules';

export interface BootstrapPayload {
  user: PublicUser;
  schools: SchoolTenant[];
  classrooms: Classroom[];
  users: PublicUser[];
  curriculum: CurriculumDay[];
  progress: StudentLessonProgress[];
  virtualProjects: VirtualRobotProject[];
  teamProjects: TeamInnovationProject[];
  attendance: AttendanceRecord[];
  certificates: CertificateRecord[];
  invoices: InvoiceRecord[];
  aiChats: AiChatMessage[];
  vrProgress: VrMissionProgress[];
  auditLogs: AuditLogEntry[];
  analytics: AnalyticsSummary;
  leaderboard: {
    id: string;
    name: { ar: string; en: string };
    xp: number;
    badgesCount: number;
    ageLevel: string;
    classId: string;
  }[];
}

interface PlatformContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  token: string | null;
  data: BootstrapPayload | null;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  loginAsRole: (role: UserRole, userId?: string) => Promise<boolean>;
  loginWithCredentials: (email: string, password: string) => Promise<string | null>;
  registerAccount: (payload: {
    nameAr: string;
    nameEn: string;
    email: string;
    password: string;
    role: 'student' | 'teacher' | 'parent';
    schoolId: string;
    ageLevel?: 'level1' | 'level2' | 'level3';
  }) => Promise<string | null>;
  logout: () => void;
  refreshData: () => Promise<void>;
  authedFetch: (url: string, init?: RequestInit) => Promise<Response>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar');
  const [token, setToken] = useState<string | null>(null);
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    }
  }, [locale]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const fetchBootstrap = useCallback(async (activeToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/platform/bootstrap', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to load workspace data');
      }
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to load workspace');
    } finally {
      setLoading(false);
    }
  }, []);

  const loginAsRole = useCallback(
    async (role: UserRole, userId?: string): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'demo_role', role, userId }),
        });
        const body = await res.json();
        if (!res.ok) {
          throw new Error(body.error || 'Could not enter portal');
        }
        setToken(body.token);
        await fetchBootstrap(body.token);
        return true;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Sign-in failed');
        setLoading(false);
        return false;
      }
    },
    [fetchBootstrap]
  );

  const loginWithCredentials = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'credentials', email, password }),
        });
        const body = await res.json();
        if (!res.ok) {
          setLoading(false);
          return body.error || 'Invalid credentials';
        }
        setToken(body.token);
        await fetchBootstrap(body.token);
        return null;
      } catch (e) {
        setLoading(false);
        return e instanceof Error ? e.message : 'Sign-in failed';
      }
    },
    [fetchBootstrap]
  );

  const registerAccount = useCallback(
    async (payload: {
      nameAr: string;
      nameEn: string;
      email: string;
      password: string;
      role: 'student' | 'teacher' | 'parent';
      schoolId: string;
      ageLevel?: 'level1' | 'level2' | 'level3';
    }): Promise<string | null> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const body = await res.json();
        if (!res.ok) {
          setLoading(false);
          return body.error || 'Registration failed';
        }
        setToken(body.token);
        await fetchBootstrap(body.token);
        return null;
      } catch (e) {
        setLoading(false);
        return e instanceof Error ? e.message : 'Registration failed';
      }
    },
    [fetchBootstrap]
  );

  const logout = useCallback(() => {
    setToken(null);
    setData(null);
    setError(null);
  }, []);

  const refreshData = useCallback(async () => {
    if (!token) return;
    await fetchBootstrap(token);
  }, [token, fetchBootstrap]);

  const authedFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      if (!token) {
        throw new Error('Session required');
      }
      const headers = new Headers(init.headers);
      headers.set('Authorization', `Bearer ${token}`);
      if (typeof init.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...init, headers });
    },
    [token]
  );

  // Support ?autostart=1 or ?role=student|teacher|parent|school_admin|super_admin for rapid testing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const langParam = params.get('lang');
    if (langParam === 'en' || langParam === 'ar') {
      void Promise.resolve().then(() => setLocaleState(langParam));
    }
    const roleParam = params.get('role') as UserRole | null;
    const autostart = params.get('autostart');
    if (
      roleParam &&
      ['student', 'teacher', 'parent', 'school_admin', 'super_admin'].includes(roleParam)
    ) {
      void Promise.resolve().then(() => loginAsRole(roleParam));
    } else if (autostart === '1') {
      void Promise.resolve().then(() => loginAsRole('student'));
    }
  }, [loginAsRole]);

  const value = useMemo<PlatformContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      token,
      data,
      loading,
      error,
      clearError: () => setError(null),
      loginAsRole,
      loginWithCredentials,
      registerAccount,
      logout,
      refreshData,
      authedFetch,
    }),
    [
      locale,
      setLocale,
      toggleLocale,
      token,
      data,
      loading,
      error,
      loginAsRole,
      loginWithCredentials,
      registerAccount,
      logout,
      refreshData,
      authedFetch,
    ]
  );

  return (
    <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}

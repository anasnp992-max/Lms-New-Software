'use client';

import React from 'react';
import { motion } from 'motion/react';
import {
  Building2,
  Cpu,
  Globe,
  GraduationCap,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { ROLE_LABELS, UI_COPY, t } from '@/lib/i18n';
import type { UserRole } from '@/lib/types';
import { usePlatform } from './PlatformContext';

const StudentPortal = dynamic(() => import('./StudentPortal'), { ssr: false });
const TeacherDashboard = dynamic(() => import('./TeacherDashboard'), { ssr: false });
const ParentDashboard = dynamic(() => import('./ParentDashboard'), { ssr: false });
const SchoolAdminDashboard = dynamic(() => import('./SchoolAdminDashboard'), { ssr: false });
const SuperAdminDashboard = dynamic(() => import('./SuperAdminDashboard'), { ssr: false });

const ROLE_ORDER: {
  role: UserRole;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { role: 'student', icon: Sparkles },
  { role: 'teacher', icon: GraduationCap },
  { role: 'parent', icon: Users },
  { role: 'school_admin', icon: Building2 },
  { role: 'super_admin', icon: ShieldCheck },
];

export default function PortalShell() {
  const {
    locale,
    toggleLocale,
    data,
    loading,
    error,
    clearError,
    loginAsRole,
    logout,
    refreshData,
  } = usePlatform();

  const isAr = locale === 'ar';

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F0F6FF] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-[#0F1F4B] text-[#FACC15] flex items-center justify-center mx-auto mb-4">
            <Cpu className="w-6 h-6" />
          </div>
          {error ? (
            <>
              <p className="text-lg font-bold text-red-700">
                {isAr ? 'تعذّر تحميل جلسة البوابة' : 'Could not load workspace session'}
              </p>
              <p className="text-sm text-slate-600 mt-1">{error}</p>
              <div className="mt-5 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void refreshData()}
                  className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-bold hover:bg-[#0F1F4B] cursor-pointer"
                >
                  {isAr ? 'إعادة المحاولة' : 'Retry'}
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  {isAr ? 'العودة للرئيسية' : 'Return Home'}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-[#0F1F4B]">
                {isAr ? 'جارٍ تحميل بوابة فينتريك التعليمية...' : 'Loading Fyntric Learning Workspace...'}
              </p>
              <p className="text-sm text-slate-600 mt-1">
                {isAr
                  ? 'يتم التحقق من صلاحيات المدرسة وتهيئة البيانات الثنائية اللغة.'
                  : 'Verifying tenant access and hydrating bilingual workspace data.'}
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  const activeSchool = data.schools.find((s) => s.id === data.user.schoolId) ?? data.schools[0];

  const renderActivePortal = () => {
    switch (data.user.role) {
      case 'student':
        return <StudentPortal />;
      case 'teacher':
        return <TeacherDashboard />;
      case 'parent':
        return <ParentDashboard />;
      case 'school_admin':
        return <SchoolAdminDashboard />;
      case 'super_admin':
        return <SuperAdminDashboard />;
      default:
        return <StudentPortal />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F6FF] text-slate-900 flex flex-col">
      {/* Workspace Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand & Active Tenant */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F1F4B] text-[#FACC15] flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-[#0F1F4B] text-sm sm:text-base truncate">
                  {t(UI_COPY.brandName, locale)}
                </span>
                <span className="hidden md:inline text-slate-300">·</span>
                <span className="hidden md:inline text-xs font-semibold text-[#1D4ED8] truncate">
                  {t(ROLE_LABELS[data.user.role], locale)}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                {data.user.role === 'super_admin'
                  ? isAr
                    ? 'إدارة متعددة المدارس · مصر والخليج'
                    : 'Multi-Tenant SaaS · Egypt & GCC'
                  : activeSchool
                    ? `${t(activeSchool.name, locale)} · ${activeSchool.country}`
                    : t(UI_COPY.companyFull, locale)}
              </p>
            </div>
          </div>

          {/* Global Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden lg:flex flex-col text-end me-1">
              <span className="text-xs font-bold text-[#0F1F4B] leading-tight">
                {t(data.user.name, locale)}
              </span>
              <span className="text-[11px] text-slate-500 leading-tight">{data.user.email}</span>
            </div>

            <button
              type="button"
              onClick={() => void refreshData()}
              disabled={loading}
              aria-label={isAr ? 'تحديث البيانات' : 'Refresh data'}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:text-[#1D4ED8] hover:border-blue-200 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              data-testid="toggle-lang"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#0F1F4B] hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t(UI_COPY.switchLang, locale)}</span>
            </button>

            <button
              type="button"
              data-testid="sign-out-btn"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1F4B] text-white text-xs font-bold hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t(UI_COPY.signOut, locale)}</span>
            </button>
          </div>
        </div>

        {/* Role Portal Switcher Bar */}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0 me-1">
              {isAr ? 'البوابات:' : 'Portals:'}
            </span>
            {ROLE_ORDER.map(({ role, icon: Icon }) => {
              const active = data.user.role === role;
              return (
                <button
                  key={role}
                  type="button"
                  data-testid={`switch-role-${role}`}
                  onClick={() => void loginAsRole(role)}
                  disabled={loading && !active}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#1D4ED8]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(ROLE_LABELS[role], locale)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4 print:hidden">
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3">
            <span className="font-medium">{error}</span>
            <button
              type="button"
              onClick={clearError}
              className="p-1 text-red-600 hover:text-red-900 cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Portal Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <motion.div
          key={data.user.role}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {renderActivePortal()}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-8 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {t(UI_COPY.companyFull, locale)} · {t(UI_COPY.brandName, locale)}
          </span>
          <span>
            {isAr
              ? 'منصة تعليمية آمنة للأطفال (7–12 عاماً) · عزل كامل لبيانات المدارس'
              : 'Child-Safe Bilingual Robotics EdTech (Ages 7–12) · Tenant-Isolated SaaS'}
          </span>
        </div>
      </footer>
    </div>
  );
}

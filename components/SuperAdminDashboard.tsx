'use client';

import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Building2,
  CreditCard,
  FileEdit,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { t } from '@/lib/i18n';
import type { SchoolTenant } from '@/lib/types';
import { resolveVideoLesson } from '@/lib/video-lessons-data';
import { usePlatform } from './PlatformContext';

type SuperTab = 'tenants' | 'cms' | 'billing' | 'audit';

export default function SuperAdminDashboard() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [tab, setTab] = useState<SuperTab>('tenants');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // New school tenant form
  const [schoolNameAr, setSchoolNameAr] = useState('');
  const [schoolNameEn, setSchoolNameEn] = useState('');
  const [country, setCountry] = useState<SchoolTenant['country']>('EG');
  const [cityAr, setCityAr] = useState('');
  const [cityEn, setCityEn] = useState('');
  const [monthlyFee, setMonthlyFee] = useState(35000);

  // Bilingual CMS editor state
  const [cmsDay, setCmsDay] = useState(1);
  const currentCmsLesson =
    data?.curriculum.find((c) => c.day === cmsDay) ?? data?.curriculum[0];
  const [cmsTitleAr, setCmsTitleAr] = useState(currentCmsLesson?.title.ar ?? '');
  const [cmsTitleEn, setCmsTitleEn] = useState(currentCmsLesson?.title.en ?? '');
  const [cmsSubAr, setCmsSubAr] = useState(currentCmsLesson?.subtitle.ar ?? '');
  const [cmsSubEn, setCmsSubEn] = useState(currentCmsLesson?.subtitle.en ?? '');
  const [cmsIntroAr, setCmsIntroAr] = useState(currentCmsLesson?.introduction.level1.ar ?? '');
  const [cmsIntroEn, setCmsIntroEn] = useState(currentCmsLesson?.introduction.level1.en ?? '');
  const currentCmsVideo = currentCmsLesson ? resolveVideoLesson(currentCmsLesson) : null;
  const [cmsXp, setCmsXp] = useState(currentCmsLesson?.xpReward ?? 120);
  const [cmsPublished, setCmsPublished] = useState(currentCmsLesson?.published ?? true);
  const [cmsVideoTitleAr, setCmsVideoTitleAr] = useState(currentCmsVideo?.title.ar ?? '');
  const [cmsVideoTitleEn, setCmsVideoTitleEn] = useState(currentCmsVideo?.title.en ?? '');
  const [cmsVideoUrl, setCmsVideoUrl] = useState(currentCmsVideo?.externalVideoUrl ?? '');

  if (!data) return null;

  function loadCmsDay(dayNum: number) {
    setCmsDay(dayNum);
    const l = data!.curriculum.find((c) => c.day === dayNum);
    if (!l) return;
    const vid = resolveVideoLesson(l);
    setCmsTitleAr(l.title.ar);
    setCmsTitleEn(l.title.en);
    setCmsSubAr(l.subtitle.ar);
    setCmsSubEn(l.subtitle.en);
    setCmsIntroAr(l.introduction.level1.ar);
    setCmsIntroEn(l.introduction.level1.en);
    setCmsXp(l.xpReward);
    setCmsPublished(l.published);
    setCmsVideoTitleAr(vid.title.ar);
    setCmsVideoTitleEn(vid.title.en);
    setCmsVideoUrl(vid.externalVideoUrl ?? '');
  }

  async function handleRegisterSchool(e: React.FormEvent) {
    e.preventDefault();
    if (!schoolNameAr.trim() || !schoolNameEn.trim() || !cityAr.trim() || !cityEn.trim()) {
      setNotice(isAr ? 'يرجى إدخال اسم المدرسة والمدينة باللغتين.' : 'Please complete school name and city in both languages.');
      return;
    }
    setBusy(true);
    setNotice(null);
    const currencyMap: Record<SchoolTenant['country'], SchoolTenant['currency']> = {
      EG: 'EGP',
      SA: 'SAR',
      AE: 'AED',
      QA: 'USD',
      KW: 'USD',
      BH: 'USD',
      OM: 'USD',
    };
    try {
      const res = await authedFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'register_school',
          nameAr: schoolNameAr.trim(),
          nameEn: schoolNameEn.trim(),
          country,
          cityAr: cityAr.trim(),
          cityEn: cityEn.trim(),
          plan: country === 'EG' ? 'school_annual' : 'enterprise_gcc',
          billingCycle: 'annual',
          currency: currencyMap[country],
          monthlyFee,
          maxStudents: 300,
        }),
      });
      if (res.ok) {
        setNotice(isAr ? 'تم تسجيل المدرسة وتفعيلها بنجاح.' : 'New school tenant registered and activated.');
        setSchoolNameAr('');
        setSchoolNameEn('');
        setCityAr('');
        setCityEn('');
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSchoolStatus(
    schoolId: string,
    status: 'active' | 'pending' | 'suspended'
  ) {
    setBusy(true);
    try {
      await authedFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'update_school_status', schoolId, status }),
      });
      setNotice(isAr ? 'تم تحديث حالة الاشتراك للمدرسة.' : 'Updated tenant subscription status.');
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveCms(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'update_cms_lesson',
          day: cmsDay,
          titleAr: cmsTitleAr,
          titleEn: cmsTitleEn,
          subtitleAr: cmsSubAr,
          subtitleEn: cmsSubEn,
          introLevel1Ar: cmsIntroAr,
          introLevel1En: cmsIntroEn,
          xpReward: cmsXp,
          published: cmsPublished,
          videoTitleAr: cmsVideoTitleAr,
          videoTitleEn: cmsVideoTitleEn,
          videoUrl: cmsVideoUrl,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setNotice(
          isAr
            ? `تم نشر تحديثات المحتوى والدرس المرئي لليوم ${cmsDay} فوراً!`
            : `Published bilingual CMS & video lesson updates for Day ${cmsDay}!`
        );
        await refreshData();
      } else {
        setNotice(body.error || (isAr ? 'تعذّر حفظ تعديلات الدرس.' : 'Failed to save lesson updates.'));
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateInvoice(schoolId: string) {
    setBusy(true);
    try {
      await authedFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'generate_invoice',
          schoolId,
          periodLabelAr: 'يناير 2027 · اشتراك المنصة الشهري',
          periodLabelEn: 'Jan 2027 · Platform Subscription',
        }),
      });
      setNotice(isAr ? 'تم إصدار فاتورة جديدة بنجاح.' : 'Generated new tenant invoice.');
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  const tenantChartData = data.schools.map((s) => ({
    name: isAr ? s.name.ar.slice(0, 16) : s.name.en.slice(0, 16),
    students: data.users.filter((u) => u.schoolId === s.id && u.role === 'student').length,
    projects:
      data.virtualProjects.filter((p) => p.schoolId === s.id).length +
      data.teamProjects.filter((p) => p.schoolId === s.id).length,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F1F4B]">
          {isAr ? 'مركز إدارة منصة فينتريك (Super Admin SaaS)' : 'Fyntric Platform Super Admin Console'}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {isAr
            ? 'إدارة المدارس متعددة المستأجرين في مصر ودول الخليج · نظام CMS ثنائي اللغة · الاشتراكات وسجل الأمان'
            : 'Multi-tenant Egypt & GCC schools · Bilingual CMS · Subscriptions & Security Audit Logs'}
        </p>
      </div>

      {/* Global SaaS KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: isAr ? 'إجمالي المدارس' : 'Total Schools', val: String(data.analytics.totalSchools) },
          { label: isAr ? 'إجمالي الطلاب' : 'Total Students', val: String(data.analytics.totalStudents) },
          { label: isAr ? 'إجمالي المعلمين' : 'Total Teachers', val: String(data.analytics.totalTeachers) },
          { label: isAr ? 'المشاريع المنجزة' : 'Projects Built', val: String(data.analytics.totalProjects) },
          {
            label: isAr ? 'الإيراد الشهري (USD)' : 'Monthly ARR Equiv.',
            val: `$${data.analytics.monthlyRevenueUsdEquiv.toLocaleString()}`,
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold font-mono-tabular text-[#1D4ED8]">{kpi.val}</div>
            <div className="text-xs font-semibold text-slate-600 mt-1">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'tenants', label: isAr ? 'المدارس والمستأجرون' : 'Schools & Tenants', icon: Building2 },
          { id: 'cms', label: isAr ? 'نظام المحتوى CMS' : 'Bilingual CMS', icon: FileEdit },
          { id: 'billing', label: isAr ? 'الاشتراكات والفواتير' : 'Subscriptions & Invoices', icon: CreditCard },
          { id: 'audit', label: isAr ? 'سجل التدقيق الأمني' : 'Security Audit Logs', icon: ShieldCheck },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as SuperTab)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[#0F1F4B] text-white border-[#0F1F4B]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#1D4ED8]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="p-3.5 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F1F4B]">
          {notice}
        </div>
      )}

      {tab === 'tenants' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                    <tr>
                      <th className="text-start px-5 py-3 font-semibold">{isAr ? 'المدرسة' : 'School Tenant'}</th>
                      <th className="text-start px-5 py-3 font-semibold">{isAr ? 'البوابة والخطة' : 'Plan & Gateway'}</th>
                      <th className="text-start px-5 py-3 font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                      <th className="text-end px-5 py-3 font-semibold">{isAr ? 'تحكم' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.schools.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <div className="font-bold text-[#0F1F4B]">{t(s.name, locale)}</div>
                          <div className="text-xs text-slate-500">{t(s.city, locale)}</div>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-700 font-mono-tabular">
                          <div>{s.plan}</div>
                          <div className="text-slate-500">{s.paymentGateway}</div>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-bold">
                          <span
                            className={
                              s.status === 'active'
                                ? 'text-emerald-700'
                                : s.status === 'pending'
                                  ? 'text-amber-700'
                                  : 'text-red-700'
                            }
                          >
                            {s.status.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-end">
                          {s.status !== 'active' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleSchoolStatus(s.id, 'active')}
                              className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
                            >
                              {isAr ? 'اعتماد وتفعيل' : 'Approve'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleSchoolStatus(s.id, 'suspended')}
                              className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                            >
                              {isAr ? 'إيقاف مؤقت' : 'Suspend'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="text-sm font-bold text-[#0F1F4B] mb-4">
                {isAr ? 'مقارنة الطلاب والمشاريع حسب المدرسة' : 'Students & Projects Across Tenants'}
              </h2>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tenantChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="students" name={isAr ? 'الطلاب' : 'Students'} fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="projects" name={isAr ? 'المشاريع' : 'Projects'} fill="#EAB308" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Register New School Form */}
          <form
            onSubmit={handleRegisterSchool}
            className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-3 h-fit"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-bold text-[#0F1F4B]">
                {isAr ? 'تسجيل مدرسة جديدة (Tenant)' : 'Register New School Tenant'}
              </h2>
              <Plus className="w-4 h-4 text-[#1D4ED8]" />
            </div>
            <input
              type="text"
              aria-label="School name Arabic"
              value={schoolNameAr}
              onChange={(e) => setSchoolNameAr(e.target.value)}
              placeholder={isAr ? 'اسم المدرسة بالعربية' : 'School Name (Arabic)'}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <input
              type="text"
              aria-label="School name English"
              value={schoolNameEn}
              onChange={(e) => setSchoolNameEn(e.target.value)}
              placeholder={isAr ? 'اسم المدرسة بالإنجليزية' : 'School Name (English)'}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <select
              aria-label="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value as SchoolTenant['country'])}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
            >
              <option value="EG">Egypt (EGP · Paymob)</option>
              <option value="SA">Saudi Arabia (SAR · Moyasar)</option>
              <option value="AE">UAE (AED · Telr GCC)</option>
              <option value="QA">Qatar (USD · Telr GCC)</option>
              <option value="KW">Kuwait (USD · Telr GCC)</option>
            </select>
            <input
              type="text"
              aria-label="City Arabic"
              value={cityAr}
              onChange={(e) => setCityAr(e.target.value)}
              placeholder={isAr ? 'المدينة بالعربية' : 'City (Arabic)'}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <input
              type="text"
              aria-label="City English"
              value={cityEn}
              onChange={(e) => setCityEn(e.target.value)}
              placeholder={isAr ? 'المدينة بالإنجليزية' : 'City (English)'}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
            <input
              type="number"
              aria-label="Monthly fee"
              value={monthlyFee}
              onChange={(e) => setMonthlyFee(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono-tabular border border-slate-300 rounded-xl"
            />
            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
            >
              {isAr ? 'إنشاء وتفعيل المدرسة' : 'Provision School Tenant'}
            </button>
          </form>
        </div>
      )}

      {tab === 'cms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-[#0F1F4B] px-2 pb-2 border-b border-slate-100">
              {isAr ? 'أيام المنهج (بدون برمجة)' : 'Curriculum Days (No-Code CMS)'}
            </h2>
            {data.curriculum.map((d) => (
              <button
                key={d.day}
                type="button"
                onClick={() => loadCmsDay(d.day)}
                className={`w-full text-start p-3 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                  cmsDay === d.day
                    ? 'bg-[#1D4ED8] text-white'
                    : 'bg-[#F8FAFC] text-[#0F1F4B] hover:bg-[#F0F6FF]'
                }`}
              >
                <span className="font-mono-tabular">Day {d.day} · </span>
                {t(d.title, locale)}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSaveCms}
            className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? `تحرير محتوى اليوم ${cmsDay} (العربية والإنجليزية)` : `Edit Day ${cmsDay} Bilingual Content`}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-title-ar" className="block text-xs font-bold text-slate-700 mb-1">
                  Title (Arabic)
                </label>
                <input
                  id="cms-title-ar"
                  type="text"
                  value={cmsTitleAr}
                  onChange={(e) => setCmsTitleAr(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label htmlFor="cms-title-en" className="block text-xs font-bold text-slate-700 mb-1">
                  Title (English)
                </label>
                <input
                  id="cms-title-en"
                  type="text"
                  value={cmsTitleEn}
                  onChange={(e) => setCmsTitleEn(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-sub-ar" className="block text-xs font-bold text-slate-700 mb-1">
                  Subtitle (Arabic)
                </label>
                <input
                  id="cms-sub-ar"
                  type="text"
                  value={cmsSubAr}
                  onChange={(e) => setCmsSubAr(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label htmlFor="cms-sub-en" className="block text-xs font-bold text-slate-700 mb-1">
                  Subtitle (English)
                </label>
                <input
                  id="cms-sub-en"
                  type="text"
                  value={cmsSubEn}
                  onChange={(e) => setCmsSubEn(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cms-intro-ar" className="block text-xs font-bold text-slate-700 mb-1">
                  Intro (Arabic)
                </label>
                <textarea
                  id="cms-intro-ar"
                  rows={3}
                  value={cmsIntroAr}
                  onChange={(e) => setCmsIntroAr(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label htmlFor="cms-intro-en" className="block text-xs font-bold text-slate-700 mb-1">
                  Intro (English)
                </label>
                <textarea
                  id="cms-intro-en"
                  rows={3}
                  value={cmsIntroEn}
                  onChange={(e) => setCmsIntroEn(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
            </div>

            {/* LMS Video Lesson Settings */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <h3 className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                {isAr ? 'إعدادات الدرس المرئي (LMS Video Lesson)' : 'LMS Video Lesson Settings'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cms-vid-ar" className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'عنوان الفيديو (عربي)' : 'Video Title (Arabic)'}
                  </label>
                  <input
                    id="cms-vid-ar"
                    type="text"
                    value={cmsVideoTitleAr}
                    onChange={(e) => setCmsVideoTitleAr(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="cms-vid-en" className="block text-xs font-bold text-slate-700 mb-1">
                    {isAr ? 'عنوان الفيديو (إنجليزي)' : 'Video Title (English)'}
                  </label>
                  <input
                    id="cms-vid-en"
                    type="text"
                    value={cmsVideoTitleEn}
                    onChange={(e) => setCmsVideoTitleEn(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="cms-vid-url" className="block text-xs font-bold text-slate-700 mb-1">
                  {isAr
                    ? 'رابط فيديو خارجي اختياري (YouTube أو Vimeo أو MP4 عبر HTTPS)'
                    : 'Optional External LMS Video URL (HTTPS YouTube, Vimeo, or MP4)'}
                </label>
                <input
                  id="cms-vid-url"
                  type="url"
                  value={cmsVideoUrl}
                  onChange={(e) => setCmsVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://.../lesson.mp4"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {isAr
                    ? 'اتركه فارغاً لتشغيل الدرس المرئي التفاعلي المدمج بالفصول والترجمة العربية والإنجليزية.'
                    : 'Leave blank to use the built-in interactive bilingual chaptered LMS video studio.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-4">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
                  <span>XP:</span>
                  <input
                    type="number"
                    min={50}
                    max={500}
                    value={cmsXp}
                    onChange={(e) => setCmsXp(Number(e.target.value))}
                    className="w-24 px-3 py-1.5 font-mono-tabular border border-slate-300 rounded-lg"
                  />
                </label>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsPublished}
                    onChange={(e) => setCmsPublished(e.target.checked)}
                    className="accent-[#1D4ED8] w-4 h-4"
                  />
                  <span>{isAr ? 'منشور للطلاب' : 'Published'}</span>
                </label>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-6 py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
              >
                {isAr ? 'حفظ ونشر التعديلات' : 'Save & Publish Lesson'}
              </button>
            </div>
          </form>
        </div>
      )}

      {tab === 'billing' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'الاشتراكات والفواتير (بوابات مصر والخليج القابلة للتخصيص)' : 'Subscriptions & Invoices (Configurable Egypt & GCC Gateways)'}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {data.schools.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGenerateInvoice(s.id)}
                  className="px-3 py-1.5 text-xs font-bold text-[#0F1F4B] bg-[#F0F6FF] hover:bg-[#E0ECFF] rounded-lg cursor-pointer"
                >
                  + {isAr ? 'فاتورة' : 'Invoice'}: {s.country}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="text-start px-4 py-3 font-semibold">{isAr ? 'رقم الفاتورة' : 'Invoice #'}</th>
                  <th className="text-start px-4 py-3 font-semibold">{isAr ? 'المدرسة' : 'School'}</th>
                  <th className="text-start px-4 py-3 font-semibold">{isAr ? 'الفترة' : 'Period'}</th>
                  <th className="text-end px-4 py-3 font-semibold">{isAr ? 'المبلغ' : 'Amount'}</th>
                  <th className="text-end px-4 py-3 font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="px-4 py-3 font-mono-tabular font-bold text-[#0F1F4B]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                      {t(inv.schoolName, locale)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {t(inv.periodLabel, locale)}
                    </td>
                    <td className="px-4 py-3 text-end font-mono-tabular font-bold text-[#1D4ED8]">
                      {inv.amount.toLocaleString()} {inv.currency}
                    </td>
                    <td className="px-4 py-3 text-end text-xs font-bold">
                      <span className={inv.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'}>
                        {inv.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-bold text-[#0F1F4B] mb-2">
            {isAr ? 'سجل التدقيق الأمني وأحداث النظام' : 'Platform Security & Compliance Audit Log'}
          </h2>
          {data.auditLogs.map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F8FAFC] border border-slate-100 text-xs"
            >
              <div>
                <span className="font-mono-tabular font-bold text-[#1D4ED8]">{log.action}</span>
                <span className="mx-2 text-slate-400">·</span>
                <span className="text-slate-700">{log.details}</span>
              </div>
              <span className="font-mono-tabular text-slate-500">
                {log.actorRole} · {log.createdAt.slice(0, 16).replace('T', ' ')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

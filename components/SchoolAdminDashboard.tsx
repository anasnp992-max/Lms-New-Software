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
import { Building2, Download, Plus, ShieldCheck } from 'lucide-react';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import type { AgeLevel } from '@/lib/types';
import CertificateStudio from './CertificateStudio';
import { usePlatform } from './PlatformContext';

export default function SchoolAdminDashboard() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [memberRole, setMemberRole] = useState<'student' | 'teacher'>('student');
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [email, setEmail] = useState('');
  const [ageLevel, setAgeLevel] = useState<AgeLevel>('level2');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (!data) return null;

  const school = data.schools[0];
  const students = data.users.filter((u) => u.role === 'student');
  const teachers = data.users.filter((u) => u.role === 'teacher');

  const chartData = students.map((s) => ({
    name: isAr ? s.name.ar.split(' ')[0] : s.name.en.split(' ')[0],
    xp: s.xp,
    days: data.progress.filter((p) => p.studentId === s.id && p.lessonCompleted).length * 100,
  }));

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!school || !nameAr.trim() || !nameEn.trim() || !email.trim()) {
      setNotice(
        isAr ? 'يرجى إكمال الاسم والبريد الإلكتروني.' : 'Please complete all member fields.'
      );
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const res = await authedFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'add_school_member',
          schoolId: school.id,
          role: memberRole,
          nameAr: nameAr.trim(),
          nameEn: nameEn.trim(),
          email: email.trim(),
          ageLevel: memberRole === 'student' ? ageLevel : undefined,
          classId: memberRole === 'student' ? data!.classrooms[0]?.id : undefined,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setNotice(body.error || 'Could not add member.');
      } else {
        setNotice(
          isAr
            ? `تمت إضافة ${memberRole === 'student' ? 'الطالب' : 'المعلم'} بنجاح داخل نطاق المدرسة.`
            : `Added new ${memberRole} to your isolated school tenant.`
        );
        setNameAr('');
        setNameEn('');
        setEmail('');
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  function exportSchoolReport() {
    if (!school) return;
    const csv = [
      ['School', 'Students', 'Teachers', 'Classes', 'Attendance Rate', 'Lesson Completion'],
      [
        school.name.en,
        String(students.length),
        String(teachers.length),
        String(data!.classrooms.length),
        `${data!.analytics.attendanceRate}%`,
        `${data!.analytics.avgLessonCompletion}%`,
      ],
    ]
      .map((r) => r.join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${school.id}-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#0F1F4B] text-white flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F1F4B]">
              {school ? t(school.name, locale) : isAr ? 'إدارة المدرسة' : 'School Administration'}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span>{school ? t(school.city, locale) : ''}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isAr ? 'بيانات معزولة تماماً للمدرسة (Tenant Isolation)' : 'Strict Tenant-Isolated Workspace'}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={exportSchoolReport}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#0F1F4B] bg-[#F0F6FF] hover:bg-[#E0ECFF] rounded-xl cursor-pointer"
        >
          <Download className="w-4 h-4 text-[#1D4ED8]" />
          <span>{isAr ? 'تحميل تقرير المدرسة' : 'Download School Report'}</span>
        </button>
      </div>

      {/* School KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: isAr ? 'الطلاب' : 'Students', val: String(students.length) },
          { label: isAr ? 'المعلمون' : 'Teachers', val: String(teachers.length) },
          { label: isAr ? 'الفصول النشطة' : 'Active Classes', val: String(data.classrooms.length) },
          { label: isAr ? 'متوسط الحضور' : 'Attendance', val: `${data.analytics.attendanceRate}%` },
          { label: isAr ? 'الشهادات الصادرة' : 'Certificates', val: String(data.certificates.length) },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold font-mono-tabular text-[#1D4ED8]">{kpi.val}</div>
            <div className="text-xs font-semibold text-slate-600 mt-1">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Student Performance Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-[#0F1F4B] mb-4">
            {isAr ? 'توزيع نقاط الخبرة والتقدم بالمدرسة' : 'School Student XP Distribution'}
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="xp" name="XP" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Add School Member Form */}
        <form
          onSubmit={handleAddMember}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-3"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-[#0F1F4B]">
              {isAr ? 'إضافة طالب أو معلم للمدرسة' : 'Add Student or Teacher'}
            </h2>
            <Plus className="w-4 h-4 text-[#1D4ED8]" />
          </div>

          {notice && (
            <div className="p-3 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] text-xs font-semibold text-[#0F1F4B]">
              {notice}
            </div>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMemberRole('student')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                memberRole === 'student' ? 'bg-white text-[#0F1F4B] shadow-sm' : 'text-slate-600'
              }`}
            >
              {isAr ? 'طالب' : 'Student'}
            </button>
            <button
              type="button"
              onClick={() => setMemberRole('teacher')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                memberRole === 'teacher' ? 'bg-white text-[#0F1F4B] shadow-sm' : 'text-slate-600'
              }`}
            >
              {isAr ? 'معلم' : 'Teacher'}
            </button>
          </div>

          <input
            type="text"
            aria-label="Arabic full name"
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            placeholder={isAr ? 'الاسم بالعربية' : 'Arabic Full Name'}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
          <input
            type="text"
            aria-label="English full name"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder={isAr ? 'الاسم بالإنجليزية' : 'English Full Name'}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
          <input
            type="email"
            aria-label="Member email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="member@school.edu"
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />

          {memberRole === 'student' && (
            <select
              aria-label="Student age track"
              value={ageLevel}
              onChange={(e) => setAgeLevel(e.target.value as AgeLevel)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
            >
              {(['level1', 'level2', 'level3'] as AgeLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {t(AGE_LEVEL_INFO[lvl].ageRange, locale)} · {t(AGE_LEVEL_INFO[lvl].name, locale)}
                </option>
              ))}
            </select>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer disabled:opacity-60"
          >
            {isAr ? 'حفظ وإضافة للحساب المدرسي' : 'Add to School Roster'}
          </button>
        </form>
      </div>

      {/* School Certificates */}
      <CertificateStudio certificates={data.certificates} allowClaim={false} />
    </div>
  );
}

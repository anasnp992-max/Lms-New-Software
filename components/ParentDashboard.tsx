'use client';

import React, { useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  ShieldCheck,
  Star,
  UserCheck,
} from 'lucide-react';
import { BADGE_CATALOG } from '@/lib/curriculum-data';
import { calculateXpAndRank, computeStudentPillarScores } from '@/lib/domain-rules';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import CertificateStudio from './CertificateStudio';
import { usePlatform } from './PlatformContext';

export default function ParentDashboard() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';
  const [updatingConsent, setUpdatingConsent] = useState(false);

  if (!data) return null;

  const child =
    data.users.find((u) => u.id === data.user.childUserId) ??
    data.users.find((u) => u.role === 'student');

  if (!child) return null;

  const rank = calculateXpAndRank(child.xp);
  const pillars = computeStudentPillarScores(
    data.progress,
    data.virtualProjects,
    data.teamProjects,
    data.vrProgress.filter((v) => v.studentId === child.id)
  );
  const presentDays = data.attendance.filter((a) => a.status !== 'absent').length;

  async function toggleAiConsent() {
    setUpdatingConsent(true);
    try {
      await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({
          action: 'toggle_parent_consent',
          studentId: child!.id,
          approved: !child!.parentConsentApproved,
        }),
      });
      await refreshData();
    } finally {
      setUpdatingConsent(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Child Profile & Parent Consent Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F0F6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">
              {isAr ? 'ملف الطالب المتابَع' : 'Monitored Student Profile'} ·{' '}
              {t(AGE_LEVEL_INFO[child.ageLevel ?? 'level2'].ageRange, locale)}
            </div>
            <h1 className="text-xl font-bold text-[#0F1F4B]">{t(child.name, locale)}</h1>
            <div className="text-xs text-[#1D4ED8] font-semibold mt-0.5">
              {t(rank.title, locale)} · <span className="font-mono-tabular">{child.xp} XP</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#0F1F4B]">
                {isAr ? 'موافقة ولي الأمر للمحادثة الصوتية AI' : 'Parent Consent for AI Voice Tutor'}
              </div>
              <div className="text-[11px] text-slate-500">
                {child.parentConsentApproved
                  ? isAr
                    ? 'مفعّل وفق ضوابط أمان الأطفال'
                    : 'Active with Child-Safe Guardrails'
                  : isAr
                    ? 'متوقف مؤقتاً بواسطة ولي الأمر'
                    : 'Paused by Parent'}
              </div>
            </div>
            <button
              type="button"
              disabled={updatingConsent}
              onClick={() => void toggleAiConsent()}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                child.parentConsentApproved
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-200 text-slate-800'
              }`}
            >
              {child.parentConsentApproved
                ? isAr
                  ? 'مفعّل'
                  : 'Enabled'
                : isAr
                  ? 'موقوف'
                  : 'Paused'}
            </button>
          </div>
        </div>
      </div>

      {/* 4-Pillar Progress Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isAr ? 'تقدم الذكاء الاصطناعي' : 'AI Learning Progress', val: pillars.ai },
          { label: isAr ? 'تقدم الروبوتات والحساسات' : 'Robotics Progress', val: pillars.robotics },
          { label: isAr ? 'الإبداع وتصميم الروبوت' : 'Creativity Progress', val: pillars.creativity },
          { label: isAr ? 'العمل الجماعي والمشاريع' : 'Teamwork Progress', val: pillars.teamwork },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-bold text-[#0F1F4B] mb-2">
              <span>{item.label}</span>
              <span className="font-mono-tabular text-[#1D4ED8]">{item.val}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1D4ED8] rounded-full"
                style={{ width: `${item.val}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Attendance, Badges & Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#0F1F4B] flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#1D4ED8]" />
                <span>{isAr ? 'سجل الحضور والمتابعة' : 'Attendance Tracking'}</span>
              </h2>
              <span className="text-xs font-mono-tabular font-bold text-emerald-700">
                {presentDays}/{data.attendance.length}
              </span>
            </div>
            <div className="space-y-2">
              {data.attendance.map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-100"
                >
                  <span className="font-mono-tabular text-slate-600">{rec.date}</span>
                  <span className="font-bold text-[#0F1F4B]">
                    {rec.status === 'present'
                      ? isAr
                        ? 'حاضر'
                        : 'Present'
                      : rec.status === 'late'
                        ? isAr
                          ? 'متأخر'
                          : 'Late'
                        : isAr
                          ? 'غائب'
                          : 'Absent'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h2 className="text-sm font-bold text-[#0F1F4B] flex items-center gap-2 mb-3">
              <Star className="w-4 h-4 text-[#EAB308]" />
              <span>{isAr ? 'شارات الإنجاز المكتسبة' : 'Earned Achievement Badges'}</span>
            </h2>
            <div className="space-y-2">
              {child.badges.map((bId) => {
                const badge = BADGE_CATALOG[bId];
                if (!badge) return null;
                return (
                  <div
                    key={bId}
                    className="p-3 rounded-xl bg-[#F0F6FF] border border-[#DBEAFE] text-xs"
                  >
                    <div className="font-bold text-[#0F1F4B]">{t(badge.name, locale)}</div>
                    <div className="text-slate-600 mt-0.5">{t(badge.description, locale)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-[#0F1F4B]">
            {isAr ? 'حالة مشاريع الطفل وملاحظات المعلم' : 'Child Projects & Teacher Evaluations'}
          </h2>
          {data.virtualProjects.map((vp) => (
            <div key={vp.id} className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0F1F4B]">{vp.robotName}</span>
                {vp.teacherScore !== undefined && (
                  <span className="text-xs font-mono-tabular font-bold text-emerald-700">
                    {vp.teacherScore}/100
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">{vp.purpose}</p>
              {vp.teacherFeedback && (
                <div className="pt-2 text-xs text-[#1D4ED8] flex items-start gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{vp.teacherFeedback}</span>
                </div>
              )}
            </div>
          ))}
          {data.teamProjects.map((tp) => (
            <div key={tp.id} className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#0F1F4B]">
                  {tp.robotName} ({tp.teamName})
                </span>
                <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8]">
                  {tp.teacherScore !== undefined ? `${tp.teacherScore}/100` : tp.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">{tp.solution}</p>
              {tp.teacherFeedback && (
                <div className="pt-2 text-xs text-emerald-700 font-medium">
                  {tp.teacherFeedback}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bilingual Certificates Download */}
      <CertificateStudio certificates={data.certificates} allowClaim={false} />
    </div>
  );
}

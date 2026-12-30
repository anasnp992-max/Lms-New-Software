'use client';

import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  Box,
  Gamepad2,
  Lightbulb,
  Palette,
  Star,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { BADGE_CATALOG } from '@/lib/curriculum-data';
import { calculateXpAndRank } from '@/lib/domain-rules';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import AiVoiceTutorModule from './AiVoiceTutorModule';
import CertificateStudio from './CertificateStudio';
import CreativityLabModule from './CreativityLabModule';
import { usePlatform } from './PlatformContext';
import StudentCurriculumModule from './StudentCurriculumModule';
import TeamProjectBuilderModule from './TeamProjectBuilderModule';

const Robot3DXRay = dynamic(() => import('./Robot3DXRay'), { ssr: false });
const VrMissionsAndHardwareModule = dynamic(() => import('./VrMissionsAndHardwareModule'), {
  ssr: false,
});

type StudentSection =
  | 'curriculum'
  | 'voice'
  | 'xray3d'
  | 'creativity'
  | 'team'
  | 'vr'
  | 'certificates';

export default function StudentPortal() {
  const { locale, data } = usePlatform();
  const isAr = locale === 'ar';
  const [section, setSection] = useState<StudentSection>('curriculum');

  if (!data) return null;
  const user = data.user;
  const rank = calculateXpAndRank(user.xp);
  const ageInfo = AGE_LEVEL_INFO[user.ageLevel ?? 'level2'];

  const navItems: {
    id: StudentSection;
    label: { ar: string; en: string };
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'curriculum', label: { ar: 'درس اليوم والمنهج', en: 'Lessons & Quizzes' }, icon: BookOpen },
    { id: 'voice', label: { ar: 'المساعد الصوتي AI', en: 'AI Voice Tutor' }, icon: Bot },
    { id: 'xray3d', label: { ar: 'أشعة الروبوت 3D/AR', en: '3D X-Ray & AR' }, icon: Box },
    { id: 'creativity', label: { ar: 'مختبر الإبداع', en: 'Creativity Lab' }, icon: Palette },
    { id: 'team', label: { ar: 'مشروع الفريق', en: 'Team Project' }, icon: Lightbulb },
    { id: 'vr', label: { ar: 'عوالم VR والروبوت', en: '6 VR Worlds' }, icon: Gamepad2 },
    { id: 'certificates', label: { ar: 'شهاداتي', en: 'Certificates' }, icon: Award },
  ];

  return (
    <div className="space-y-6">
      {/* Playful Personalized Welcome & XP Header */}
      <section className="bg-[#0F1F4B] text-white rounded-2xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="text-xs font-semibold text-[#FACC15]">
              {t(ageInfo.name, locale)} · {t(ageInfo.ageRange, locale)}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">
              {isAr ? `أهلاً بك يا ${user.name.ar}!` : `Welcome back, ${user.name.en}!`}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              {t(rank.title, locale)} · {isAr ? `المستوى ${rank.level}` : `Rank Level ${rank.level}`}
            </p>
          </div>

          <div className="min-w-[240px] flex-1 max-w-sm bg-white/10 rounded-xl p-4 border border-white/15">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="inline-flex items-center gap-1.5 text-[#FACC15]">
                <Star className="w-4 h-4 fill-[#FACC15]" />
                <span className="font-mono-tabular">{rank.currentXp} XP</span>
              </span>
              <span className="text-blue-100 font-mono-tabular">
                {rank.progressPercent}% → {rank.nextLevelXp} XP
              </span>
            </div>
            <div className="w-full h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FACC15] rounded-full transition-all"
                style={{ width: `${rank.progressPercent}%` }}
              />
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-blue-100">
              {user.badges.map((bId) => {
                const badge = BADGE_CATALOG[bId];
                return badge ? (
                  <span key={bId}>★ {t(badge.name, locale)}</span>
                ) : null;
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Large Touch-Friendly Student Module Bar */}
      <nav
        aria-label="Student learning modules"
        className="flex items-center gap-2 overflow-x-auto pb-1 no-print"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white text-[#0F1F4B] border-slate-200 hover:border-[#1D4ED8]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t(item.label, locale)}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Learning Module */}
      <div>
        {section === 'curriculum' && <StudentCurriculumModule />}
        {section === 'voice' && <AiVoiceTutorModule />}
        {section === 'xray3d' && <Robot3DXRay />}
        {section === 'creativity' && <CreativityLabModule />}
        {section === 'team' && <TeamProjectBuilderModule />}
        {section === 'vr' && <VrMissionsAndHardwareModule />}
        {section === 'certificates' && (
          <CertificateStudio certificates={data.certificates} allowClaim={true} />
        )}
      </div>
    </div>
  );
}

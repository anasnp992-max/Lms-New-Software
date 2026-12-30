'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Radio,
  ShieldAlert,
  Trophy,
} from 'lucide-react';
import { HARDWARE_ADAPTER_PROFILES, VR_ENVIRONMENTS } from '@/lib/curriculum-data';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import type { VrEnvironmentSpec } from '@/lib/types';
import { usePlatform } from './PlatformContext';
import Vr3DWorldStage from './Vr3DWorldStage';

export default function VrMissionsAndHardwareModule() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [activeEnv, setActiveEnv] = useState<VrEnvironmentSpec>(VR_ENVIRONMENTS[0]);
  const [stepIdx, setStepIdx] = useState(0);
  const [chosenOption, setChosenOption] = useState<number | null>(null);
  const [missionBanner, setMissionBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Physical robot architecture command sandbox state
  const [selectedAdapter, setSelectedAdapter] = useState(HARDWARE_ADAPTER_PROFILES[0].id);
  const [commandQueue, setCommandQueue] = useState<
    { id: string; cmd: string; time: string; mode: string }[]
  >([]);

  const completedIds = new Set(
    (data?.vrProgress ?? [])
      .filter((v) => v.studentId === data?.user.id && v.completed)
      .map((v) => v.missionId)
  );
  const leaderboard = data?.leaderboard ?? [];

  function selectEnvironment(env: VrEnvironmentSpec) {
    setActiveEnv(env);
    setStepIdx(0);
    setChosenOption(null);
    setMissionBanner(null);
  }

  async function handleAnswerTask(optionIndex: number) {
    const task = activeEnv.tasks[stepIdx];
    setChosenOption(optionIndex);
    if (optionIndex !== task.correctIndex) return;

    if (stepIdx + 1 < activeEnv.tasks.length) {
      setMissionBanner(t(task.feedback, locale));
    } else {
      setBusy(true);
      try {
        const res = await authedFetch('/api/student/progress', {
          method: 'POST',
          body: JSON.stringify({
            action: 'complete_vr_mission',
            missionId: activeEnv.id,
            score: 100,
            xpReward: activeEnv.xpReward,
          }),
        });
        if (res.ok) {
          setMissionBanner(
            `${t(task.feedback, locale)} (+${activeEnv.xpReward} XP)`
          );
          await refreshData();
        }
      } finally {
        setBusy(false);
      }
    }
  }

  function queueDryRunCommand(cmdLabel: string) {
    setCommandQueue((prev) => [
      {
        id: `${Date.now()}`,
        cmd: cmdLabel,
        time: new Date().toLocaleTimeString(),
        mode: isAr ? 'محاكاة معمارية (بانتظار ربط SDK)' : 'Architecture Dry-Run (Pending Hardware SDK)',
      },
      ...prev.slice(0, 5),
    ]);
  }

  const currentTask = activeEnv.tasks[stepIdx];

  return (
    <div className="space-y-8">
      {/* 6 Virtual Reality Learning Environments */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F1F4B]">
              {isAr
                ? 'عوالم الواقع الافتراضي التفاعلية الستة (VR Missions)'
                : 'Six Interactive Virtual Reality Learning Environments'}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {isAr
                ? 'أكمل المهام العلمية داخل كل بيئة افتراضية لكسب نقاط XP والتقدم في لوحة صدارة الفصل'
                : 'Complete interactive missions in each virtual lab to earn XP and climb your class leaderboard'}
            </p>
          </div>
          <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8]">
            {completedIds.size} / 6 {isAr ? 'مهام مكتملة' : 'Missions Completed'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {VR_ENVIRONMENTS.map((env) => {
            const done = completedIds.has(env.id);
            const active = activeEnv.id === env.id;
            return (
              <button
                key={env.id}
                type="button"
                onClick={() => selectEnvironment(env)}
                className={`text-start p-4 rounded-2xl border transition-colors cursor-pointer flex flex-col justify-between ${
                  active
                    ? 'bg-[#0F1F4B] text-white border-[#0F1F4B]'
                    : 'bg-white text-[#0F1F4B] border-slate-200 hover:border-[#1D4ED8]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className={active ? 'text-[#FACC15] font-bold' : 'text-[#1D4ED8] font-bold'}>
                      +{env.xpReward} XP · {t(AGE_LEVEL_INFO[env.difficulty].ageRange, locale)}
                    </span>
                    {done && (
                      <CheckCircle2
                        className={`w-4 h-4 ${active ? 'text-[#FACC15]' : 'text-emerald-600'}`}
                      />
                    )}
                  </div>
                  <h3 className="text-base font-bold">{t(env.title, locale)}</h3>
                  <p className={`text-xs mt-1 ${active ? 'text-blue-100' : 'text-slate-600'}`}>
                    {t(env.subtitle, locale)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active VR Mission Stage + Class Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <Vr3DWorldStage
              activeEnv={activeEnv}
              stepIdx={stepIdx}
              locale={locale}
              onBeaconReached={(bIdx) => {
                if (bIdx === stepIdx && !missionBanner) {
                  setMissionBanner(
                    isAr
                      ? `وصلت إلى منارة المهمة ${bIdx + 1}! اختر الإجابة الهندسية الصحيحة بالأسفل.`
                      : `Beacon ${bIdx + 1} reached! Choose the engineering solution below.`
                  );
                }
              }}
            />

            <div className="p-6 space-y-4">
              <p className="text-sm font-bold text-[#0F1F4B]">
                {t(currentTask.prompt, locale)}
              </p>

              <div className="space-y-2.5">
                {currentTask.options.map((opt, idx) => {
                  const picked = chosenOption === idx;
                  const correct = idx === currentTask.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={busy}
                      onClick={() => void handleAnswerTask(idx)}
                      className={`w-full text-start p-3.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                        picked
                          ? correct
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                            : 'bg-red-50 border-red-300 text-red-800'
                          : 'bg-[#F8FAFC] border-slate-200 hover:border-[#1D4ED8] text-[#0F1F4B]'
                      }`}
                    >
                      {t(opt, locale)}
                    </button>
                  );
                })}
              </div>

              {missionBanner && (
                <div className="p-4 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold text-[#0F1F4B]">{missionBanner}</span>
                  {stepIdx + 1 < activeEnv.tasks.length && (
                    <button
                      type="button"
                      onClick={() => {
                        setStepIdx((s) => s + 1);
                        setChosenOption(null);
                        setMissionBanner(null);
                      }}
                      className="px-4 py-1.5 text-xs font-bold text-white bg-[#1D4ED8] rounded-lg cursor-pointer"
                    >
                      {isAr ? 'الخطوة التالية' : 'Next Mission Step'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Class Leaderboard */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F1F4B] pb-3 border-b border-slate-100">
              <Trophy className="w-4 h-4 text-[#EAB308]" />
              <span>{isAr ? 'لوحة صدارة الفصل والفرق' : 'Class & Team Leaderboard'}</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {leaderboard.map((entry, idx) => {
                const isMe = entry.id === data?.user.id;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      isMe
                        ? 'bg-[#F0F6FF] border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 h-6 rounded-lg bg-[#0F1F4B] text-white text-xs font-mono-tabular font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div className="truncate">
                        <div className="text-xs font-bold text-[#0F1F4B] truncate">
                          {t(entry.name, locale)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {entry.badgesCount} {isAr ? 'شارات' : 'badges'}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8] shrink-0">
                      {entry.xp} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Physical Humanoid Robot Integration Architecture Console (Section 13 & 31 compliant) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-[#0F1F4B]">
              <Cpu className="w-5 h-5 text-[#1D4ED8]" />
              <span>
                {isAr
                  ? 'معمارية التكامل مع الروبوتات البشرية الحقيقية (المرحلة الثالثة)'
                  : 'Physical Humanoid Robot Integration Architecture (Phase 3 Layer)'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl">
              {isAr
                ? 'طبقة ربط معيارية مستقلة عن طراز العتاد — تدعم توصيل أي روبوت بشري معتمد بعد تأكيد حزمة SDK وبروتوكول الاتصال والأوامر المدعومة.'
                : 'Hardware-agnostic adapter layer ready to bind any certified humanoid robot once the target hardware SDK, communication protocol, and supported command set are confirmed.'}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              {isAr ? 'بانتظار اختبار العتاد الفعلي' : 'Hardware SDK Validation Pending'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HARDWARE_ADAPTER_PROFILES.map((adapter) => {
            const active = selectedAdapter === adapter.id;
            return (
              <button
                key={adapter.id}
                type="button"
                onClick={() => setSelectedAdapter(adapter.id)}
                className={`text-start p-4 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1D4ED8] bg-[#F0F6FF]'
                    : 'border-slate-200 bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono-tabular text-[#1D4ED8] mb-1">
                  <span>{adapter.protocol}</span>
                  <Radio className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold text-[#0F1F4B]">
                  {t(adapter.name, locale)}
                </div>
                <p className="text-xs text-slate-600 mt-1">{t(adapter.note, locale)}</p>
                <div className="mt-2 text-[11px] text-slate-500">
                  {adapter.capabilities.join(' · ')}
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { ar: 'أمر: تلويح ترحيبي (Wave)', en: 'Command: Welcome Wave' },
            { ar: 'أمر: فحص حساسات التوازن', en: 'Command: IMU Balance Check' },
            { ar: 'أمر: تشغيل جملة ترحيب عربية', en: 'Command: Arabic Voice Greeting' },
            { ar: 'أمر: توقف أمان فوري (E-Stop)', en: 'Command: Safe Halt (E-Stop)' },
          ].map((c) => (
            <button
              key={c.en}
              type="button"
              onClick={() => queueDryRunCommand(t(c, locale))}
              className="px-3.5 py-2 text-xs font-semibold text-[#0F1F4B] bg-slate-100 hover:bg-[#E0ECFF] rounded-xl cursor-pointer transition-colors"
            >
              {t(c, locale)}
            </button>
          ))}
        </div>

        {commandQueue.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-1.5">
            <div className="text-xs font-bold text-[#0F1F4B] mb-2">
              {isAr ? 'سجل اختبار أوامر جسر الروبوت (وضع المحاكاة المعمارية)' : 'Robot Bridge Command Queue (Dry-Run Validation)'}
            </div>
            {commandQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 font-mono-tabular py-1 border-b border-slate-200/70 last:border-b-0"
              >
                <span>{item.cmd}</span>
                <span className="text-slate-500">
                  {item.mode} · {item.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

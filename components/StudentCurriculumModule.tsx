'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  CloudDownload,
  CloudOff,
  HelpCircle,
  Lock,
  PlayCircle,
  Sparkles,
  Trophy,
  Volume2,
  Wrench,
} from 'lucide-react';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import {
  listOfflineLessonDays,
  removeOfflineLesson,
  saveLessonOffline,
} from '@/lib/offline-db';
import type { AgeLevel } from '@/lib/types';
import { usePlatform } from './PlatformContext';
import VideoLessonPlayer from './VideoLessonPlayer';

export default function StudentCurriculumModule() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const user = data?.user;
  const curriculum = data?.curriculum ?? [];
  const progressList = data?.progress ?? [];
  const myClass = data?.classrooms.find((c) => c.id === user?.classId) ?? data?.classrooms[0];
  const unlockedDays = myClass?.unlockedDays ?? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  const [selectedDay, setSelectedDay] = useState<number>(4);
  const [activeTab, setActiveTab] = useState<'video' | 'lesson' | 'challenge' | 'quiz'>('video');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<{
    scorePercent: number;
    passed: boolean;
    xpAwarded: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [offlineDays, setOfflineDays] = useState<number[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const activeAgeLevel: AgeLevel = user?.ageLevel ?? 'level2';
  const currentLesson = curriculum.find((d) => d.day === selectedDay) ?? curriculum[0];
  const dayProgress = progressList.find((p) => p.day === selectedDay);

  useEffect(() => {
    void listOfflineLessonDays().then(setOfflineDays);
  }, []);

  function handleSelectDay(day: number) {
    setSelectedDay(day);
    setSelectedAnswers({});
    setQuizFeedback(null);
    setStatusMessage(null);
  }

  if (!currentLesson || !user) return null;

  const isDayUnlocked = unlockedDays.includes(currentLesson.day);
  const isDownloadedOffline = offlineDays.includes(currentLesson.day);

  function speakText(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = isAr ? 'ar-SA' : 'en-US';
    utter.rate = 0.96;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  }

  async function handleAgeLevelChange(level: AgeLevel) {
    setBusy(true);
    try {
      await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({ action: 'update_age_level', ageLevel: level }),
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteLesson() {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({ action: 'complete_lesson', day: currentLesson.day }),
      });
      const body = await res.json();
      if (res.ok) {
        setStatusMessage(
          body.xpAdded > 0
            ? isAr
              ? `أحسنت! تم إتمام الدرس وحصلت على +${body.xpAdded} نقطة XP.`
              : `Great job! Lesson marked complete (+${body.xpAdded} XP earned).`
            : isAr
              ? 'هذا الدرس مكتمل بالفعل في سجل تقدمك.'
              : 'This lesson is already completed in your record.'
        );
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteChallenge() {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({ action: 'complete_challenge', day: currentLesson.day }),
      });
      const body = await res.json();
      if (res.ok) {
        setStatusMessage(
          body.xpAdded > 0
            ? isAr
              ? `ممتاز! أكملت التحدي العملي وحصلت على +${body.xpAdded} نقطة XP.`
              : `Awesome! Practical challenge completed (+${body.xpAdded} XP).`
            : isAr
              ? 'التحدي العملي مكتمل بالفعل!'
              : 'Practical challenge already completed!'
        );
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleCompleteVideo(day: number, watchPercent: number) {
    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({
          action: 'complete_video_lesson',
          day,
          watchPercent,
        }),
      });
      const body = await res.json();
      if (res.ok) {
        setStatusMessage(
          body.xpAdded > 0
            ? isAr
              ? `رائع! أكملت الدرس المرئي لليوم ${day} وحصلت على +${body.xpAdded} نقطة XP.`
              : `Video lesson for Day ${day} marked complete (+${body.xpAdded} XP earned).`
            : isAr
              ? 'تم تسجيل مشاهدتك لهذا الدرس المرئي في ملفك التعليمي.'
              : 'Your video lesson completion is already recorded in your LMS profile.'
        );
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveVideoNote(day: number, notes: string) {
    setBusy(true);
    try {
      await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({
          action: 'save_video_note',
          day,
          notes,
        }),
      });
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmitQuiz(e: React.FormEvent) {
    e.preventDefault();
    const answers = currentLesson.quiz.map((_, i) => selectedAnswers[i] ?? -1);
    if (answers.some((a) => a < 0)) {
      setStatusMessage(
        isAr
          ? 'يرجى الإجابة عن جميع أسئلة الاختبار قبل الإرسال.'
          : 'Please select an answer for every quiz question before submitting.'
      );
      return;
    }

    setBusy(true);
    setStatusMessage(null);
    try {
      const res = await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({
          action: 'submit_quiz',
          day: currentLesson.day,
          answers,
        }),
      });
      const body = await res.json();
      if (res.ok && body.evaluation) {
        setQuizFeedback({
          scorePercent: body.evaluation.scorePercent,
          passed: body.evaluation.passed,
          xpAwarded: body.xpAdded ?? 0,
        });
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleOffline() {
    if (isDownloadedOffline) {
      await removeOfflineLesson(currentLesson.day);
    } else {
      await saveLessonOffline(currentLesson);
    }
    const updated = await listOfflineLessonDays();
    setOfflineDays(updated);
  }

  return (
    <div className="space-y-6">
      {/* Age Level Adaptation Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-[#0F1F4B]">
            {isAr ? 'المستوى التعليمي العمري' : 'Adaptive Age Learning Program'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {t(AGE_LEVEL_INFO[activeAgeLevel].focus, locale)}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(['level1', 'level2', 'level3'] as AgeLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              disabled={busy}
              onClick={() => void handleAgeLevelChange(lvl)}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeAgeLevel === lvl
                  ? 'bg-[#1D4ED8] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#0F1F4B]'
              }`}
            >
              {t(AGE_LEVEL_INFO[lvl].ageRange, locale)}
            </button>
          ))}
        </div>
      </div>

      {/* 10-Day Curriculum Ribbon */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-bold text-[#0F1F4B]">
            {isAr ? 'برنامج الأيام العشرة (30 ساعة · 70% عملي)' : '10-Day Robotics Curriculum (30 Hours · 70% Practical)'}
          </h3>
          <span className="text-xs text-slate-500 font-mono-tabular">
            {progressList.filter((p) => p.lessonCompleted).length} / 10{' '}
            {isAr ? 'أيام مكتملة' : 'Days Completed'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {curriculum.map((dayItem) => {
            const prog = progressList.find((p) => p.day === dayItem.day);
            const unlocked = unlockedDays.includes(dayItem.day);
            const selected = selectedDay === dayItem.day;
            const completed = prog?.lessonCompleted && prog?.quizPassed;

            return (
              <button
                key={dayItem.day}
                type="button"
                onClick={() => handleSelectDay(dayItem.day)}
                className={`p-3 rounded-xl border text-start transition-colors cursor-pointer flex flex-col justify-between min-h-[76px] ${
                  selected
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : completed
                      ? 'bg-[#F0F6FF] text-[#0F1F4B] border-[#BFDBFE]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#1D4ED8]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono-tabular">
                    {isAr ? `يوم ${dayItem.day}` : `Day ${dayItem.day}`}
                  </span>
                  {!unlocked ? (
                    <Lock className="w-3.5 h-3.5 opacity-70" />
                  ) : completed ? (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 ${selected ? 'text-[#FACC15]' : 'text-[#1D4ED8]'}`}
                    />
                  ) : null}
                </div>
                <span
                  className={`text-[11px] font-medium line-clamp-1 mt-2 ${
                    selected ? 'text-blue-100' : 'text-slate-500'
                  }`}
                >
                  {t(dayItem.title, locale).split(':')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Interactive Stage */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium mb-1">
              <span>{isAr ? `اليوم ${currentLesson.day} من 10` : `Day ${currentLesson.day} of 10`}</span>
              <span aria-hidden="true">·</span>
              <span>
                {currentLesson.durationHours} {isAr ? 'ساعات' : 'hours'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-[#1D4ED8] font-semibold">
                +{currentLesson.xpReward} XP
              </span>
              {isDownloadedOffline && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-semibold">
                    {isAr ? 'متاح دون إنترنت' : 'Saved Offline'}
                  </span>
                </>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F1F4B]">
              {t(currentLesson.title, locale)}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {t(currentLesson.subtitle, locale)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                speakText(
                  `${t(currentLesson.title, locale)}. ${t(
                    currentLesson.introduction[activeAgeLevel],
                    locale
                  )}`
                )
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0F1F4B] bg-[#F0F6FF] hover:bg-[#E0ECFF] rounded-xl transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#1D4ED8]" />
              <span>
                {isSpeaking
                  ? isAr
                    ? 'جاري القراءة...'
                    : 'Playing Audio...'
                  : isAr
                    ? 'استمع للدرس'
                    : 'Audio Guide'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleToggleOffline()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              {isDownloadedOffline ? (
                <>
                  <CloudOff className="w-4 h-4 text-slate-600" />
                  <span>{isAr ? 'إزالة من الجهاز' : 'Remove Offline'}</span>
                </>
              ) : (
                <>
                  <CloudDownload className="w-4 h-4 text-[#1D4ED8]" />
                  <span>{isAr ? 'حفظ دون إنترنت' : 'Download Offline'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {!isDayUnlocked ? (
          <div className="py-12 text-center">
            <Lock className="w-8 h-8 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'هذا الدرس مغلق حالياً من قِبل المعلم' : 'This Day Is Currently Locked by Your Teacher'}
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              {isAr
                ? 'يمكن للمعلم فتح هذا اليوم من لوحة إدارة الفصول في أي وقت.'
                : 'Your teacher can unlock this learning day from the Teacher Dashboard at any time.'}
            </p>
          </div>
        ) : (
          <>
            {/* Sub-tabs: Video Lesson / Interactive Lesson / Practical Challenge / Quiz */}
            <div className="flex flex-wrap items-center gap-2 mt-5 mb-6">
              {[
                { id: 'video', label: isAr ? 'الدرس المرئي (LMS)' : 'Video Lesson (LMS)', icon: PlayCircle },
                { id: 'lesson', label: isAr ? 'الدرس التفاعلي' : 'Interactive Lesson', icon: BookOpen },
                { id: 'challenge', label: isAr ? 'التحدي العملي' : 'Practical Challenge', icon: Wrench },
                { id: 'quiz', label: isAr ? 'الاختبار السريع' : 'Knowledge Quiz', icon: HelpCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`curriculum-tab-${tab.id}`}
                    onClick={() =>
                      setActiveTab(tab.id as 'video' | 'lesson' | 'challenge' | 'quiz')
                    }
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F1F4B] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {statusMessage && (
              <div className="mb-5 p-4 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] text-sm font-semibold text-[#0F1F4B]">
                {statusMessage}
              </div>
            )}

            {activeTab === 'video' && (
              <VideoLessonPlayer
                lesson={currentLesson}
                curriculum={curriculum}
                unlockedDays={unlockedDays}
                progressList={progressList}
                onSelectDay={handleSelectDay}
                onCompleteVideo={handleCompleteVideo}
                onSaveVideoNote={handleSaveVideoNote}
                busy={busy}
              />
            )}

            {activeTab === 'lesson' && (
              <div className="space-y-6">
                {/* Age-Adapted Intro */}
                <div className="p-5 rounded-2xl bg-[#F0F6FF] border border-[#DBEAFE]">
                  <div className="text-xs font-bold text-[#1D4ED8] mb-1">
                    {isAr ? 'مقدمة مخصصة لعمرك' : 'Tailored Introduction'} ·{' '}
                    {t(AGE_LEVEL_INFO[activeAgeLevel].name, locale)}
                  </div>
                  <p className="text-sm leading-relaxed text-[#0F1F4B]">
                    {t(currentLesson.introduction[activeAgeLevel], locale)}
                  </p>
                </div>

                {/* Objectives */}
                <div>
                  <h3 className="text-sm font-bold text-[#0F1F4B] mb-3">
                    {isAr ? 'أهداف التعلم اليوم' : 'Today’s Learning Objectives'}
                  </h3>
                  <ul className="space-y-2">
                    {currentLesson.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CheckCircle2 className="w-4 h-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                        <span>{t(obj, locale)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Lesson Blocks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentLesson.lessonBlocks.map((block) => (
                    <div
                      key={block.id}
                      className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3"
                    >
                      <h4 className="text-base font-bold text-[#0F1F4B]">
                        {t(block.heading, locale)}
                      </h4>
                      <p className="text-sm leading-relaxed text-slate-600">
                        {t(block.body, locale)}
                      </p>
                      <div className="pt-3 border-t border-slate-100 text-xs font-semibold text-[#1D4ED8]">
                        {isAr ? 'نشاط تفاعلي:' : 'Try & Reflect:'}{' '}
                        {t(block.interactivePrompt, locale)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
                  <span className="text-xs text-slate-500">
                    {dayProgress?.lessonCompleted
                      ? isAr
                        ? 'تم إكمال قراءة هذا الدرس'
                        : 'Lesson completed'
                      : isAr
                        ? 'أكمل الدرس ثم انتقل للتحدي العملي والاختبار'
                        : 'Mark complete then continue to the practical challenge and quiz'}
                  </span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleCompleteLesson()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-[#0F1F4B] bg-[#FACC15] hover:bg-[#EAB308] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {dayProgress?.lessonCompleted
                        ? isAr
                          ? 'مكتمل ✓'
                          : 'Completed ✓'
                        : isAr
                          ? 'إتمام الدرس (+XP)'
                          : 'Complete Lesson (+XP)'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'challenge' && (
              <div className="space-y-5">
                <div className="p-5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A]">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-bold text-[#0F1F4B]">
                      {t(currentLesson.practicalChallenge.title, locale)}
                    </h3>
                    <span className="text-xs font-mono-tabular font-bold text-[#B45309]">
                      +{currentLesson.practicalChallenge.xpReward} XP
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                    {t(currentLesson.practicalChallenge.instructions, locale)}
                  </p>
                </div>

                <div className="space-y-3">
                  {currentLesson.practicalChallenge.steps.map((step, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 bg-white"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#F0F6FF] text-[#1D4ED8] text-xs font-bold font-mono-tabular flex items-center justify-center shrink-0">
                        0{i + 1}
                      </span>
                      <span className="text-sm text-slate-700">{t(step, locale)}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleCompleteChallenge()}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Trophy className="w-4 h-4 text-[#FACC15]" />
                  <span>
                    {dayProgress?.challengeCompleted
                      ? isAr
                        ? 'تم إنجاز التحدي العملي ✓'
                        : 'Practical Challenge Completed ✓'
                      : isAr
                        ? 'تأكيد إنجاز التحدي العملي'
                        : 'Complete Practical Challenge'}
                  </span>
                </button>
              </div>
            )}

            {activeTab === 'quiz' && (
              <form onSubmit={handleSubmitQuiz} className="space-y-5">
                {currentLesson.quiz.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white space-y-3"
                  >
                    <p className="text-sm font-bold text-[#0F1F4B]">
                      {qIdx + 1}. {t(q.prompt, locale)}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const checked = selectedAnswers[qIdx] === optIdx;
                        return (
                          <label
                            key={optIdx}
                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#1D4ED8] bg-[#F0F6FF]'
                                : 'border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`quiz-${q.id}`}
                              checked={checked}
                              onChange={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [qIdx]: optIdx,
                                }))
                              }
                              className="accent-[#1D4ED8]"
                            />
                            <span className="text-sm text-slate-800">{t(opt, locale)}</span>
                          </label>
                        );
                      })}
                    </div>
                    {quizFeedback && (
                      <p className="text-xs text-[#1D4ED8] font-medium pt-1">
                        {t(q.explanation, locale)}
                      </p>
                    )}
                  </div>
                ))}

                {quizFeedback && (
                  <div
                    className={`p-4 rounded-xl border text-sm font-bold ${
                      quizFeedback.passed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {isAr
                      ? `النتيجة: ${quizFeedback.scorePercent}% — ${
                          quizFeedback.passed
                            ? `ناجح! حصلت على +${quizFeedback.xpAwarded} XP`
                            : 'حاول مرة أخرى لتحقيق 70% فأكثر!'
                        }`
                      : `Score: ${quizFeedback.scorePercent}% — ${
                          quizFeedback.passed
                            ? `Passed! Earned +${quizFeedback.xpAwarded} XP`
                            : 'Try again to score 70% or higher!'
                        }`}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-3 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isAr ? 'إرسال إجابات الاختبار' : 'Submit Quiz Answers'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

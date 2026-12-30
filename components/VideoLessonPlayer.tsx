'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Film,
  ListVideo,
  Lock,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Save,
  Subtitles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PLATFORM_IMAGES } from '@/lib/assets';
import {
  calculateVideoCourseCompletion,
  formatTimecode,
  parseSafeVideoUrl,
} from '@/lib/domain-rules';
import { t } from '@/lib/i18n';
import type { CurriculumDay, StudentLessonProgress, VideoLessonChapter } from '@/lib/types';
import { resolveVideoLesson } from '@/lib/video-lessons-data';
import { usePlatform } from './PlatformContext';

interface VideoLessonPlayerProps {
  lesson: CurriculumDay;
  curriculum: CurriculumDay[];
  unlockedDays: number[];
  progressList: StudentLessonProgress[];
  onSelectDay: (day: number) => void;
  onCompleteVideo: (day: number, watchPercent: number) => Promise<void>;
  onSaveVideoNote: (day: number, notes: string) => Promise<void>;
  busy: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;

function getStageImage(theme: VideoLessonChapter['visualTheme']) {
  switch (theme) {
    case 'humanoid':
    case 'motion':
      return PLATFORM_IMAGES.robotAnatomyBlueprint;
    case 'vision':
    case 'exhibition':
      return PLATFORM_IMAGES.vrFutureCity;
    case 'design':
    case 'story':
    case 'team':
      return PLATFORM_IMAGES.creativityLabStudio;
    case 'learning':
      return PLATFORM_IMAGES.vrMarsMission;
    default:
      return PLATFORM_IMAGES.heroHumanoidMentor;
  }
}

export default function VideoLessonPlayer({
  lesson,
  curriculum,
  unlockedDays,
  progressList,
  onSelectDay,
  onCompleteVideo,
  onSaveVideoNote,
  busy,
}: VideoLessonPlayerProps) {
  const { locale } = usePlatform();
  const isAr = locale === 'ar';

  const videoSpec = useMemo(() => resolveVideoLesson(lesson), [lesson]);
  const dayProgress = progressList.find((p) => p.day === lesson.day);
  const courseStats = useMemo(
    () => calculateVideoCourseCompletion(progressList, curriculum.length || 10),
    [progressList, curriculum.length]
  );

  const parsedExternal = useMemo(
    () =>
      videoSpec.externalVideoUrl
        ? parseSafeVideoUrl(videoSpec.externalVideoUrl)
        : ({ valid: false, reason: 'none' } as const),
    [videoSpec.externalVideoUrl]
  );

  // Per-day playback state keyed by day so switching days needs zero setState-in-effect
  const [timeByDay, setTimeByDay] = useState<Record<number, number>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [narrationOn, setNarrationOn] = useState(true);
  const [useExternalStream, setUseExternalStream] = useState(true);
  const [sidebarView, setSidebarView] = useState<'chapters' | 'playlist'>('chapters');
  const [drawerTab, setDrawerTab] = useState<'transcript' | 'notes'>('transcript');
  const [noteDraftByDay, setNoteDraftByDay] = useState<Record<number, string>>({});
  const [noteSavedToast, setNoteSavedToast] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenChapterRef = useRef<string | null>(null);
  const autoCompletedRef = useRef<Record<number, boolean>>({});

  const currentSec = timeByDay[lesson.day] ?? 0;
  const durationSec = Math.max(30, videoSpec.durationSec);
  const watchPercent = Math.min(100, Math.round((currentSec / durationSec) * 100));

  const activeChapter =
    videoSpec.chapters.find(
      (ch) => currentSec >= ch.startSec && currentSec < ch.endSec
    ) ?? videoSpec.chapters[videoSpec.chapters.length - 1];

  const showingExternal = parsedExternal.valid && useExternalStream;
  const noteDraft = noteDraftByDay[lesson.day] ?? dayProgress?.videoNotes ?? '';

  // Stop speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Playback timer for the interactive LMS video stage
  useEffect(() => {
    if (!isPlaying || showingExternal) return;
    const interval = window.setInterval(() => {
      setTimeByDay((prev) => {
        const cur = prev[lesson.day] ?? 0;
        const next = cur + 0.5 * playbackRate;
        if (next >= durationSec) {
          setIsPlaying(false);
          return { ...prev, [lesson.day]: durationSec };
        }
        return { ...prev, [lesson.day]: next };
      });
    }, 500);
    return () => window.clearInterval(interval);
  }, [isPlaying, showingExternal, lesson.day, playbackRate, durationSec]);

  // Narrate chapter caption when entering a new chapter during playback
  useEffect(() => {
    if (!isPlaying || !narrationOn || showingExternal || !activeChapter) return;
    const key = `${lesson.day}:${activeChapter.id}:${locale}`;
    if (lastSpokenChapterRef.current === key) return;
    lastSpokenChapterRef.current = key;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(t(activeChapter.caption, locale));
      utter.lang = isAr ? 'ar-SA' : 'en-US';
      utter.rate = Math.min(1.5, Math.max(0.75, playbackRate));
      window.speechSynthesis.speak(utter);
    }
  }, [isPlaying, narrationOn, showingExternal, activeChapter, lesson.day, locale, isAr, playbackRate]);

  // Auto-mark complete once student watches 85%+ of the lesson
  useEffect(() => {
    if (
      watchPercent >= 85 &&
      !dayProgress?.videoCompleted &&
      !autoCompletedRef.current[lesson.day]
    ) {
      autoCompletedRef.current[lesson.day] = true;
      void onCompleteVideo(lesson.day, Math.max(watchPercent, 90));
    }
  }, [watchPercent, dayProgress?.videoCompleted, lesson.day, onCompleteVideo]);

  function stopVoice() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function togglePlay() {
    if (isPlaying) {
      stopVoice();
      setIsPlaying(false);
    } else {
      if (currentSec >= durationSec - 1) {
        setTimeByDay((prev) => ({ ...prev, [lesson.day]: 0 }));
      }
      lastSpokenChapterRef.current = null;
      setIsPlaying(true);
    }
  }

  function seekTo(sec: number) {
    const clamped = Math.max(0, Math.min(durationSec, sec));
    stopVoice();
    lastSpokenChapterRef.current = null;
    setTimeByDay((prev) => ({ ...prev, [lesson.day]: clamped }));
  }

  function handleSwitchDay(day: number) {
    stopVoice();
    setIsPlaying(false);
    lastSpokenChapterRef.current = null;
    setNoteSavedToast(null);
    onSelectDay(day);
  }

  function handleFullscreen() {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  }

  function insertTimestampNote() {
    const stamp = `[${formatTimecode(currentSec)}] `;
    const nextVal = noteDraft ? `${noteDraft}\n${stamp}` : stamp;
    setNoteDraftByDay((prev) => ({ ...prev, [lesson.day]: nextVal }));
  }

  async function handleSaveNotes(e: React.FormEvent) {
    e.preventDefault();
    setNoteSavedToast(null);
    await onSaveVideoNote(lesson.day, noteDraft);
    setNoteSavedToast(
      isAr ? 'تم حفظ ملاحظات الدرس المرئي بنجاح.' : 'Video lesson notes saved to your LMS profile.'
    );
  }

  return (
    <div className="space-y-6" data-testid="lms-video-studio">
      {/* Top LMS Video Course Progress Strip */}
      <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#0F1F4B] text-[#FACC15] flex items-center justify-center shrink-0">
            <Film className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0F1F4B] truncate">
              {t(videoSpec.title, locale)}
            </h3>
            <p className="text-xs text-slate-500 truncate">
              {t(videoSpec.instructor, locale)} · {formatTimecode(durationSec)} · +{videoSpec.xpReward} XP
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {parsedExternal.valid && (
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  stopVoice();
                  setIsPlaying(false);
                  setUseExternalStream(true);
                }}
                className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer ${
                  showingExternal
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-600 hover:text-[#0F1F4B]'
                }`}
              >
                {isAr ? 'بث الفيديو' : 'Hosted Video'}
              </button>
              <button
                type="button"
                onClick={() => setUseExternalStream(false)}
                className={`px-2.5 py-1 text-xs font-bold rounded-md cursor-pointer ${
                  !showingExternal
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-slate-600 hover:text-[#0F1F4B]'
                }`}
              >
                {isAr ? 'الشرح التفاعلي' : 'Interactive Studio'}
              </button>
            </div>
          )}

          <div className="text-end">
            <div className="text-xs font-bold text-[#0F1F4B] font-mono-tabular">
              {courseStats.completedVideos} / {courseStats.totalDays}{' '}
              {isAr ? 'فيديوهات مكتملة' : 'Videos Completed'}
            </div>
            <div className="w-32 h-1.5 bg-slate-200 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-[#1D4ED8] rounded-full transition-all"
                style={{ width: `${courseStats.percent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main LMS Video Stage + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Player Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* 16:9 Video Cinema Stage */}
          <div
            ref={stageRef}
            className="bg-[#0B1636] rounded-2xl overflow-hidden border border-slate-200 shadow-sm"
          >
            <div className="relative aspect-video w-full overflow-hidden">
              {showingExternal && parsedExternal.valid ? (
                parsedExternal.kind === 'direct' ? (
                  <video
                    src={parsedExternal.srcUrl}
                    controls
                    playsInline
                    className="w-full h-full object-contain bg-black"
                    onEnded={() => void onCompleteVideo(lesson.day, 100)}
                  />
                ) : (
                  <iframe
                    src={parsedExternal.embedUrl}
                    title={t(videoSpec.title, locale)}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                )
              ) : (
                <>
                  {/* Animated Instructional Stage Visual */}
                  <Image
                    src={getStageImage(activeChapter.visualTheme)}
                    alt={t(activeChapter.title, locale)}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    referrerPolicy="no-referrer"
                    className={`object-cover transition-transform duration-1000 ${
                      isPlaying ? 'scale-105' : 'scale-100'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1636]/95 via-[#0B1636]/45 to-[#0B1636]/35" />

                  {/* Top-of-Stage Chapter Banner */}
                  <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-3">
                    <div className="bg-[#0F1F4B]/85 border border-white/15 rounded-xl px-3.5 py-2 text-white max-w-[75%]">
                      <div className="text-[11px] font-bold text-[#FACC15] font-mono-tabular">
                        {isAr ? `اليوم ${lesson.day}` : `DAY ${lesson.day}`} ·{' '}
                        {t(activeChapter.keyConcept, locale)}
                      </div>
                      <div className="text-sm font-extrabold leading-snug truncate">
                        {t(activeChapter.title, locale)}
                      </div>
                    </div>

                    <div className="bg-[#0F1F4B]/85 border border-white/15 rounded-xl px-3 py-1.5 text-xs font-mono-tabular font-bold text-white">
                      {formatTimecode(currentSec)} / {formatTimecode(durationSec)}
                    </div>
                  </div>

                  {/* Center Play Overlay when paused */}
                  {!isPlaying && (
                    <button
                      type="button"
                      data-testid="video-play-overlay"
                      onClick={togglePlay}
                      aria-label={isAr ? 'تشغيل الدرس المرئي' : 'Play video lesson'}
                      className="absolute inset-0 flex items-center justify-center group cursor-pointer"
                    >
                      <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FACC15] text-[#0F1F4B] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                        <Play className="w-8 h-8 fill-current ms-1" />
                      </span>
                    </button>
                  )}

                  {/* Bilingual Closed Captions (CC) */}
                  {captionsOn && (
                    <div className="absolute bottom-4 inset-x-4 sm:inset-x-8">
                      <div className="bg-[#0B1636]/90 border border-white/15 text-white rounded-xl px-4 py-3 text-center">
                        <p className="text-xs sm:text-sm leading-relaxed font-medium">
                          {t(activeChapter.caption, locale)}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Interactive LMS Transport Bar (for Built-in Studio Mode) */}
            {!showingExternal && (
              <div className="bg-[#0F1F4B] text-white px-4 py-3 space-y-2.5">
                {/* Timeline Scrubber with Chapter Markers */}
                <div className="relative flex items-center">
                  <input
                    type="range"
                    aria-label={isAr ? 'شريط التقدم الزمني للفيديو' : 'Video progress timeline'}
                    min={0}
                    max={durationSec}
                    step={1}
                    value={Math.floor(currentSec)}
                    onChange={(e) => seekTo(Number(e.target.value))}
                    className="w-full accent-[#FACC15] cursor-pointer h-1.5"
                  />
                </div>

                {/* Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      data-testid="video-play-toggle"
                      onClick={togglePlay}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FACC15] text-[#0F1F4B] text-xs font-extrabold hover:bg-[#EAB308] cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? 'إيقاف' : 'Pause'}</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{isAr ? 'تشغيل' : 'Play'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => seekTo(currentSec - 10)}
                      aria-label={isAr ? 'رجوع 10 ثوانٍ' : 'Rewind 10 seconds'}
                      className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => seekTo(currentSec + 10)}
                      aria-label={isAr ? 'تقديم 10 ثوانٍ' : 'Forward 10 seconds'}
                      className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>

                    <span className="text-xs font-mono-tabular text-blue-100 px-1.5">
                      {formatTimecode(currentSec)} / {formatTimecode(durationSec)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (narrationOn) stopVoice();
                        setNarrationOn((v) => !v);
                      }}
                      aria-label={isAr ? 'تبديل الصوت' : 'Toggle voiceover'}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        narrationOn
                          ? 'bg-white/15 text-[#FACC15]'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {narrationOn ? (
                        <Volume2 className="w-3.5 h-3.5" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden sm:inline">{isAr ? 'صوت' : 'Voice'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setCaptionsOn((v) => !v)}
                      aria-label={isAr ? 'تبديل الترجمة النصية' : 'Toggle captions'}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        captionsOn
                          ? 'bg-white/15 text-[#FACC15]'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <Subtitles className="w-3.5 h-3.5" />
                      <span>CC</span>
                    </button>

                    <select
                      aria-label={isAr ? 'سرعة التشغيل' : 'Playback speed'}
                      value={playbackRate}
                      onChange={(e) => setPlaybackRate(Number(e.target.value))}
                      className="bg-white/10 border border-white/15 rounded-lg px-2 py-1 text-xs font-mono-tabular font-bold text-white cursor-pointer"
                    >
                      {SPEED_OPTIONS.map((spd) => (
                        <option key={spd} value={spd} className="text-slate-900">
                          {spd}x
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={handleFullscreen}
                      aria-label={isAr ? 'ملء الشاشة' : 'Fullscreen'}
                      className="p-1.5 rounded-lg text-blue-100 hover:bg-white/10 cursor-pointer"
                    >
                      <Maximize2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Completion Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-4">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-[#0F1F4B]">
                {dayProgress?.videoCompleted
                  ? isAr
                    ? 'تم إكمال الدرس المرئي لهذا اليوم بنجاح'
                    : 'Video lesson completed and recorded in your LMS transcript'
                  : isAr
                    ? `نسبة المشاهدة الحالية: ${Math.max(watchPercent, dayProgress?.videoWatchPercent ?? 0)}% — شاهد أو أكمل للحصول على +${videoSpec.xpReward} XP`
                    : `Current watch progress: ${Math.max(watchPercent, dayProgress?.videoWatchPercent ?? 0)}% — finish to earn +${videoSpec.xpReward} XP`}
              </div>
              <p className="text-xs text-slate-500">
                {isAr
                  ? 'بعد مشاهدة الفيديو، انتقل إلى التحدي العملي والاختبار التفاعلي لجمع كامل نقاط اليوم.'
                  : 'After watching, continue to the Practical Challenge and Interactive Quiz to master this day.'}
              </p>
            </div>

            <button
              type="button"
              data-testid="complete-video-btn"
              disabled={busy}
              onClick={() => void onCompleteVideo(lesson.day, Math.max(watchPercent, 100))}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                dayProgress?.videoCompleted
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-[#1D4ED8] text-white hover:bg-[#0F1F4B]'
              }`}
            >
              {dayProgress?.videoCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>{isAr ? 'مكتمل (+XP)' : 'Completed (+XP)'}</span>
                </>
              ) : (
                <>
                  <Trophy className="w-4 h-4 text-[#FACC15]" />
                  <span>
                    {isAr
                      ? `إتمام الدرس المرئي (+${videoSpec.xpReward} XP)`
                      : `Mark Video Complete (+${videoSpec.xpReward} XP)`}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* LMS Transcript & Timestamped Student Notes Drawer */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="flex items-center border-b border-slate-200 bg-[#F8FAFC] px-4 pt-2 gap-2">
              <button
                type="button"
                onClick={() => setDrawerTab('transcript')}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  drawerTab === 'transcript'
                    ? 'border-[#1D4ED8] text-[#1D4ED8]'
                    : 'border-transparent text-slate-500 hover:text-[#0F1F4B]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{isAr ? 'النص التعليمي والأفكار الرئيسية' : 'Bilingual Transcript & Takeaways'}</span>
              </button>
              <button
                type="button"
                data-testid="video-notes-tab"
                onClick={() => setDrawerTab('notes')}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  drawerTab === 'notes'
                    ? 'border-[#1D4ED8] text-[#1D4ED8]'
                    : 'border-transparent text-slate-500 hover:text-[#0F1F4B]'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{isAr ? 'ملاحظاتي الزمنية' : 'My Timestamped Notes'}</span>
              </button>
            </div>

            {drawerTab === 'transcript' ? (
              <div className="p-4 divide-y divide-slate-100">
                {videoSpec.chapters.map((ch) => {
                  const active = ch.id === activeChapter.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => seekTo(ch.startSec)}
                      className={`w-full text-start py-3 px-3 rounded-xl transition-colors cursor-pointer flex items-start gap-3 ${
                        active ? 'bg-[#F0F6FF]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8] pt-0.5 shrink-0">
                        {formatTimecode(ch.startSec)}
                      </span>
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-[#0F1F4B]">
                          {t(ch.title, locale)} ·{' '}
                          <span className="font-medium text-slate-500">
                            {t(ch.keyConcept, locale)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {t(ch.caption, locale)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleSaveNotes} className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-slate-600">
                    {isAr
                      ? 'دوّن أهم ما تعلمته من هذا الفيديو مع الطابع الزمني للرجوع إليه لاحقاً.'
                      : 'Capture key ideas from this lesson with timestamps saved to your account.'}
                  </span>
                  <button
                    type="button"
                    onClick={insertTimestampNote}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#1D4ED8] bg-[#F0F6FF] hover:bg-blue-100 rounded-lg cursor-pointer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span className="font-mono-tabular">
                      {isAr
                        ? `إدراج التوقيت ${formatTimecode(currentSec)}`
                        : `Insert ${formatTimecode(currentSec)}`}
                    </span>
                  </button>
                </div>

                <textarea
                  rows={4}
                  data-testid="video-notes-input"
                  value={noteDraft}
                  onChange={(e) =>
                    setNoteDraftByDay((prev) => ({ ...prev, [lesson.day]: e.target.value }))
                  }
                  placeholder={
                    isAr
                      ? 'اكتب ملاحظاتك حول الروبوت والحساسات هنا...'
                      : 'Write your lesson notes here...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                />

                <div className="flex items-center justify-between gap-3">
                  {noteSavedToast ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      {noteSavedToast}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    data-testid="save-video-notes-btn"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#0F1F4B] rounded-xl cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isAr ? 'حفظ الملاحظات' : 'Save Notes'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right LMS Curriculum Sidebar (Chapters + 10-Day Playlist) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="grid grid-cols-2 border-b border-slate-200 bg-[#F8FAFC]">
            <button
              type="button"
              onClick={() => setSidebarView('chapters')}
              className={`py-3 px-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                sidebarView === 'chapters'
                  ? 'border-[#1D4ED8] text-[#1D4ED8] bg-white'
                  : 'border-transparent text-slate-500 hover:text-[#0F1F4B]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{isAr ? 'فصول الفيديو' : 'Chapters'}</span>
            </button>
            <button
              type="button"
              data-testid="lms-playlist-tab"
              onClick={() => setSidebarView('playlist')}
              className={`py-3 px-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                sidebarView === 'playlist'
                  ? 'border-[#1D4ED8] text-[#1D4ED8] bg-white'
                  : 'border-transparent text-slate-500 hover:text-[#0F1F4B]'
              }`}
            >
              <ListVideo className="w-3.5 h-3.5" />
              <span>{isAr ? 'قائمة الدورة (10)' : 'Playlist (10)'}</span>
            </button>
          </div>

          {sidebarView === 'chapters' ? (
            <div className="p-3 space-y-2">
              {videoSpec.chapters.map((ch, idx) => {
                const isCurrent = ch.id === activeChapter.id;
                const watched = currentSec >= ch.endSec - 2 || Boolean(dayProgress?.videoCompleted);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    data-testid={`video-chapter-${idx}`}
                    onClick={() => {
                      seekTo(ch.startSec);
                      if (!showingExternal) setIsPlaying(true);
                    }}
                    className={`w-full text-start p-3 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                      isCurrent
                        ? 'bg-[#F0F6FF] border-[#1D4ED8]'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        watched
                          ? 'bg-emerald-100 text-emerald-700'
                          : isCurrent
                            ? 'bg-[#1D4ED8] text-white'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {watched ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[#0F1F4B] leading-snug">
                        {t(ch.title, locale)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 font-mono-tabular">
                        {formatTimecode(ch.startSec)} – {formatTimecode(ch.endSec)} ·{' '}
                        {t(ch.keyConcept, locale)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-3 space-y-1.5 max-h-[520px] overflow-y-auto">
              {curriculum.map((item) => {
                const itemVideo = resolveVideoLesson(item);
                const prog = progressList.find((p) => p.day === item.day);
                const unlocked = unlockedDays.includes(item.day);
                const selected = item.day === lesson.day;
                const done = Boolean(prog?.videoCompleted);

                return (
                  <button
                    key={item.day}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => handleSwitchDay(item.day)}
                    className={`w-full text-start p-3 rounded-xl border transition-colors flex items-center justify-between gap-2 ${
                      selected
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] cursor-pointer'
                        : unlocked
                          ? 'bg-white text-[#0F1F4B] border-slate-200 hover:border-blue-300 cursor-pointer'
                          : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold font-mono-tabular opacity-80">
                        {isAr ? `الدرس ${item.day}` : `Lesson ${item.day}`} ·{' '}
                        {formatTimecode(itemVideo.durationSec)}
                      </div>
                      <div className="text-xs font-bold truncate mt-0.5">
                        {t(item.title, locale)}
                      </div>
                    </div>
                    {!unlocked ? (
                      <Lock className="w-4 h-4 shrink-0 opacity-60" />
                    ) : done ? (
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          selected ? 'text-[#FACC15]' : 'text-emerald-600'
                        }`}
                      />
                    ) : (
                      <Play
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected ? 'text-[#FACC15]' : 'text-[#1D4ED8]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

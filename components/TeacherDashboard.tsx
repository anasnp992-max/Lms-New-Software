'use client';

import React, { useState } from 'react';
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Lock,
  Unlock,
  Users,
} from 'lucide-react';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import CertificateStudio from './CertificateStudio';
import { usePlatform } from './PlatformContext';

type TeacherTab = 'roster' | 'lessons' | 'attendance' | 'evaluations' | 'certificates';

export default function TeacherDashboard() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [tab, setTab] = useState<TeacherTab>('roster');
  const [selectedClassId, setSelectedClassId] = useState<string>(
    data?.classrooms[0]?.id ?? ''
  );
  const [attendanceDate, setAttendanceDate] = useState<string>('2026-12-27');
  const [evalScores, setEvalScores] = useState<Record<string, number>>({});
  const [evalNotes, setEvalNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  if (!data) return null;

  const classrooms = data.classrooms;
  const activeClass =
    classrooms.find((c) => c.id === selectedClassId) ?? classrooms[0];
  const students = data.users.filter((u) => u.role === 'student');
  const classStudents = activeClass
    ? students.filter((s) => s.classId === activeClass.id)
    : students;

  async function toggleDayUnlock(day: number, unlocked: boolean) {
    if (!activeClass) return;
    setBusy(true);
    setBanner(null);
    try {
      const res = await authedFetch('/api/teacher/actions', {
        method: 'POST',
        body: JSON.stringify({
          action: 'toggle_day_unlock',
          classId: activeClass.id,
          day,
          unlocked,
        }),
      });
      if (res.ok) {
        setBanner(
          isAr
            ? `تم ${unlocked ? 'فتح' : 'إغلاق'} اليوم ${day} لفصل ${activeClass.name.ar}.`
            : `${unlocked ? 'Unlocked' : 'Locked'} Day ${day} for ${activeClass.name.en}.`
        );
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function markAttendance(studentId: string, status: 'present' | 'late' | 'absent') {
    if (!activeClass) return;
    setBusy(true);
    try {
      await authedFetch('/api/teacher/actions', {
        method: 'POST',
        body: JSON.stringify({
          action: 'record_attendance',
          classId: activeClass.id,
          studentId,
          date: attendanceDate,
          status,
        }),
      });
      setBanner(isAr ? 'تم حفظ سجل الحضور بنجاح.' : 'Attendance record saved.');
      await refreshData();
    } finally {
      setBusy(false);
    }
  }

  async function submitEvaluation(kind: 'virtual' | 'team', projectId: string) {
    const score = evalScores[projectId] ?? 95;
    const feedback =
      evalNotes[projectId]?.trim() ||
      (isAr ? 'عمل مبتكر ومتقن في توظيف الحساسات!' : 'Excellent robotics creativity and sensor selection!');
    setBusy(true);
    try {
      const res = await authedFetch('/api/projects', {
        method: 'PATCH',
        body: JSON.stringify({ kind, projectId, score, feedback }),
      });
      if (res.ok) {
        setBanner(isAr ? 'تم حفظ تقييم المشروع وإرساله للطالب وولي الأمر.' : 'Evaluation saved and shared with student & parent.');
        await refreshData();
      }
    } finally {
      setBusy(false);
    }
  }

  async function issueCertificate(studentId: string) {
    setBusy(true);
    setBanner(null);
    try {
      const res = await authedFetch('/api/teacher/actions', {
        method: 'POST',
        body: JSON.stringify({ action: 'issue_certificate', studentId }),
      });
      const body = await res.json();
      if (res.ok) {
        setBanner(isAr ? 'تم إصدار الشهادة المعتمدة بنجاح.' : 'Verified bilingual certificate issued.');
        await refreshData();
      } else {
        setBanner(body.error || 'Eligibility criteria not yet met.');
      }
    } finally {
      setBusy(false);
    }
  }

  function downloadCsvReport() {
    const headers = ['Student Name', 'Email', 'Age Level', 'XP', 'Completed Days', 'Badges'];
    const rows = students.map((s) => {
      const done = data!.progress.filter((p) => p.studentId === s.id && p.lessonCompleted).length;
      return [s.name.en, s.email, s.ageLevel ?? 'level2', String(s.xp), String(done), String(s.badges.length)];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'fyntric-class-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Header & KPI Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F1F4B]">
            {isAr ? 'لوحة تحكم المعلم وإدارة الفصول' : 'Teacher Classroom & Evaluation Portal'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {data.schools[0] ? t(data.schools[0].name, locale) : ''} · {t(data.user.name, locale)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {classrooms.length > 0 && (
            <select
              aria-label="Active classroom"
              value={activeClass?.id ?? ''}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-3.5 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-white"
            >
              {classrooms.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.name, locale)}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={downloadCsvReport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#0F1F4B] bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isAr ? 'تصدير تقرير CSV' : 'Export Class CSV'}</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: isAr ? 'الطلاب في المدرسة' : 'Enrolled Students', val: String(students.length) },
          { label: isAr ? 'نسبة الحضور' : 'Attendance Rate', val: `${data.analytics.attendanceRate}%` },
          { label: isAr ? 'نجاح الاختبارات' : 'Quiz Pass Rate', val: `${data.analytics.quizPassRate}%` },
          {
            label: isAr ? 'مشاريع للتقييم' : 'Projects Submitted',
            val: String(data.virtualProjects.length + data.teamProjects.length),
          },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-2xl font-bold font-mono-tabular text-[#1D4ED8]">{kpi.val}</div>
            <div className="text-xs font-semibold text-slate-600 mt-1">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Sub-Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'roster', label: isAr ? 'الطلاب والأداء' : 'Student Performance', icon: Users },
          { id: 'lessons', label: isAr ? 'فتح الدروس اليومية' : 'Lesson Unlocking', icon: Unlock },
          { id: 'attendance', label: isAr ? 'سجل الحضور' : 'Attendance', icon: CalendarCheck },
          { id: 'evaluations', label: isAr ? 'تقييم المشاريع' : 'Project Evaluation', icon: ClipboardCheck },
          { id: 'certificates', label: isAr ? 'الشهادات' : 'Certificates', icon: Award },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as TeacherTab)}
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

      {banner && (
        <div className="p-3.5 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F1F4B]">
          {banner}
        </div>
      )}

      {/* Tab Content */}
      {tab === 'roster' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <tr>
                  <th className="text-start px-5 py-3 font-semibold">{isAr ? 'الطالب' : 'Student'}</th>
                  <th className="text-start px-5 py-3 font-semibold">{isAr ? 'المستوى' : 'Age Track'}</th>
                  <th className="text-end px-5 py-3 font-semibold">{isAr ? 'الدروس المكتملة' : 'Days Done'}</th>
                  <th className="text-end px-5 py-3 font-semibold">XP</th>
                  <th className="text-end px-5 py-3 font-semibold">{isAr ? 'إجراء' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((stu) => {
                  const done = data.progress.filter(
                    (p) => p.studentId === stu.id && p.lessonCompleted
                  ).length;
                  const hasCert = data.certificates.some((c) => c.studentId === stu.id);
                  return (
                    <tr key={stu.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#0F1F4B]">{t(stu.name, locale)}</div>
                        <div className="text-xs text-slate-500">{stu.email}</div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">
                        {t(AGE_LEVEL_INFO[stu.ageLevel ?? 'level2'].ageRange, locale)}
                      </td>
                      <td className="px-5 py-3.5 text-end font-mono-tabular font-semibold">
                        {done} / 10
                      </td>
                      <td className="px-5 py-3.5 text-end font-mono-tabular font-bold text-[#1D4ED8]">
                        {stu.xp}
                      </td>
                      <td className="px-5 py-3.5 text-end">
                        {hasCert ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {isAr ? 'صدرت الشهادة' : 'Certified'}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void issueCertificate(stu.id)}
                            className="px-3 py-1.5 text-xs font-bold text-[#0F1F4B] bg-[#FACC15] hover:bg-[#EAB308] rounded-lg cursor-pointer"
                          >
                            {isAr ? 'إصدار شهادة' : 'Issue Cert'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'lessons' && activeClass && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'التحكم في فتح الدروس اليومية للفصل:' : 'Daily Lesson Unlock Matrix:'}{' '}
              {t(activeClass.name, locale)}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.curriculum.map((lesson) => {
              const unlocked = activeClass.unlockedDays.includes(lesson.day);
              return (
                <div
                  key={lesson.day}
                  className="p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono-tabular font-bold text-[#1D4ED8]">
                      {isAr ? `اليوم ${lesson.day}` : `Day ${lesson.day}`}
                    </div>
                    <div className="text-sm font-bold text-[#0F1F4B] truncate">
                      {t(lesson.title, locale)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void toggleDayUnlock(lesson.day, !unlocked)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer transition-colors ${
                      unlocked
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {unlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>
                      {unlocked
                        ? isAr
                          ? 'مفتوح للطلاب'
                          : 'Unlocked'
                        : isAr
                          ? 'مغلق'
                          : 'Locked'}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'تسجيل الحضور اليومي' : 'Daily Attendance Tracking'}
            </h2>
            <input
              type="date"
              aria-label="Attendance date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="px-3.5 py-2 text-xs font-mono-tabular border border-slate-300 rounded-xl"
            />
          </div>
          <div className="space-y-3">
            {classStudents.map((stu) => {
              const rec = data.attendance.find(
                (a) => a.studentId === stu.id && a.date === attendanceDate
              );
              return (
                <div
                  key={stu.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-bold text-[#0F1F4B]">{t(stu.name, locale)}</div>
                    <div className="text-xs text-slate-500">{stu.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(['present', 'late', 'absent'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={busy}
                        onClick={() => void markAttendance(stu.id, status)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                          rec?.status === status
                            ? status === 'present'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : status === 'late'
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-red-600 text-white border-red-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {status === 'present'
                          ? isAr
                            ? 'حاضر'
                            : 'Present'
                          : status === 'late'
                            ? isAr
                              ? 'متأخر'
                              : 'Late'
                            : isAr
                              ? 'غائب'
                              : 'Absent'}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'evaluations' && (
        <div className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'مشاريع الابتكار الجماعي للتقييم' : 'Team Innovation Projects Evaluation Queue'}
            </h2>
            {data.teamProjects.map((proj) => (
              <div key={proj.id} className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F1F4B]">
                      {proj.robotName} · {proj.teamName}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">{proj.problem}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{proj.solution}</p>
                  </div>
                  <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8]">
                    {proj.teacherScore !== undefined ? `${proj.teacherScore}/100` : proj.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    aria-label={`Score for ${proj.robotName}`}
                    value={evalScores[proj.id] ?? proj.teacherScore ?? 94}
                    onChange={(e) =>
                      setEvalScores((prev) => ({ ...prev, [proj.id]: Number(e.target.value) }))
                    }
                    className="w-24 px-3 py-2 text-xs font-mono-tabular border border-slate-300 rounded-xl bg-white"
                  />
                  <input
                    type="text"
                    aria-label={`Feedback for ${proj.robotName}`}
                    value={evalNotes[proj.id] ?? proj.teacherFeedback ?? ''}
                    onChange={(e) =>
                      setEvalNotes((prev) => ({ ...prev, [proj.id]: e.target.value }))
                    }
                    placeholder={isAr ? 'اكتب ملاحظات التقييم للفريق...' : 'Write teacher evaluation feedback...'}
                    className="flex-1 min-w-[200px] px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void submitEvaluation('team', proj.id)}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
                  >
                    {isAr ? 'حفظ التقييم' : 'Save Evaluation'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'روبوتات مختبر الإبداع المشاركة معك' : 'Shared Creativity Lab Virtual Robots'}
            </h2>
            {data.virtualProjects.map((vp) => (
              <div key={vp.id} className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#0F1F4B]">
                      {vp.robotName} — {t(vp.studentName, locale)}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{vp.purpose}</p>
                  </div>
                  <span className="text-xs font-mono-tabular font-bold text-emerald-700">
                    {vp.teacherScore !== undefined ? `${vp.teacherScore}/100` : isAr ? 'جديد' : 'New'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    aria-label={`Score for ${vp.robotName}`}
                    value={evalScores[vp.id] ?? vp.teacherScore ?? 95}
                    onChange={(e) =>
                      setEvalScores((prev) => ({ ...prev, [vp.id]: Number(e.target.value) }))
                    }
                    className="w-24 px-3 py-2 text-xs font-mono-tabular border border-slate-300 rounded-xl bg-white"
                  />
                  <input
                    type="text"
                    aria-label={`Feedback for ${vp.robotName}`}
                    value={evalNotes[vp.id] ?? vp.teacherFeedback ?? ''}
                    onChange={(e) =>
                      setEvalNotes((prev) => ({ ...prev, [vp.id]: e.target.value }))
                    }
                    placeholder={isAr ? 'ملاحظات المعلم...' : 'Teacher feedback...'}
                    className="flex-1 min-w-[200px] px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void submitEvaluation('virtual', vp.id)}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
                  >
                    {isAr ? 'تقييم' : 'Evaluate'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'certificates' && (
        <CertificateStudio certificates={data.certificates} allowClaim={false} />
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { CheckCircle2, Lightbulb, Send, Users } from 'lucide-react';
import { usePlatform } from './PlatformContext';

const TEAM_SENSORS = [
  'Stereo Vision Camera',
  'Ultrasonic Distance',
  'Microphone Array',
  'IMU Balance Gyroscope',
  'Temperature & Air Quality',
  'Touch & Force Gripper',
];

export default function TeamProjectBuilderModule() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [teamName, setTeamName] = useState('');
  const [robotName, setRobotName] = useState('');
  const [problem, setProblem] = useState('');
  const [solution, setSolution] = useState('');
  const [targetUsers, setTargetUsers] = useState('');
  const [requiredSensors, setRequiredSensors] = useState<string[]>([
    'Stereo Vision Camera',
    'Ultrasonic Distance',
  ]);
  const [functionsText, setFunctionsText] = useState('');
  const [description, setDescription] = useState('');
  const [presentationPitch, setPresentationPitch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const projects = data?.teamProjects ?? [];

  function toggleSensor(s: string) {
    if (requiredSensors.includes(s)) {
      if (requiredSensors.length > 1) {
        setRequiredSensors(requiredSensors.filter((x) => x !== s));
      }
    } else {
      setRequiredSensors([...requiredSensors, s]);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const functionsList = functionsText
      .split(/\n|,/)
      .map((f) => f.trim())
      .filter(Boolean);

    if (
      teamName.trim().length < 2 ||
      robotName.trim().length < 2 ||
      problem.trim().length < 8 ||
      solution.trim().length < 8 ||
      targetUsers.trim().length < 3 ||
      functionsList.length === 0 ||
      description.trim().length < 8 ||
      presentationPitch.trim().length < 5
    ) {
      setMessage(
        isAr
          ? 'يرجى إكمال جميع حقول مشروع الفريق (المشكلة، الحل، المستفيدون، الوظائف، الوصف، والعرض التقديمي).'
          : 'Please complete every Team Project field (problem, solution, target users, functions, description, and presentation pitch).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await authedFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'team',
          teamName: teamName.trim(),
          robotName: robotName.trim(),
          problem: problem.trim(),
          solution: solution.trim(),
          targetUsers: targetUsers.trim(),
          requiredSensors,
          robotFunctions: functionsList,
          description: description.trim(),
          presentationPitch: presentationPitch.trim(),
          status: 'submitted',
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setMessage(body.error || 'Could not submit team project.');
      } else {
        setMessage(
          isAr
            ? 'تم إرسال مشروع الابتكار الجماعي بنجاح إلى قائمة تقييم المعلم (+150 XP)!'
            : 'Team Innovation Project submitted to your teacher’s evaluation queue (+150 XP)!'
        );
        setTeamName('');
        setRobotName('');
        setProblem('');
        setSolution('');
        setTargetUsers('');
        setFunctionsText('');
        setDescription('');
        setPresentationPitch('');
        await refreshData();
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Submission Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'أداة بناء مشروع الابتكار الجماعي' : 'Team Innovation Project Builder'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAr
                ? 'حدّد مشكلة حقيقية وصمّم مفهوم روبوت ذكي متكامل ليوم المعرض'
                : 'Identify a real-world challenge and architect a smart robot concept for Exhibition Day'}
            </p>
          </div>
          <Lightbulb className="w-5 h-5 text-[#EAB308]" />
        </div>

        {message && (
          <div className="p-3.5 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F1F4B]">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="team-name" className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'اسم الفريق' : 'Team Name'}
            </label>
            <input
              id="team-name"
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder={isAr ? 'فريق مبتكري المستقبل' : 'Future Innovators Squad'}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="team-robot-name" className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'اسم الروبوت المقترح' : 'Robot Name'}
            </label>
            <input
              id="team-robot-name"
              type="text"
              value={robotName}
              onChange={(e) => setRobotName(e.target.value)}
              placeholder={isAr ? 'حارس الطاقة الذكي' : 'SolarGuard Bot'}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
            />
          </div>
        </div>

        <div>
          <label htmlFor="team-problem" className="block text-xs font-bold text-slate-700 mb-1">
            {isAr ? 'المشكلة الواقعية' : 'Real-World Problem'}
          </label>
          <textarea
            id="team-problem"
            rows={2}
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label htmlFor="team-solution" className="block text-xs font-bold text-slate-700 mb-1">
            {isAr ? 'الحل الروبوتي الذكي' : 'Proposed Robot Solution'}
          </label>
          <textarea
            id="team-solution"
            rows={2}
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label htmlFor="team-users" className="block text-xs font-bold text-slate-700 mb-1">
            {isAr ? 'الفئة المستفيدة (Target Users)' : 'Target Users'}
          </label>
          <input
            id="team-users"
            type="text"
            value={targetUsers}
            onChange={(e) => setTargetUsers(e.target.value)}
            placeholder={isAr ? 'الطلاب، المعلمون، كبار السن...' : 'Students, teachers, hospital visitors...'}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <span className="block text-xs font-bold text-slate-700 mb-2">
            {isAr ? 'الحساسات المطلوبة' : 'Required Sensors'}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {TEAM_SENSORS.map((sensor) => {
              const active = requiredSensors.includes(sensor);
              return (
                <button
                  key={sensor}
                  type="button"
                  onClick={() => toggleSensor(sensor)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border text-start cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                  }`}
                >
                  {sensor}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="team-functions" className="block text-xs font-bold text-slate-700 mb-1">
            {isAr ? 'وظائف الروبوت (افصل بينها بفاصلة أو سطر جديد)' : 'Robot Functions (comma or newline separated)'}
          </label>
          <textarea
            id="team-functions"
            rows={2}
            value={functionsText}
            onChange={(e) => setFunctionsText(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label htmlFor="team-desc" className="block text-xs font-bold text-slate-700 mb-1">
            {isAr ? 'وصف المشروع الكامل' : 'Project Description'}
          </label>
          <textarea
            id="team-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <div>
          <label htmlFor="team-pitch" className="block text-xs font-bold text-slate-700 mb-1">
            {isAr ? 'جملة العرض التقديمي ليوم المعرض' : 'Exhibition Day Presentation Pitch'}
          </label>
          <input
            id="team-pitch"
            type="text"
            value={presentationPitch}
            onChange={(e) => setPresentationPitch(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          <span>
            {submitting
              ? isAr
                ? 'جاري الإرسال...'
                : 'Submitting...'
              : isAr
                ? 'إرسال المشروع لتقييم المعلم'
                : 'Submit Team Project for Review'}
          </span>
        </button>
      </form>

      {/* Submitted Team Projects & Evaluations */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2 text-base font-bold text-[#0F1F4B] pb-3 border-b border-slate-100">
          <Users className="w-4 h-4 text-[#1D4ED8]" />
          <span>
            {isAr ? 'مشاريع الفريق المرسلة' : 'Submitted Team Concepts'} ({projects.length})
          </span>
        </div>

        <div className="space-y-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0F1F4B]">{p.robotName}</h3>
                  <div className="text-xs text-slate-500">{p.teamName}</div>
                </div>
                <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8]">
                  {p.status === 'evaluated' && p.teacherScore !== undefined
                    ? `${p.teacherScore}/100`
                    : isAr
                      ? 'بانتظار التقييم'
                      : 'Submitted'}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>{isAr ? 'المشكلة: ' : 'Problem: '}</strong>
                {p.problem}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>{isAr ? 'الحل: ' : 'Solution: '}</strong>
                {p.solution}
              </p>
              <div className="text-[11px] text-slate-500">
                {p.requiredSensors.join(' · ')}
              </div>
              {p.teacherFeedback && (
                <div className="pt-2 border-t border-slate-200 text-xs text-emerald-800 flex items-start gap-1.5 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <span>{p.teacherFeedback}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Cpu,
  Globe,
  GraduationCap,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { PLATFORM_IMAGES } from '@/lib/assets';
import { AGE_LEVEL_INFO, ROLE_LABELS, UI_COPY, t } from '@/lib/i18n';
import type { AgeLevel, UserRole } from '@/lib/types';
import { usePlatform } from './PlatformContext';

export default function LandingPortal() {
  const { locale, toggleLocale, loginAsRole, loginWithCredentials, registerAccount, loading } =
    usePlatform();
  const [authModal, setAuthModal] = useState<'closed' | 'login' | 'register'>('closed');
  const [email, setEmail] = useState('omar.student@cairofuture.edu.eg');
  const [password, setPassword] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [regRole, setRegRole] = useState<'student' | 'teacher' | 'parent'>('student');
  const [regSchool, setRegSchool] = useState('school-cairo-future');
  const [regAge, setRegAge] = useState<AgeLevel>('level2');
  const [formError, setFormError] = useState<string | null>(null);

  const isAr = locale === 'ar';
  const DirArrow = isAr ? ArrowLeft : ArrowRight;

  const roleCards: {
    role: UserRole;
    title: { ar: string; en: string };
    desc: { ar: string; en: string };
    persona: { ar: string; en: string };
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      role: 'student',
      title: ROLE_LABELS.student,
      desc: {
        ar: 'الدروس العشرة، المساعد الصوتي، روبوت الأشعة السينية 3D، مختبر الإبداع، وعوالم VR',
        en: '10-day curriculum, AI Voice Tutor, 3D X-Ray Robot, Creativity Lab & 6 VR Worlds',
      },
      persona: { ar: 'عمر حسن · 9–10 سنوات · القاهرة', en: 'Omar Hassan · Ages 9–10 · Cairo' },
      icon: Sparkles,
    },
    {
      role: 'teacher',
      title: ROLE_LABELS.teacher,
      desc: {
        ar: 'إدارة الفصول والحضور، فتح الدروس اليومية، تقييم المشاريع وإصدار الشهادات',
        en: 'Class rosters, attendance, daily lesson unlocks, project rubrics & certificates',
      },
      persona: { ar: 'أ. نادية السيد · أكاديمية مستقبل القاهرة', en: 'Ms. Nadia El-Sayed · Cairo Academy' },
      icon: GraduationCap,
    },
    {
      role: 'parent',
      title: ROLE_LABELS.parent,
      desc: {
        ar: 'متابعة التقدم في AI والروبوتات والإبداع، التحكم بموافقة الصوت، وتحميل الشهادة',
        en: 'Track AI, Robotics & Creativity progress, AI consent controls & QR certificates',
      },
      persona: { ar: 'د. طارق حسن · ولي أمر الطالب عمر', en: 'Dr. Tariq Hassan · Parent of Omar' },
      icon: Users,
    },
    {
      role: 'school_admin',
      title: ROLE_LABELS.school_admin,
      desc: {
        ar: 'لوحة مستقلة ومعزولة للمدرسة لإدارة الطلاب والمعلمين والفصول والتقارير',
        en: 'Tenant-isolated school analytics, student & teacher rosters, cohorts & reports',
      },
      persona: { ar: 'م. ليلى منصور · إدارة المدرسة', en: 'Eng. Layla Mansour · School Admin' },
      icon: Building2,
    },
    {
      role: 'super_admin',
      title: ROLE_LABELS.super_admin,
      desc: {
        ar: 'إدارة المدارس متعددة المستأجرين، نظام المحتوى CMS ثنائي اللغة، والاشتراكات',
        en: 'Multi-tenant schools & approvals, Bilingual CMS editor, subscriptions & audit logs',
      },
      persona: { ar: 'إدارة منصة فينتريك (مصر والخليج)', en: 'Fyntric SaaS Control (Egypt & GCC)' },
      icon: ShieldCheck,
    },
  ];

  async function handleCredentialSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!email.trim() || password.length < 6) {
      setFormError(
        isAr
          ? 'يرجى إدخال البريد الإلكتروني وكلمة المرور (6 أحرف على الأقل).'
          : 'Please enter a valid email and password (at least 6 characters).'
      );
      return;
    }
    const err = await loginWithCredentials(email, password);
    if (err) setFormError(err);
    else setAuthModal('closed');
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!nameAr.trim() || !nameEn.trim() || !email.trim() || password.length < 8) {
      setFormError(
        isAr
          ? 'يرجى تعبئة الاسم بالعربية والإنجليزية والبريد وكلمة مرور لا تقل عن 8 أحرف.'
          : 'Please complete Arabic & English names, email, and a password of at least 8 characters.'
      );
      return;
    }
    const err = await registerAccount({
      nameAr,
      nameEn,
      email,
      password,
      role: regRole,
      schoolId: regSchool,
      ageLevel: regRole === 'student' ? regAge : undefined,
    });
    if (err) setFormError(err);
    else setAuthModal('closed');
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F1F4B]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-[#0F1F4B] whitespace-nowrap shrink-0"
          >
            {t(UI_COPY.brandName, locale)}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <a
              href="#portals"
              className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              {t(UI_COPY.rolePortals, locale)}
            </a>
            <a
              href="#age-levels"
              className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              {t(UI_COPY.ageTracks, locale)}
            </a>
            <a
              href="#labs"
              className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              {t(UI_COPY.labs3d, locale)}
            </a>
            <a
              href="#roadmap"
              className="hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              {isAr ? 'خارطة التوسع' : 'Roadmap'}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setAuthModal('login')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] rounded-xl hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(UI_COPY.signIn, locale)}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Balanced 2-Column Hero */}
        <section className="max-w-7xl mx-auto px-6 pt-10 pb-12">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-200/80">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
              <span>{t(UI_COPY.companyFull, locale)}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? 'مصر ودول مجلس التعاون الخليجي' : 'Egypt & GCC Pilot Launch'}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? 'الفئة العمرية 7–12 عاماً' : 'Ages 7–12 Years'}</span>
            </div>
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-[#0F1F4B] bg-[#E0ECFF] hover:bg-[#CFE2FF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Switch platform language"
            >
              <Globe className="w-4 h-4 text-[#1D4ED8]" />
              <span>{t(UI_COPY.switchLang, locale)}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-8"
            >
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold leading-[1.2] text-[#0F1F4B] text-balance">
                  {t(UI_COPY.heroTitle, locale)}
                </h1>
                <p className="mt-5 text-base leading-relaxed text-slate-600 max-w-2xl">
                  {t(UI_COPY.heroSubtitle, locale)}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void loginAsRole('student')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-[#0F1F4B] bg-[#FACC15] hover:bg-[#EAB308] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <span>{t(UI_COPY.enterPortal, locale)}</span>
                  <DirArrow className="w-4 h-4" />
                </button>
                <a
                  href="#portals"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#1D4ED8] bg-[#F0F6FF] hover:bg-[#E0ECFF] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{isAr ? 'استعراض البوابات الخمس' : 'Explore All 5 Portals'}</span>
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 bg-[#0F1F4B] min-h-[320px]"
            >
              <Image
                src={PLATFORM_IMAGES.heroHumanoidMentor}
                alt={
                  isAr
                    ? 'الروبوت التعليمي البشري في مختبر فينتريك للذكاء الاصطناعي'
                    : 'Fyntric humanoid educational robot mentor inside a sunlit STEM robotics lab'
                }
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover lg:h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F1F4B]/90 via-[#0F1F4B]/45 to-transparent p-6 text-white">
                <p className="text-sm font-semibold">
                  {isAr
                    ? 'بيئة تعليمية عملية تفاعلية — 70% تطبيق ومشاريع حقيقية'
                    : 'Hands-on Interactive Ecosystem — 70% Practical Robotics & AI Projects'}
                </p>
                <p className="text-xs text-blue-100 mt-1">
                  {isAr
                    ? 'دعم كامل للغة العربية (RTL) والإنجليزية (LTR) · متوافق مع الأجهزة اللوحية والويب'
                    : 'Full Arabic (RTL) & English (LTR) · Optimized for Android Tablets, iPads & Desktop'}
                </p>
              </div>
            </motion.div>
          </div>

          {/* Full-Width 4-Column KPI Strip below hero split */}
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                val: '10',
                label: isAr ? 'أيام تدريبية منهجية (30 ساعة)' : 'Structured Days (30 Hours)',
              },
              {
                val: '70%',
                label: isAr ? 'تطبيق عملي ومختبرات وتحديات' : 'Hands-On Practical Target',
              },
              {
                val: '5',
                label: isAr ? 'بوابات مستقلة بصلاحيات RBAC' : 'Role-Based SaaS Portals',
              },
              {
                val: '3D + VR',
                label: isAr ? 'أشعة سينية للروبوت و6 عوالم افتراضية' : 'Robot X-Ray & 6 VR Worlds',
              },
            ].map((kpi) => (
              <div
                key={kpi.val}
                className="bg-white border border-slate-200 rounded-xl px-5 py-4"
              >
                <div className="text-2xl font-bold text-[#1D4ED8] font-mono-tabular">
                  {kpi.val}
                </div>
                <div className="text-xs font-semibold text-slate-600 mt-1">
                  {kpi.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5 Role-Based SaaS Portals Section */}
        <section id="portals" className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F4B]">
              {isAr ? 'اختر بوابتك للدخول الفوري إلى المنظومة' : 'Enter Any of the Five Role-Based Portals'}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {isAr
                ? 'كل دور يمتلك لوحة تحكم وصلاحيات مخصصة وعزلاً تاماً لبيانات كل مدرسة. جرّب أي بوابة فوراً أو سجّل حساباً جديداً.'
                : 'Each role features dedicated dashboards, permissions, and strict school-level tenant isolation. Launch a live pilot session or sign in with your credentials.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {roleCards.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.role}
                  type="button"
                  disabled={loading}
                  onClick={() => void loginAsRole(card.role)}
                  className="text-start flex flex-col justify-between bg-white border border-slate-200 hover:border-[#1D4ED8] rounded-2xl p-5 transition-colors cursor-pointer group disabled:opacity-60"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-[#F0F6FF] text-[#1D4ED8] flex items-center justify-center mb-4 group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#0F1F4B]">
                      {t(card.title, locale)}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {t(card.desc, locale)}
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-slate-100">
                    <div className="text-[11px] text-slate-500 mb-2">
                      {t(card.persona, locale)}
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                      <span>{isAr ? 'دخول البوابة' : 'Open Portal'}</span>
                      <DirArrow className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3 Age-Based Learning Levels */}
        <section id="age-levels" className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F1F4B]">
              {isAr ? 'برنامج تعليمي يتكيّف مع ثلاث مراحل عمرية' : 'Adaptive Three-Level Age Curriculum'}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {isAr
                ? 'يتغير أسلوب الشرح والتحديات واللغة التعليمية تلقائياً وفق الفئة العمرية المختارة للطالب.'
                : 'Lesson explanations, practical challenges, and AI tutor guidance dynamically adapt to the student’s age track.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(['level1', 'level2', 'level3'] as AgeLevel[]).map((lvl, idx) => {
              const info = AGE_LEVEL_INFO[lvl];
              return (
                <div
                  key={lvl}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#1D4ED8] mb-2">
                      {isAr ? `المستوى 0${idx + 1}` : `Level 0${idx + 1}`} · {t(info.ageRange, locale)}
                    </div>
                    <h3 className="text-xl font-bold text-[#0F1F4B]">
                      {t(info.name, locale)}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {t(info.focus, locale)}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500">
                    {isAr
                      ? '10 أيام · 3 ساعات يومياً · شهادة معتمدة'
                      : '10 Days · 3 Hours/Day · Verified Certificate'}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Labs & 3D Showcase */}
        <section id="labs" className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                img: PLATFORM_IMAGES.robotAnatomyBlueprint,
                title: { ar: 'الأشعة السينية للروبوت 3D والواقع المعزز', en: '3D Robot X-Ray & AR Anatomy' },
                body: {
                  ar: 'تدوير وتكبير الروبوت البشري ثلاثي الأبعاد وفحص الحساسات والمحركات والبطارية الداخلية.',
                  en: 'Rotate, zoom, fade armor shells with X-Ray mode, and inspect internal servos and vision sensors.',
                },
              },
              {
                img: PLATFORM_IMAGES.creativityLabStudio,
                title: { ar: 'مختبر الإبداع وبناء مشاريع الفريق', en: 'Creativity Lab & Team Innovation Builder' },
                body: {
                  ar: 'تصميم روبوت افتراضي مخصص وحل مشكلات واقعية مع تقييم مباشر من المعلم.',
                  en: 'Customize virtual helper robots, design team solutions to real problems, and receive teacher reviews.',
                },
              },
              {
                img: PLATFORM_IMAGES.vrMarsMission,
                title: { ar: '6 عوالم واقع افتراضي ولوحات الصدارة', en: '6 Interactive VR Missions & Leaderboards' },
                body: {
                  ar: 'مختبر الذكاء الاصطناعي، مهمة المريخ، المصنع الذكي، مدينة المستقبل، ومضمار العقبات.',
                  en: 'Virtual AI Lab, Humanoid Lab, Mars Mission, Smart Factory, Future City, and Obstacle Course.',
                },
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#F0F6FF]">
                  <Image
                    src={item.img}
                    alt={t(item.title, locale)}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-[#0F1F4B]">
                      {t(item.title, locale)}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {t(item.body, locale)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4-Phase Roadmap & Multi-Tenant Architecture */}
        <section id="roadmap" className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#0F1F4B]">
                {isAr ? 'خارطة طريق المنتج رباعية المراحل' : 'Four-Phase Enterprise Product Roadmap'}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isAr
                  ? 'معمارية قابلة للتوسع تسمح بالانتقال السلس من الإطلاق التجريبي إلى الربط بالروبوتات الفيزيائية والتوسع الدولي.'
                  : 'Modular SaaS architecture ready for pilot launch today and seamless expansion across Phases 2–4.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                num: '01',
                name: { ar: 'الإطلاق التجريبي (Launch)', en: 'Phase 1 · Launch' },
                detail: {
                  ar: 'البوابات الخمس، منهج 10 أيام، المحادثة الصوتية AI، مختبر الإبداع، الشهادات، CMS',
                  en: 'All 5 portals, 10-day curriculum, AI Voice Tutor, Creativity Lab, Bilingual Certificates & CMS',
                },
                icon: Layers,
              },
              {
                num: '02',
                name: { ar: 'التجربة الغامرة (Immerse)', en: 'Phase 2 · Immerse' },
                detail: {
                  ar: 'أشعة الروبوت 3D، الواقع المعزز، 6 بيئات واقع افتراضي، ومسابقات الفرق',
                  en: '3D Robot X-Ray, AR Anatomy & Vision, 6 VR mission labs, and class leaderboards',
                },
                icon: Cpu,
              },
              {
                num: '03',
                name: { ar: 'الاتصال والأجهزة (Connect)', en: 'Phase 3 · Connect' },
                detail: {
                  ar: 'طبقة تكامل الروبوتات البشرية الحقيقية، الوضع دون إنترنت، بوابات الدفع لمصر والخليج',
                  en: 'Physical humanoid SDK adapter layer, IndexedDB offline mode, Egypt/GCC billing',
                },
                icon: Lock,
              },
              {
                num: '04',
                name: { ar: 'التوسع العالمي (Expand)', en: 'Phase 4 · Expand' },
                detail: {
                  ar: 'مختبرات الابتكار المدرسية، علوم الفضاء، المخيمات، واعتماد المعلمين دولياً',
                  en: 'School innovation labs, space tech tracks, robotics competitions & teacher certification',
                },
                icon: Globe,
              },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.num}
                  className="bg-white border border-slate-200 rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono-tabular font-bold text-[#1D4ED8]">
                      {p.num}
                    </span>
                    <Icon className="w-4 h-4 text-slate-400" />
                  </div>
                  <h3 className="text-base font-bold text-[#0F1F4B]">
                    {t(p.name, locale)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {t(p.detail, locale)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © 2026 {t(UI_COPY.companyFull, locale)} · {t(UI_COPY.brandName, locale)}
          </div>
          <div>
            {isAr
              ? 'خصوصية الأطفال وأمان البيانات وفق معايير الاستضافة الإقليمية للشرق الأوسط'
              : 'Child-Safe AI & Multi-Tenant Data Isolation · Middle East Hosting Architecture'}
          </div>
        </div>
      </footer>

      {/* Sign In / Register Modal */}
      {authModal !== 'closed' && (
        <div
          className="fixed inset-0 z-50 bg-[#0F1F4B]/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={authModal === 'login' ? 'Sign In' : 'Create Account'}
        >
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-[#0F1F4B]">
                {authModal === 'login'
                  ? isAr
                    ? 'تسجيل الدخول إلى فينتريك'
                    : 'Sign In to Fyntric Academy'
                  : isAr
                    ? 'إنشاء حساب جديد'
                    : 'Create School Account'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setAuthModal('closed');
                  setFormError(null);
                }}
                aria-label="Close modal"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mt-4">
              <button
                type="button"
                onClick={() => {
                  setAuthModal('login');
                  setFormError(null);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  authModal === 'login'
                    ? 'bg-white text-[#0F1F4B] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                {isAr ? 'تسجيل الدخول' : 'Sign In'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthModal('register');
                  setFormError(null);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  authModal === 'register'
                    ? 'bg-white text-[#0F1F4B] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                {isAr ? 'حساب جديد' : 'Register'}
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {formError}
              </div>
            )}

            {authModal === 'login' ? (
              <form onSubmit={handleCredentialSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? 'البريد الإلكتروني المدرسي' : 'School Email'}
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? 'كلمة المرور' : 'Password'}
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isAr ? 'دخول' : 'Sign In'}
                </button>
                <p className="text-[11px] text-slate-500 text-center">
                  {isAr
                    ? 'للمعاينة السريعة لأي بوابة، استخدم بطاقات البوابات الخمس في الصفحة الرئيسية.'
                    : 'For instant role previews, use any of the 5 Portal cards on the home page.'}
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-name-ar" className="block text-xs font-semibold text-slate-700 mb-1">
                      {isAr ? 'الاسم بالعربية' : 'Arabic Name'}
                    </label>
                    <input
                      id="reg-name-ar"
                      type="text"
                      value={nameAr}
                      onChange={(e) => setNameAr(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-name-en" className="block text-xs font-semibold text-slate-700 mb-1">
                      {isAr ? 'الاسم بالإنجليزية' : 'English Name'}
                    </label>
                    <input
                      id="reg-name-en"
                      type="text"
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? 'البريد الإلكتروني' : 'Email'}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    {isAr ? 'كلمة المرور (8+ أحرف)' : 'Password (8+ chars)'}
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="reg-role" className="block text-xs font-semibold text-slate-700 mb-1">
                      {isAr ? 'نوع الحساب' : 'Account Role'}
                    </label>
                    <select
                      id="reg-role"
                      value={regRole}
                      onChange={(e) =>
                        setRegRole(e.target.value as 'student' | 'teacher' | 'parent')
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="student">{isAr ? 'طالب' : 'Student'}</option>
                      <option value="teacher">{isAr ? 'معلم' : 'Teacher'}</option>
                      <option value="parent">{isAr ? 'ولي أمر' : 'Parent'}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="reg-school" className="block text-xs font-semibold text-slate-700 mb-1">
                      {isAr ? 'المدرسة' : 'School Tenant'}
                    </label>
                    <select
                      id="reg-school"
                      value={regSchool}
                      onChange={(e) => setRegSchool(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="school-cairo-future">
                        {isAr ? 'أكاديمية مستقبل القاهرة' : 'Cairo Future Academy'}
                      </option>
                      <option value="school-riyadh-pioneers">
                        {isAr ? 'مدارس رواد الرياض' : 'Riyadh Pioneers STEM'}
                      </option>
                    </select>
                  </div>
                </div>
                {regRole === 'student' && (
                  <div>
                    <label htmlFor="reg-age" className="block text-xs font-semibold text-slate-700 mb-1">
                      {isAr ? 'المستوى العمري' : 'Age Program Level'}
                    </label>
                    <select
                      id="reg-age"
                      value={regAge}
                      onChange={(e) => setRegAge(e.target.value as AgeLevel)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                    >
                      <option value="level1">{isAr ? '7–8 سنوات · مستكشف الذكاء الاصطناعي' : 'Ages 7–8 · AI Explorer'}</option>
                      <option value="level2">{isAr ? '9–10 سنوات · مستكشف الروبوتات' : 'Ages 9–10 · Robotics Explorer'}</option>
                      <option value="level3">{isAr ? '11–12 سنة · مبتكر المستقبل' : 'Ages 11–12 · Future Innovator'}</option>
                    </select>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isAr ? 'إنشاء الحساب والبدء' : 'Create Account & Start'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

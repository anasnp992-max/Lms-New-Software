'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Award, CheckCircle2, Printer, Search, ShieldCheck } from 'lucide-react';
import { checkCertificateEligibility } from '@/lib/domain-rules';
import { AGE_LEVEL_INFO, t } from '@/lib/i18n';
import type { CertificateRecord, Locale } from '@/lib/types';
import { usePlatform } from './PlatformContext';

export default function CertificateStudio({
  certificates,
  allowClaim = true,
}: {
  certificates: CertificateRecord[];
  allowClaim?: boolean;
}) {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [certLang, setCertLang] = useState<Locale>(locale);
  const [selectedCertId, setSelectedCertId] = useState<string>(certificates[0]?.id ?? '');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [verifyCodeInput, setVerifyCodeInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    verified: boolean;
    message: string;
  } | null>(null);
  const [claiming, setClaiming] = useState(false);

  const activeCert =
    certificates.find((c) => c.id === selectedCertId) ?? certificates[0] ?? null;

  const eligibility =
    data?.user.role === 'student'
      ? checkCertificateEligibility(
          data.progress,
          data.virtualProjects,
          data.teamProjects,
          3,
          1
        )
      : null;

  useEffect(() => {
    if (!activeCert) {
      return;
    }
    let cancelled = false;
    const verifyUrl = `${
      typeof window !== 'undefined' ? window.location.origin : 'https://fyntric.academy'
    }/?verify=${activeCert.verificationCode}`;
    void QRCode.toDataURL(verifyUrl, {
      width: 140,
      margin: 1,
      color: { dark: '#0F1F4B', light: '#FFFFFF' },
    }).then((url) => {
      if (!cancelled) setQrDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [activeCert]);

  async function handleClaim() {
    setClaiming(true);
    try {
      const res = await authedFetch('/api/student/progress', {
        method: 'POST',
        body: JSON.stringify({ action: 'claim_certificate' }),
      });
      if (res.ok) {
        await refreshData();
      }
    } finally {
      setClaiming(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!verifyCodeInput.trim()) return;
    const res = await fetch(
      `/api/certificates/verify?code=${encodeURIComponent(verifyCodeInput.trim())}`
    );
    const body = await res.json();
    if (res.ok && body.verified) {
      setVerifyResult({
        verified: true,
        message: isAr
          ? `شهادة معتمدة: ${body.certificate.studentName.ar} — ${body.certificate.schoolName.ar} (${body.certificate.certificateNumber})`
          : `Verified Official Certificate: ${body.certificate.studentName.en} — ${body.certificate.schoolName.en} (${body.certificate.certificateNumber})`,
      });
    } else {
      setVerifyResult({
        verified: false,
        message: isAr
          ? 'لم يتم العثور على شهادة مطابقة لهذا الرمز.'
          : 'No matching certificate found for that verification code.',
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls & Claim Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div>
          <h2 className="text-base font-bold text-[#0F1F4B]">
            {isAr ? 'نظام الشهادات المعتمدة ثنائية اللغة' : 'Verified Bilingual Certificate System'}
          </h2>
          {eligibility && (
            <p className="text-xs text-slate-600 mt-1">
              {t(eligibility.reason, locale)} ({eligibility.completedDaysCount}/
              {eligibility.requiredDays} {isAr ? 'أيام' : 'days'} ·{' '}
              {eligibility.projectCount}/{eligibility.requiredProjects}{' '}
              {isAr ? 'مشاريع' : 'projects'})
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {certificates.length > 1 && (
            <select
              aria-label="Select certificate"
              value={activeCert?.id ?? ''}
              onChange={(e) => setSelectedCertId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-xl bg-white"
            >
              {certificates.map((c) => (
                <option key={c.id} value={c.id}>
                  {t(c.studentName, locale)} · {c.certificateNumber}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setCertLang('ar')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                certLang === 'ar' ? 'bg-white text-[#0F1F4B] shadow-sm' : 'text-slate-600'
              }`}
            >
              {isAr ? 'نسخة عربية' : 'Arabic Edition'}
            </button>
            <button
              type="button"
              onClick={() => setCertLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                certLang === 'en' ? 'bg-white text-[#0F1F4B] shadow-sm' : 'text-slate-600'
              }`}
            >
              {isAr ? 'نسخة إنجليزية' : 'English Edition'}
            </button>
          </div>

          {allowClaim && eligibility?.eligible && !activeCert && (
            <button
              type="button"
              disabled={claiming}
              onClick={() => void handleClaim()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#0F1F4B] bg-[#FACC15] hover:bg-[#EAB308] rounded-xl cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>{isAr ? 'إصدار شهادتي الآن' : 'Issue My Certificate'}</span>
            </button>
          )}

          {activeCert && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isAr ? 'تحميل / طباعة PDF' : 'Download / Print PDF'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Rendered Bilingual Certificate */}
      {activeCert ? (
        <div
          dir={certLang === 'ar' ? 'rtl' : 'ltr'}
          className="print-certificate-only bg-white border-2 border-[#0F1F4B] rounded-2xl p-8 sm:p-12 relative overflow-hidden"
        >
          <div className="flex flex-wrap items-start justify-between gap-6 pb-6 border-b-2 border-[#E0ECFF]">
            <div>
              <div className="text-xs font-bold text-[#1D4ED8]">
                {certLang === 'ar'
                  ? 'فينتريك تك لحلول تقنية المعلومات'
                  : 'FYNTRIC TECH IT SOLUTIONS'}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0F1F4B] mt-1">
                {certLang === 'ar'
                  ? 'شهادة إتمام وإنجاز معتمدة'
                  : 'Certificate of Achievement'}
              </h3>
            </div>
            <div className="text-end font-mono-tabular text-xs text-slate-600">
              <div>{activeCert.certificateNumber}</div>
              <div className="mt-1">{activeCert.issuedAt}</div>
            </div>
          </div>

          <div className="py-10 text-center space-y-4">
            <p className="text-sm text-slate-600">
              {certLang === 'ar'
                ? 'تُمنح هذه الشهادة التقديرية إلى المبتكر الصغير'
                : 'This official certificate is proudly presented to'}
            </p>
            <div className="text-3xl sm:text-4xl font-bold text-[#1D4ED8]">
              {t(activeCert.studentName, certLang)}
            </div>
            <p className="text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
              {certLang === 'ar'
                ? `لإتمامه بنجاح متطلبات ${t(activeCert.courseName, 'ar')} (${t(
                    AGE_LEVEL_INFO[activeCert.ageLevel].name,
                    'ar'
                  )}) في ${t(activeCert.schoolName, 'ar')}.`
                : `For successfully completing ${t(activeCert.courseName, 'en')} (${t(
                    AGE_LEVEL_INFO[activeCert.ageLevel].name,
                    'en'
                  )}) at ${t(activeCert.schoolName, 'en')}.`}
            </p>
            <div className="pt-2 text-xs font-mono-tabular text-slate-600">
              {certLang === 'ar'
                ? `إجمالي نقاط الخبرة: ${activeCert.totalXp} XP · الأيام المنجزة: ${activeCert.completedDays}`
                : `Total XP Earned: ${activeCert.totalXp} XP · Verified Days Completed: ${activeCert.completedDays}`}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="font-bold text-[#0F1F4B]">
                {certLang === 'ar' ? 'المدير الأكاديمي — فينتريك' : 'Academic Director — Fyntric Tech'}
              </div>
              <div className="font-mono-tabular">
                {certLang === 'ar' ? 'رمز التحقق الفريد:' : 'Verification Code:'}{' '}
                <span className="font-bold text-[#1D4ED8]">{activeCert.verificationCode}</span>
              </div>
            </div>

            {qrDataUrl && (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="Certificate Verification QR Code"
                  className="w-24 h-24 rounded-lg border border-slate-200 p-1 bg-white"
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <Award className="w-10 h-10 text-[#EAB308] mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#0F1F4B]">
            {isAr ? 'لم يتم إصدار شهادة بعد' : 'No Certificate Issued Yet'}
          </h3>
          <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
            {eligibility
              ? t(eligibility.reason, locale)
              : isAr
                ? 'تصدر الشهادة تلقائياً عند استيفاء معايير إتمام الدروس والمشروع.'
                : 'Certificates unlock automatically once curriculum and project criteria are completed.'}
          </p>
        </div>
      )}

      {/* Certificate Verification Lookup */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 no-print">
        <div className="flex items-center gap-2 text-sm font-bold text-[#0F1F4B] mb-3">
          <ShieldCheck className="w-4 h-4 text-[#1D4ED8]" />
          <span>{isAr ? 'التحقق الإلكتروني من رمز الشهادة' : 'Verify a Certificate Code'}</span>
        </div>
        <form onSubmit={handleVerify} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={verifyCodeInput}
            onChange={(e) => setVerifyCodeInput(e.target.value)}
            placeholder={activeCert?.verificationCode ?? 'FYN-2026-XXXX-XXXX'}
            className="flex-1 min-w-[220px] px-4 py-2 text-sm font-mono-tabular border border-slate-300 rounded-xl"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white bg-[#0F1F4B] hover:bg-[#1E3A8A] rounded-xl cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{isAr ? 'تحقق الآن' : 'Verify Code'}</span>
          </button>
        </form>
        {verifyResult && (
          <div
            className={`mt-3 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              verifyResult.verified
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{verifyResult.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}

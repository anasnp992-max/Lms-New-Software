'use client';

import React, { useRef, useState } from 'react';
import {
  Bot,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Trash2,
  Volume2,
} from 'lucide-react';
import type { Locale } from '@/lib/types';
import { usePlatform } from './PlatformContext';

const SUGGESTED_QUESTIONS: Record<Locale, string[]> = {
  ar: [
    'لماذا تحتاج الروبوتات إلى الحساسات؟',
    'كيف ترى كاميرا الروبوت الألوان والأشكال؟',
    'كيف يحافظ الروبوت البشري على توازنه عند المشي؟',
    'ساعدني في فكرة روبوت يساعد مدرستي في إعادة التدوير!',
  ],
  en: [
    'Why do robots need sensors?',
    'How does a robot camera recognize colors and shapes?',
    'How do humanoid robots keep their balance while walking?',
    'Help me brainstorm a helpful robot for my school library!',
  ],
};

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export default function AiVoiceTutorModule() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [voiceLang, setVoiceLang] = useState<Locale>(locale);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const chats = data?.aiChats ?? [];
  const consentApproved = data?.user.parentConsentApproved ?? true;

  function speakReply(text: string, lang: Locale) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }

  function startVoiceInput() {
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setErrorMsg(
        isAr
          ? 'التعرف الصوتي المباشر غير مدعوم في هذا المتصفح — يمكنك كتابة سؤالك أو اختيار سؤال مقترح.'
          : 'Live microphone speech recognition is unavailable in this browser — type your question or pick a suggested prompt.'
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setErrorMsg(null);
    const rec = new SpeechRec();
    rec.lang = voiceLang === 'ar' ? 'ar-EG' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        setInputText(transcript);
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }

  async function sendQuestion(promptText: string) {
    const clean = promptText.trim();
    if (!clean || sending) return;
    setSending(true);
    setErrorMsg(null);

    try {
      const res = await authedFetch('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: clean,
          locale: voiceLang,
          ageLevel: data?.user.ageLevel ?? 'level2',
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setErrorMsg(body.error || 'Could not reach the AI Robot Tutor.');
      } else {
        setInputText('');
        await refreshData();
        if (body.reply) {
          speakReply(body.reply, voiceLang);
        }
      }
    } catch {
      setErrorMsg(
        isAr
          ? 'تعذر الاتصال بالمساعد الروبوتي حالياً.'
          : 'Unable to contact the AI Robot Tutor right now.'
      );
    } finally {
      setSending(false);
    }
  }

  async function clearHistory() {
    setSending(true);
    try {
      await authedFetch('/api/ai/chat', { method: 'DELETE' });
      await refreshData();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Chat Panel */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col min-h-[540px]">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1D4ED8] text-white flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F1F4B]">
                {isAr ? 'نور — المساعد الروبوتي الصوتي الآمن' : 'Noor — Child-Safe AI Voice Robot'}
              </h2>
              <p className="text-xs text-slate-500">
                {isAr
                  ? 'تحويل الصوت لنص (STT) · إجابات ذكية آمنة · نطق صوتي (TTS)'
                  : 'Speech-to-Text · Safe Educational AI · Text-to-Speech'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setVoiceLang('ar')}
                className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  voiceLang === 'ar'
                    ? 'bg-white text-[#0F1F4B] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setVoiceLang('en')}
                className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  voiceLang === 'en'
                    ? 'bg-white text-[#0F1F4B] shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => void clearHistory()}
              aria-label="Clear conversation history"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-red-600 transition-colors cursor-pointer"
              title={isAr ? 'مسح سجل المحادثة لحماية الخصوصية' : 'Clear conversation history'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[380px]">
          {!consentApproved && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
              {isAr
                ? 'موافقة ولي الأمر مطلوبة لتفعيل المحادثة الصوتية. يمكن لولي الأمر تفعيلها من بوابة ولي الأمر.'
                : 'Parent consent is paused for AI Voice conversations. A parent can re-enable it from the Parent Portal.'}
            </div>
          )}

          {chats.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {isAr
                ? 'مرحباً! اضغط على الميكروفون أو اختر سؤالاً من الأسئلة المقترحة للبدء.'
                : 'Hi Explorer! Tap the microphone or choose a suggested STEM question to start talking.'}
            </div>
          ) : (
            chats.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'child' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'child'
                      ? 'bg-[#1D4ED8] text-white'
                      : 'bg-[#F0F6FF] text-[#0F1F4B] border border-[#DBEAFE]'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.role === 'robot' && (
                    <button
                      type="button"
                      onClick={() => speakReply(msg.text, msg.locale)}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'استمع بصوت الروبوت' : 'Play Robot Voice'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {errorMsg && (
          <div className="mx-5 mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
            {errorMsg}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(inputText);
          }}
          className="p-4 border-t border-slate-100 flex items-center gap-2"
        >
          <button
            type="button"
            disabled={!consentApproved || sending}
            onClick={startVoiceInput}
            aria-label={listening ? 'Stop voice recording' : 'Start voice recording'}
            className={`p-3 rounded-xl transition-colors shrink-0 cursor-pointer disabled:opacity-50 ${
              listening
                ? 'bg-red-600 text-white'
                : 'bg-[#FACC15] text-[#0F1F4B] hover:bg-[#EAB308]'
            }`}
          >
            {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={!consentApproved || sending}
            placeholder={
              voiceLang === 'ar'
                ? 'اسأل الروبوت نور عن الحساسات أو الذكاء الاصطناعي...'
                : 'Ask Robot Noor about sensors, vision, or robotics...'
            }
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:border-[#1D4ED8] disabled:bg-slate-50"
          />

          <button
            type="submit"
            disabled={!consentApproved || sending || !inputText.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors shrink-0 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{sending ? (isAr ? 'يفكر...' : 'Thinking...') : isAr ? 'إرسال' : 'Ask'}</span>
          </button>
        </form>
      </div>

      {/* Right Column: Suggested Questions & Child Safety Guardrails */}
      <div className="lg:col-span-4 space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-[#0F1F4B] mb-3">
            {isAr ? 'أسئلة مقترحة للاستكشاف' : 'Suggested Discovery Questions'}
          </h3>
          <div className="space-y-2">
            {SUGGESTED_QUESTIONS[voiceLang].map((q) => (
              <button
                key={q}
                type="button"
                disabled={!consentApproved || sending}
                onClick={() => void sendQuestion(q)}
                className="w-full text-start p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F0F6FF] border border-slate-200 text-xs font-semibold text-[#0F1F4B] transition-colors cursor-pointer disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F1F4B]">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>{isAr ? 'ضوابط أمان الأطفال بالذكاء الاصطناعي' : 'Child-Safe AI Controls'}</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <li>
              ·{' '}
              {isAr
                ? 'محتوى معتمد لموضوعات الذكاء الاصطناعي والروبوتات والعلوم فقط.'
                : 'Restricted to approved STEM, AI, and robotics topics.'}
            </li>
            <li>
              ·{' '}
              {isAr
                ? 'مرشح أمان فوري يمنع الموضوعات الحساسة ولا يسمح بتصفح إنترنت مفتوح.'
                : 'Pre-flight moderation blocks sensitive topics with zero open web browsing.'}
            </li>
            <li>
              ·{' '}
              {isAr
                ? 'موافقة ولي الأمر قابلة للتفعيل أو الإيقاف في أي لحظة مع إمكانية مسح السجل.'
                : 'Parent consent toggleable at any time with one-click history deletion.'}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

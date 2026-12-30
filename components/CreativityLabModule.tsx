'use client';

import React, { useState } from 'react';
import { CheckCircle2, Palette, Save, Share2, Sparkles } from 'lucide-react';
import { usePlatform } from './PlatformContext';

const COLOR_SWATCHES = [
  { name: { ar: 'أزرق ملكي', en: 'Royal Blue' }, hex: '#1D4ED8' },
  { name: { ar: 'كحلي عميق', en: 'Deep Navy' }, hex: '#0F1F4B' },
  { name: { ar: 'سماوي مشرق', en: 'Sky Blue' }, hex: '#0284C7' },
  { name: { ar: 'أخضر مستدام', en: 'Eco Green' }, hex: '#059669' },
];

const ACCENT_SWATCHES = [
  { name: { ar: 'أصفر ساطع', en: 'Bright Yellow' }, hex: '#FACC15' },
  { name: { ar: 'سماوي فاتح', en: 'Light Cyan' }, hex: '#38BDF8' },
  { name: { ar: 'برتقالي دافئ', en: 'Warm Amber' }, hex: '#F59E0B' },
];

const SENSOR_OPTIONS = [
  { id: 'camera', ar: 'كاميرا رؤية حاسوبية', en: 'Computer Vision Camera' },
  { id: 'microphone', ar: 'مصفوفة ميكروفونات', en: 'Microphone Array' },
  { id: 'ultrasonic', ar: 'حساس مسافة (Ultrasonic)', en: 'Ultrasonic Distance' },
  { id: 'imu', ar: 'حساس توازن (IMU)', en: 'Gyroscope Balance (IMU)' },
  { id: 'touch', ar: 'حساس لمس آمن', en: 'Safe Touch Sensor' },
  { id: 'solar', ar: 'مستشعر طاقة شمسية', en: 'Solar Light Sensor' },
];

const ABILITY_OPTIONS = [
  { id: 'bilingual_tutor', ar: 'التحدث بالعربية والإنجليزية', en: 'Arabic & English Dialogue' },
  { id: 'obstacle_avoidance', ar: 'تجنب العقبات ذاتياً', en: 'Autonomous Obstacle Avoidance' },
  { id: 'eco_sorter', ar: 'فرز المواد وإعادة التدوير', en: 'Smart Recycling Sorting' },
  { id: 'storyteller', ar: 'سرد قصص تفاعلية للأطفال', en: 'Interactive Storyteller' },
  { id: 'classroom_helper', ar: 'مساعدة الطلاب في الفصل', en: 'Classroom Tool Helper' },
];

export default function CreativityLabModule() {
  const { locale, data, authedFetch, refreshData } = usePlatform();
  const isAr = locale === 'ar';

  const [robotName, setRobotName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#1D4ED8');
  const [accentColor, setAccentColor] = useState('#FACC15');
  const [headStyle, setHeadStyle] = useState<'friendly_visor' | 'classic_dome' | 'explorer_sensor'>(
    'friendly_visor'
  );
  const [chassisStyle, setChassisStyle] = useState<'humanoid_agile' | 'helper_compact' | 'rover_hybrid'>(
    'humanoid_agile'
  );
  const [personality, setPersonality] = useState<'curious' | 'helpful' | 'playful' | 'analytical'>(
    'helpful'
  );
  const [sensors, setSensors] = useState<string[]>(['camera', 'microphone', 'ultrasonic']);
  const [abilities, setAbilities] = useState<string[]>(['bilingual_tutor', 'obstacle_avoidance']);
  const [purpose, setPurpose] = useState('');
  const [sharedWithTeacher, setSharedWithTeacher] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const savedProjects = data?.virtualProjects ?? [];

  function toggleItem(list: string[], setList: (v: string[]) => void, id: string) {
    if (list.includes(id)) {
      if (list.length > 1) setList(list.filter((item) => item !== id));
    } else {
      setList([...list, id]);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (robotName.trim().length < 2 || purpose.trim().length < 5) {
      setFeedback(
        isAr
          ? 'يرجى كتابة اسم الروبوت وهدفه التعليمي أو الإنساني (5 أحرف على الأقل).'
          : 'Please enter your robot name and its helpful purpose (at least 5 characters).'
      );
      return;
    }

    setSaving(true);
    try {
      const res = await authedFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          kind: 'virtual',
          robotName: robotName.trim(),
          appearance: { primaryColor, accentColor, headStyle, chassisStyle },
          personality,
          components: ['head', 'body', 'arms', 'legs', 'battery'],
          sensors,
          abilities,
          purpose: purpose.trim(),
          sharedWithTeacher,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        setFeedback(body.error || 'Could not save robot design.');
      } else {
        setFeedback(
          isAr
            ? `تم حفظ روبوتك "${robotName}" ومشاركته بنجاح (+100 XP)!`
            : `Saved your custom robot "${robotName}" (+100 XP earned)!`
        );
        setRobotName('');
        setPurpose('');
        await refreshData();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Live Virtual Robot Preview Canvas */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#0F1F4B]">
                {isAr ? 'معاينة روبوتك المباشرة' : 'Live Robot Prototype Preview'}
              </h2>
              <Palette className="w-4 h-4 text-[#1D4ED8]" />
            </div>

            <div className="rounded-2xl bg-[#F0F6FF] border border-[#DBEAFE] p-6 flex flex-col items-center justify-center min-h-[320px]">
              <svg
                viewBox="0 0 240 280"
                className="w-56 h-64"
                role="img"
                aria-label="Custom Virtual Robot Preview"
              >
                {/* Ground shadow */}
                <ellipse cx="120" cy="264" rx="64" ry="10" fill="#0F1F4B" opacity="0.14" />
                {/* Antenna / Explorer sensor */}
                {headStyle === 'explorer_sensor' && (
                  <>
                    <line x1="120" y1="22" x2="120" y2="42" stroke="#0F1F4B" strokeWidth="4" />
                    <circle cx="120" cy="18" r="7" fill={accentColor} />
                  </>
                )}
                {/* Head */}
                <rect
                  x="76"
                  y="38"
                  width="88"
                  height="64"
                  rx={headStyle === 'classic_dome' ? 32 : 18}
                  fill="#FFFFFF"
                  stroke={primaryColor}
                  strokeWidth="5"
                />
                {/* Visor */}
                <rect x="88" y="54" width="64" height="28" rx="10" fill="#0F1F4B" />
                <circle cx="106" cy="68" r="6" fill={accentColor} />
                <circle cx="134" cy="68" r="6" fill={accentColor} />
                {/* Ear microphones */}
                <rect x="64" y="58" width="10" height="22" rx="5" fill={accentColor} />
                <rect x="166" y="58" width="10" height="22" rx="5" fill={accentColor} />
                {/* Neck */}
                <rect x="108" y="102" width="24" height="12" fill="#0F1F4B" />
                {/* Torso */}
                <rect
                  x={chassisStyle === 'helper_compact' ? 68 : 74}
                  y="114"
                  width={chassisStyle === 'helper_compact' ? 104 : 92}
                  height="80"
                  rx="18"
                  fill={primaryColor}
                />
                {/* Chest Sensor Panel */}
                <rect x="92" y="132" width="56" height="24" rx="8" fill="#0F1F4B" />
                <circle cx="108" cy="144" r="5" fill="#38BDF8" />
                <circle cx="132" cy="144" r="5" fill="#38BDF8" />
                {/* Battery indicator */}
                <rect x="104" y="164" width="32" height="16" rx="4" fill={accentColor} />
                {/* Arms */}
                <rect x="44" y="122" width="22" height="64" rx="11" fill="#FFFFFF" stroke={primaryColor} strokeWidth="4" />
                <rect x="174" y="122" width="22" height="64" rx="11" fill="#FFFFFF" stroke={primaryColor} strokeWidth="4" />
                <circle cx="55" cy="134" r="6" fill={accentColor} />
                <circle cx="185" cy="134" r="6" fill={accentColor} />
                {/* Legs or Rover Wheels */}
                {chassisStyle === 'rover_hybrid' ? (
                  <>
                    <rect x="74" y="198" width="92" height="22" rx="10" fill="#0F1F4B" />
                    <circle cx="88" cy="234" r="20" fill="#0F1F4B" stroke={accentColor} strokeWidth="5" />
                    <circle cx="152" cy="234" r="20" fill="#0F1F4B" stroke={accentColor} strokeWidth="5" />
                  </>
                ) : (
                  <>
                    <rect x="86" y="196" width="24" height="54" rx="10" fill="#FFFFFF" stroke={primaryColor} strokeWidth="4" />
                    <rect x="130" y="196" width="24" height="54" rx="10" fill="#FFFFFF" stroke={primaryColor} strokeWidth="4" />
                    <rect x="80" y="244" width="34" height="14" rx="6" fill="#0F1F4B" />
                    <rect x="126" y="244" width="34" height="14" rx="6" fill="#0F1F4B" />
                  </>
                )}
              </svg>

              <div className="mt-3 text-center">
                <div className="text-base font-bold text-[#0F1F4B]">
                  {robotName.trim() || (isAr ? 'روبوتك المبتكر' : 'Your Custom Robot')}
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  {sensors.length} {isAr ? 'حساسات' : 'Sensors'} · {abilities.length}{' '}
                  {isAr ? 'قدرات ذكية' : 'Smart Abilities'}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500">
            {isAr
              ? 'احفظ تصميمك لكسب +100 نقطة خبرة وإظهاره في لوحة المعلم ومشاريعك.'
              : 'Save your design to earn +100 XP and display it in My Projects & Teacher Review.'}
          </div>
        </div>

        {/* Customization Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-[#0F1F4B]">
              {isAr ? 'استوديو تصميم الروبوت (مختبر الإبداع)' : 'Creativity Lab Robot Studio'}
            </h2>
            <Sparkles className="w-4 h-4 text-[#EAB308]" />
          </div>

          {feedback && (
            <div className="p-3.5 rounded-xl bg-[#F0F6FF] border border-[#BFDBFE] text-xs font-bold text-[#0F1F4B]">
              {feedback}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="robot-name" className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'اسم الروبوت' : 'Robot Name'}
              </label>
              <input
                id="robot-name"
                type="text"
                value={robotName}
                onChange={(e) => setRobotName(e.target.value)}
                placeholder={isAr ? 'مثال: أمل-2030' : 'e.g. Amal-2030'}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
              />
            </div>

            <div>
              <label htmlFor="robot-personality" className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'شخصية الروبوت' : 'Robot Personality'}
              </label>
              <select
                id="robot-personality"
                value={personality}
                onChange={(e) =>
                  setPersonality(
                    e.target.value as 'curious' | 'helpful' | 'playful' | 'analytical'
                  )
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="helpful">{isAr ? 'مساعد وودود' : 'Helpful & Kind'}</option>
                <option value="curious">{isAr ? 'فضولي ومستكشف' : 'Curious Explorer'}</option>
                <option value="playful">{isAr ? 'مرح ومبدع' : 'Playful & Creative'}</option>
                <option value="analytical">{isAr ? 'ذكي ومحلل علمي' : 'Analytical Scientist'}</option>
              </select>
            </div>
          </div>

          {/* Colors & Body Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">
                {isAr ? 'لون الهيكل الأساسي' : 'Primary Armor Color'}
              </span>
              <div className="flex items-center gap-2">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.name.en}
                    onClick={() => setPrimaryColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-8 h-8 rounded-lg cursor-pointer transition-transform ${
                      primaryColor === c.hex ? 'ring-2 ring-offset-2 ring-[#0F1F4B] scale-105' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700 mb-2">
                {isAr ? 'لون التفاصيل والمفاصل' : 'Accent Joint Color'}
              </span>
              <div className="flex items-center gap-2">
                {ACCENT_SWATCHES.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.name.en}
                    onClick={() => setAccentColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-8 h-8 rounded-lg cursor-pointer transition-transform ${
                      accentColor === c.hex ? 'ring-2 ring-offset-2 ring-[#0F1F4B] scale-105' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="head-style" className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'تصميم الرأس' : 'Head Design'}
              </label>
              <select
                id="head-style"
                value={headStyle}
                onChange={(e) =>
                  setHeadStyle(
                    e.target.value as 'friendly_visor' | 'classic_dome' | 'explorer_sensor'
                  )
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="friendly_visor">{isAr ? 'شاشة ودودة حديثة' : 'Friendly Visor'}</option>
                <option value="classic_dome">{isAr ? 'قبة مستديرة كلاسيكية' : 'Classic Rounded Dome'}</option>
                <option value="explorer_sensor">{isAr ? 'رأس مستكشف بهوائي ذكي' : 'Explorer Antenna Head'}</option>
              </select>
            </div>
            <div>
              <label htmlFor="chassis-style" className="block text-xs font-bold text-slate-700 mb-1">
                {isAr ? 'نظام الحركة والهيكل' : 'Mobility & Chassis'}
              </label>
              <select
                id="chassis-style"
                value={chassisStyle}
                onChange={(e) =>
                  setChassisStyle(
                    e.target.value as 'humanoid_agile' | 'helper_compact' | 'rover_hybrid'
                  )
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
              >
                <option value="humanoid_agile">{isAr ? 'بشري مرن بساقين' : 'Agile Bipedal Humanoid'}</option>
                <option value="helper_compact">{isAr ? 'مساعد مدرسي مدمج' : 'Compact Classroom Helper'}</option>
                <option value="rover_hybrid">{isAr ? 'هجين بعجلات استكشاف' : 'Hybrid Rover Wheels'}</option>
              </select>
            </div>
          </div>

          {/* Sensors Selection */}
          <div>
            <span className="block text-xs font-bold text-slate-700 mb-2">
              {isAr ? 'اختيار الحساسات' : 'Select Sensors'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SENSOR_OPTIONS.map((s) => {
                const active = sensors.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleItem(sensors, setSensors, s.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border text-start cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                        : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                    }`}
                  >
                    {isAr ? s.ar : s.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Abilities Selection */}
          <div>
            <span className="block text-xs font-bold text-slate-700 mb-2">
              {isAr ? 'قدرات الروبوت الذكية' : 'Smart Abilities'}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ABILITY_OPTIONS.map((a) => {
                const active = abilities.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => toggleItem(abilities, setAbilities, a.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border text-start cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0F1F4B] text-white border-[#0F1F4B]'
                        : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                    }`}
                  >
                    {isAr ? a.ar : a.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Purpose */}
          <div>
            <label htmlFor="robot-purpose" className="block text-xs font-bold text-slate-700 mb-1">
              {isAr ? 'هدف الروبوت (كيف يساعد الناس؟)' : 'Robot Purpose (How does it help people?)'}
            </label>
            <textarea
              id="robot-purpose"
              rows={2}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder={
                isAr
                  ? 'اشرح كيف سيساعد روبوتك الطلاب أو العائلة أو البيئة...'
                  : 'Explain how your robot helps classmates, families, or the environment...'
              }
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={sharedWithTeacher}
                onChange={(e) => setSharedWithTeacher(e.target.checked)}
                className="accent-[#1D4ED8] w-4 h-4"
              />
              <Share2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>{isAr ? 'مشاركة التصميم مع المعلم للتقييم' : 'Share design with teacher for review'}</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-[#0F1F4B] bg-[#FACC15] hover:bg-[#EAB308] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>
                {saving
                  ? isAr
                    ? 'جاري الحفظ...'
                    : 'Saving...'
                  : isAr
                    ? 'حفظ الروبوت في مشاريعي'
                    : 'Save Robot Project'}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Saved Virtual Robots Gallery */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <h3 className="text-base font-bold text-[#0F1F4B] mb-4">
          {isAr ? 'روبوتاتي المحفوظة في مختبر الإبداع' : 'My Saved Virtual Robots'} ({savedProjects.length})
        </h3>
        {savedProjects.length === 0 ? (
          <p className="text-sm text-slate-500">
            {isAr
              ? 'لم تحفظ أي روبوت بعد — صمم أول روبوت افتراضي بالأعلى!'
              : 'No saved virtual robots yet — build your first one above!'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedProjects.map((proj) => (
              <div
                key={proj.id}
                className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-slate-300"
                      style={{ backgroundColor: proj.appearance.primaryColor }}
                    />
                    <h4 className="text-sm font-bold text-[#0F1F4B]">{proj.robotName}</h4>
                  </div>
                  {proj.teacherScore !== undefined && (
                    <span className="text-xs font-mono-tabular font-bold text-emerald-700">
                      {proj.teacherScore}/100
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{proj.purpose}</p>
                <div className="text-[11px] text-slate-500">
                  {proj.sensors.join(' · ')}
                </div>
                {proj.teacherFeedback && (
                  <div className="pt-2 border-t border-slate-200 text-xs text-[#1D4ED8] flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{proj.teacherFeedback}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import type { AgeLevel, BilingualText, Locale, UserRole } from './types';

export function t(text: BilingualText, locale: Locale): string {
  return locale === 'ar' ? text.ar : text.en;
}

export const ROLE_LABELS: Record<UserRole, BilingualText> = {
  student: { ar: 'بوابة الطالب', en: 'Student Portal' },
  teacher: { ar: 'لوحة المعلم', en: 'Teacher Dashboard' },
  parent: { ar: 'بوابة ولي الأمر', en: 'Parent Portal' },
  school_admin: { ar: 'إدارة المدرسة', en: 'School Admin' },
  super_admin: { ar: 'إدارة المنصة (SaaS)', en: 'Super Admin' },
};

export const AGE_LEVEL_INFO: Record<
  AgeLevel,
  { name: BilingualText; ageRange: BilingualText; focus: BilingualText }
> = {
  level1: {
    name: { ar: 'مستكشف الذكاء الاصطناعي', en: 'AI Explorer' },
    ageRange: { ar: '7–8 سنوات', en: 'Ages 7–8' },
    focus: {
      ar: 'مقدمة الذكاء الاصطناعي · الإنسان مقابل الروبوت · الألعاب والملاحظة',
      en: 'Intro to AI · Human vs Robot · Observation & Guided Voice',
    },
  },
  level2: {
    name: { ar: 'مستكشف الروبوتات', en: 'Robotics Explorer' },
    ageRange: { ar: '9–10 سنوات', en: 'Ages 9–10' },
    focus: {
      ar: 'الحساسات والمحركات · الكاميرا والرؤية · الحركة والسمع · المشاريع',
      en: 'Sensors & Motors · Computer Vision · Movement & Robotics Labs',
    },
  },
  level3: {
    name: { ar: 'مبتكر المستقبل', en: 'Future Innovator' },
    ageRange: { ar: '11–12 سنة', en: 'Ages 11–12' },
    focus: {
      ar: 'مفاهيم AI المتقدمة · تصميم الروبوت الذكي · مشاريع الابتكار والعروض',
      en: 'Advanced AI · Smart Robot Architecture · Team Innovation Pitches',
    },
  },
};

export const UI_COPY = {
  brandName: { ar: 'فينتريك للروبوتات', en: 'Fyntric Robotics' },
  companyFull: {
    ar: 'فينتريك تك لحلول تقنية المعلومات',
    en: 'Fyntric Tech IT Solutions',
  },
  heroTitle: {
    ar: 'منصة الذكاء الاصطناعي والروبوتات البشرية لصنّاع المستقبل',
    en: 'AI & Humanoid Robotics Platform for Young Future Innovators',
  },
  heroSubtitle: {
    ar: 'منظومة تعليمية متكاملة ثنائية اللغة للأطفال من 7 إلى 12 عاماً في مصر ودول الخليج — استكشف الروبوتات ثلاثية الأبعاد، تحاور مع المساعد الصوتي الآمن، وابتكر مشاريع المستقبل.',
    en: 'Bilingual multi-tenant EdTech ecosystem for children aged 7–12 across Egypt & the GCC — explore 3D humanoid X-ray anatomy, converse with a child-safe AI robot, and build real-world innovations.',
  },
  enterPortal: { ar: 'دخول البوابة التعليمية', en: 'Launch Learning Portal' },
  signIn: { ar: 'تسجيل الدخول', en: 'Sign In' },
  signOut: { ar: 'تسجيل الخروج', en: 'Sign Out' },
  switchLang: { ar: 'English', en: 'العربية' },
  pilotCurriculum: { ar: 'المنهج', en: 'Curriculum' },
  ageTracks: { ar: 'المسارات العمرية', en: 'Age Levels' },
  labs3d: { ar: 'المختبرات 3D/VR', en: '3D & VR Labs' },
  rolePortals: { ar: 'البوابات الخمس', en: '5 Role Portals' },
};

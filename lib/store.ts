import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { hashPassword } from './auth';
import { INITIAL_CURRICULUM } from './curriculum-data';
import { generateVerificationCode } from './domain-rules';
import type {
  AuditLogEntry,
  FyntricDatabase,
  UserAccount,
  UserRole,
} from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_FILE = path.join(DATA_DIR, 'fyntric-store.json');

declare global {
  var _fyntricDbCache: FyntricDatabase | undefined;
}

function createSeedUser(
  params: Omit<UserAccount, 'passwordHash' | 'passwordSalt'> & {
    initialPass: string;
  }
): UserAccount {
  const { hash, salt } = hashPassword(params.initialPass);
  return {
    id: params.id,
    schoolId: params.schoolId,
    role: params.role,
    name: params.name,
    email: params.email,
    passwordHash: hash,
    passwordSalt: salt,
    ageLevel: params.ageLevel,
    classId: params.classId,
    childUserId: params.childUserId,
    xp: params.xp,
    badges: params.badges,
    parentConsentApproved: params.parentConsentApproved,
    preferredLocale: params.preferredLocale,
    createdAt: params.createdAt,
  };
}

function buildSeedDatabase(): FyntricDatabase {
  const now = '2026-12-20T09:00:00.000Z';
  const pilotPass = 'FyntricPilot2026!';

  return {
    schools: [
      {
        id: 'school-cairo-future',
        name: {
          ar: 'أكاديمية مستقبل القاهرة للابتكار',
          en: 'Cairo Future Innovation Academy',
        },
        country: 'EG',
        city: { ar: 'القاهرة الجديدة، مصر', en: 'New Cairo, Egypt' },
        status: 'active',
        plan: 'school_annual',
        billingCycle: 'annual',
        currency: 'EGP',
        monthlyFee: 45000,
        maxStudents: 250,
        subscriptionExpiresAt: '2027-11-30',
        paymentGateway: 'paymob_eg',
        createdAt: '2026-09-01T08:00:00.000Z',
      },
      {
        id: 'school-riyadh-pioneers',
        name: {
          ar: 'مدارس رواد الرياض للعلوم والتقنية',
          en: 'Riyadh Pioneers STEM Academy',
        },
        country: 'SA',
        city: { ar: 'الرياض، المملكة العربية السعودية', en: 'Riyadh, Saudi Arabia' },
        status: 'active',
        plan: 'enterprise_gcc',
        billingCycle: 'annual',
        currency: 'SAR',
        monthlyFee: 14500,
        maxStudents: 500,
        subscriptionExpiresAt: '2027-09-15',
        paymentGateway: 'moyasar_sa',
        createdAt: '2026-09-10T08:00:00.000Z',
      },
      {
        id: 'school-dubai-horizon',
        name: {
          ar: 'مدرسة أفق دبي للذكاء الاصطناعي',
          en: 'Dubai Horizon AI School',
        },
        country: 'AE',
        city: { ar: 'دبي، الإمارات العربية المتحدة', en: 'Dubai, UAE' },
        status: 'pending',
        plan: 'pilot',
        billingCycle: 'monthly',
        currency: 'AED',
        monthlyFee: 8900,
        maxStudents: 150,
        subscriptionExpiresAt: '2027-02-28',
        paymentGateway: 'telr_gcc',
        createdAt: '2026-12-18T11:30:00.000Z',
      },
    ],
    classrooms: [
      {
        id: 'class-cairo-l2',
        schoolId: 'school-cairo-future',
        name: {
          ar: 'فصل مستكشفي الروبوتات (9–10 سنوات)',
          en: 'Robotics Explorers Cohort (Ages 9–10)',
        },
        ageLevel: 'level2',
        teacherId: 'user-teacher-cairo',
        unlockedDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        schedule: {
          ar: 'الأحد – الخميس · 9:00 ص – 12:00 ظ',
          en: 'Sun–Thu · 9:00 AM – 12:00 PM',
        },
      },
      {
        id: 'class-cairo-l1',
        schoolId: 'school-cairo-future',
        name: {
          ar: 'فصل مستكشفي الذكاء الاصطناعي (7–8 سنوات)',
          en: 'AI Explorers Cohort (Ages 7–8)',
        },
        ageLevel: 'level1',
        teacherId: 'user-teacher-cairo',
        unlockedDays: [1, 2, 3, 4, 5],
        schedule: {
          ar: 'الأحد – الخميس · 12:30 ظ – 3:30 م',
          en: 'Sun–Thu · 12:30 PM – 3:30 PM',
        },
      },
      {
        id: 'class-riyadh-l3',
        schoolId: 'school-riyadh-pioneers',
        name: {
          ar: 'فصل مبتكري المستقبل (11–12 سنة)',
          en: 'Future Innovators Cohort (Ages 11–12)',
        },
        ageLevel: 'level3',
        teacherId: 'user-teacher-riyadh',
        unlockedDays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        schedule: {
          ar: 'الأحد – الخميس · 8:30 ص – 11:30 ص',
          en: 'Sun–Thu · 8:30 AM – 11:30 AM',
        },
      },
    ],
    users: [
      createSeedUser({
        id: 'user-student-omar',
        schoolId: 'school-cairo-future',
        role: 'student',
        name: { ar: 'عمر حسن', en: 'Omar Hassan' },
        email: 'omar.student@cairofuture.edu.eg',
        ageLevel: 'level2',
        classId: 'class-cairo-l2',
        xp: 640,
        badges: ['ai_pioneer', 'vision_master', 'robot_creator'],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-student-salma',
        schoolId: 'school-cairo-future',
        role: 'student',
        name: { ar: 'سلمى كريم', en: 'Salma Karim' },
        email: 'salma.student@cairofuture.edu.eg',
        ageLevel: 'level2',
        classId: 'class-cairo-l2',
        xp: 790,
        badges: ['ai_pioneer', 'vision_master', 'robot_creator', 'vr_voyager'],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-student-youssef',
        schoolId: 'school-cairo-future',
        role: 'student',
        name: { ar: 'يوسف طارق', en: 'Youssef Tarek' },
        email: 'youssef.student@cairofuture.edu.eg',
        ageLevel: 'level1',
        classId: 'class-cairo-l1',
        xp: 410,
        badges: ['ai_pioneer'],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-teacher-cairo',
        schoolId: 'school-cairo-future',
        role: 'teacher',
        name: { ar: 'أ. نادية السيد', en: 'Ms. Nadia El-Sayed' },
        email: 'nadia.teacher@cairofuture.edu.eg',
        xp: 0,
        badges: [],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-parent-tariq',
        schoolId: 'school-cairo-future',
        role: 'parent',
        name: { ar: 'د. طارق حسن', en: 'Dr. Tariq Hassan' },
        email: 'tariq.parent@cairofuture.edu.eg',
        childUserId: 'user-student-omar',
        xp: 0,
        badges: [],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-schooladmin-cairo',
        schoolId: 'school-cairo-future',
        role: 'school_admin',
        name: { ar: 'م. ليلى منصور', en: 'Eng. Layla Mansour' },
        email: 'admin@cairofuture.edu.eg',
        xp: 0,
        badges: [],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-student-faisal',
        schoolId: 'school-riyadh-pioneers',
        role: 'student',
        name: { ar: 'فيصل العتيبي', en: 'Faisal Al-Otaibi' },
        email: 'faisal.student@riyadhpioneers.edu.sa',
        ageLevel: 'level3',
        classId: 'class-riyadh-l3',
        xp: 920,
        badges: ['ai_pioneer', 'vision_master', 'robot_creator', 'team_innovator', 'vr_voyager'],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-teacher-riyadh',
        schoolId: 'school-riyadh-pioneers',
        role: 'teacher',
        name: { ar: 'أ. خالد الدوسري', en: 'Mr. Khalid Al-Dosari' },
        email: 'khalid.teacher@riyadhpioneers.edu.sa',
        xp: 0,
        badges: [],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
      createSeedUser({
        id: 'user-superadmin-fyntric',
        schoolId: null,
        role: 'super_admin',
        name: { ar: 'إدارة منصة فينتريك', en: 'Fyntric Platform Super Admin' },
        email: 'superadmin@fyntrictech.com',
        xp: 0,
        badges: [],
        parentConsentApproved: true,
        preferredLocale: 'ar',
        createdAt: now,
        initialPass: pilotPass,
      }),
    ],
    curriculum: INITIAL_CURRICULUM,
    progress: [
      {
        id: 'prog-omar-1',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        day: 1,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 200,
        updatedAt: '2026-12-21T10:00:00.000Z',
      },
      {
        id: 'prog-omar-2',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        day: 2,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 220,
        updatedAt: '2026-12-22T10:30:00.000Z',
      },
      {
        id: 'prog-omar-3',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        day: 3,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 220,
        updatedAt: '2026-12-23T11:15:00.000Z',
      },
      {
        id: 'prog-salma-1',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-salma',
        day: 1,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 200,
        updatedAt: '2026-12-21T10:15:00.000Z',
      },
      {
        id: 'prog-salma-2',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-salma',
        day: 2,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 220,
        updatedAt: '2026-12-22T10:40:00.000Z',
      },
      {
        id: 'prog-salma-3',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-salma',
        day: 3,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 220,
        updatedAt: '2026-12-23T11:45:00.000Z',
      },
      {
        id: 'prog-faisal-1',
        schoolId: 'school-riyadh-pioneers',
        studentId: 'user-student-faisal',
        day: 1,
        lessonCompleted: true,
        challengeCompleted: true,
        quizScore: 100,
        quizPassed: true,
        xpEarned: 200,
        updatedAt: '2026-12-21T09:00:00.000Z',
      },
    ],
    virtualProjects: [
      {
        id: 'vproj-omar-1',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        studentName: { ar: 'عمر حسن', en: 'Omar Hassan' },
        robotName: 'نور-7 (Noor-7)',
        appearance: {
          primaryColor: '#1D4ED8',
          accentColor: '#FACC15',
          headStyle: 'friendly_visor',
          chassisStyle: 'humanoid_agile',
        },
        personality: 'helpful',
        components: ['head', 'arms', 'legs', 'battery'],
        sensors: ['camera', 'microphone', 'ultrasonic'],
        abilities: ['bilingual_tutor', 'book_finder', 'obstacle_avoidance'],
        purpose:
          'مساعد مكتبة مدرسية يرشد الطلاب للكتب العلمية باللغتين العربية والإنجليزية',
        sharedWithTeacher: true,
        teacherScore: 95,
        teacherFeedback: 'تصميم ممتاز! اختيار حساس المسافة والكاميرا متناسق جداً مع مهمة المكتبة.',
        createdAt: '2026-12-24T11:00:00.000Z',
      },
      {
        id: 'vproj-faisal-1',
        schoolId: 'school-riyadh-pioneers',
        studentId: 'user-student-faisal',
        studentName: { ar: 'فيصل العتيبي', en: 'Faisal Al-Otaibi' },
        robotName: 'سند-X (Sanad-X)',
        appearance: {
          primaryColor: '#0F1F4B',
          accentColor: '#38BDF8',
          headStyle: 'explorer_sensor',
          chassisStyle: 'rover_hybrid',
        },
        personality: 'analytical',
        components: ['head', 'body', 'battery', 'motors'],
        sensors: ['camera', 'soil_moisture', 'solar_tracker'],
        abilities: ['eco_monitor', 'smart_irrigation'],
        purpose: 'Smart desert-garden solar care robot for school sustainability labs',
        sharedWithTeacher: true,
        teacherScore: 98,
        teacherFeedback: 'Outstanding integration of sustainability and sensor engineering.',
        createdAt: '2026-12-24T12:15:00.000Z',
      },
    ],
    teamProjects: [
      {
        id: 'tproj-cairo-1',
        schoolId: 'school-cairo-future',
        classId: 'class-cairo-l2',
        studentId: 'user-student-omar',
        teamName: 'فريق نجوم النيل للروبوتات (Nile Robotics Stars)',
        robotName: 'صديق البيئة الذكي (EcoBuddy-EG)',
        problem:
          'صعوبة فرز النفايات البلاستيكية والورقية داخل ساحة المدرسة خلال الفسحة',
        solution:
          'روبوت بشري متحرك يستخدم كاميرا رؤية حاسوبية لتمييز المواد وإرشاد الطلاب لصندوق التدوير الصحيح مع تشجيع صوتي.',
        targetUsers: 'طلاب المرحلة الابتدائية والمعلمون في المدرسة',
        requiredSensors: ['Stereo Vision Camera', 'Ultrasonic Distance', 'Microphone Array'],
        robotFunctions: [
          'تمييز البلاستيك والورق بصرياً',
          'التحدث بالعربية والإنجليزية لتشجيع الطلاب',
          'تجنب العقبات في ساحة المدرسة',
        ],
        description:
          'مشروع فريق مستكشفي الروبوتات لتحويل إعادة التدوير إلى تجربة تفاعلية ممتعة في المدرسة.',
        presentationPitch:
          'مع صديق البيئة الذكي نحول كل زجاجة بلاستيكية إلى نقطة خضراء لمدرستنا!',
        status: 'submitted',
        createdAt: '2026-12-25T10:00:00.000Z',
        updatedAt: '2026-12-25T10:00:00.000Z',
      },
    ],
    attendance: [
      {
        id: 'att-1',
        schoolId: 'school-cairo-future',
        classId: 'class-cairo-l2',
        studentId: 'user-student-omar',
        date: '2026-12-24',
        status: 'present',
        recordedBy: 'user-teacher-cairo',
      },
      {
        id: 'att-2',
        schoolId: 'school-cairo-future',
        classId: 'class-cairo-l2',
        studentId: 'user-student-salma',
        date: '2026-12-24',
        status: 'present',
        recordedBy: 'user-teacher-cairo',
      },
      {
        id: 'att-3',
        schoolId: 'school-cairo-future',
        classId: 'class-cairo-l2',
        studentId: 'user-student-omar',
        date: '2026-12-25',
        status: 'present',
        recordedBy: 'user-teacher-cairo',
      },
      {
        id: 'att-4',
        schoolId: 'school-cairo-future',
        classId: 'class-cairo-l2',
        studentId: 'user-student-salma',
        date: '2026-12-25',
        status: 'late',
        recordedBy: 'user-teacher-cairo',
      },
    ],
    certificates: [
      {
        id: 'cert-omar-2026',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        studentName: { ar: 'عمر حسن', en: 'Omar Hassan' },
        schoolName: {
          ar: 'أكاديمية مستقبل القاهرة للابتكار',
          en: 'Cairo Future Innovation Academy',
        },
        courseName: {
          ar: 'برنامج الذكاء الاصطناعي والروبوتات البشرية (المستوى الثاني)',
          en: 'AI & Humanoid Robotics Explorer Program (Level 2)',
        },
        ageLevel: 'level2',
        certificateNumber: 'FYN-EG-2026-0041',
        verificationCode: generateVerificationCode(
          'user-student-omar',
          'school-cairo-future',
          2026
        ),
        issuedAt: '2026-12-26',
        totalXp: 640,
        completedDays: 3,
      },
    ],
    invoices: [
      {
        id: 'inv-1',
        schoolId: 'school-cairo-future',
        schoolName: {
          ar: 'أكاديمية مستقبل القاهرة للابتكار',
          en: 'Cairo Future Innovation Academy',
        },
        invoiceNumber: 'INV-2026-1001',
        amount: 45000,
        currency: 'EGP',
        status: 'paid',
        periodLabel: { ar: 'ديسمبر 2026 · خطة المدارس السنوية', en: 'Dec 2026 · Annual School Plan' },
        issuedAt: '2026-12-01',
      },
      {
        id: 'inv-2',
        schoolId: 'school-riyadh-pioneers',
        schoolName: {
          ar: 'مدارس رواد الرياض للعلوم والتقنية',
          en: 'Riyadh Pioneers STEM Academy',
        },
        invoiceNumber: 'INV-2026-1002',
        amount: 14500,
        currency: 'SAR',
        status: 'paid',
        periodLabel: { ar: 'ديسمبر 2026 · باقة الخليج للمؤسسات', en: 'Dec 2026 · Enterprise GCC Plan' },
        issuedAt: '2026-12-05',
      },
      {
        id: 'inv-3',
        schoolId: 'school-dubai-horizon',
        schoolName: {
          ar: 'مدرسة أفق دبي للذكاء الاصطناعي',
          en: 'Dubai Horizon AI School',
        },
        invoiceNumber: 'INV-2026-1003',
        amount: 8900,
        currency: 'AED',
        status: 'pending',
        periodLabel: { ar: 'يناير 2027 · الباقة التجريبية', en: 'Jan 2027 · Pilot Launch Plan' },
        issuedAt: '2026-12-20',
      },
    ],
    aiChats: [
      {
        id: 'chat-seed-1',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        role: 'child',
        locale: 'ar',
        text: 'لماذا تحتاج الروبوتات إلى الحساسات؟',
        createdAt: '2026-12-25T14:00:00.000Z',
      },
      {
        id: 'chat-seed-2',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        role: 'robot',
        locale: 'ar',
        text: 'الحساسات تساعدني على ملاحظة العالم من حولي، تماماً كما تساعدك عيناك وأذناك! فالكاميرا هي عيني، والميكروفون هو أذني، وحساس المسافة يحميني من الاصطدام.',
        createdAt: '2026-12-25T14:00:03.000Z',
      },
    ],
    vrProgress: [
      {
        id: 'vrp-omar-1',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-omar',
        missionId: 'ai_lab',
        score: 100,
        completed: true,
        completedAt: '2026-12-24T13:00:00.000Z',
      },
      {
        id: 'vrp-salma-1',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-salma',
        missionId: 'ai_lab',
        score: 100,
        completed: true,
        completedAt: '2026-12-24T13:10:00.000Z',
      },
      {
        id: 'vrp-salma-2',
        schoolId: 'school-cairo-future',
        studentId: 'user-student-salma',
        missionId: 'mars_mission',
        score: 100,
        completed: true,
        completedAt: '2026-12-25T13:20:00.000Z',
      },
    ],
    auditLogs: [
      {
        id: 'audit-1',
        schoolId: 'school-cairo-future',
        actorId: 'user-teacher-cairo',
        actorRole: 'teacher',
        action: 'EVALUATE_PROJECT',
        details: 'Evaluated virtual robot Noor-7 (Score: 95/100)',
        createdAt: '2026-12-24T15:00:00.000Z',
      },
      {
        id: 'audit-2',
        schoolId: null,
        actorId: 'user-superadmin-fyntric',
        actorRole: 'super_admin',
        action: 'TENANT_PROVISIONED',
        details: 'Activated Riyadh Pioneers STEM Academy (GCC Enterprise)',
        createdAt: '2026-12-20T09:30:00.000Z',
      },
    ],
  };
}

export function readDb(): FyntricDatabase {
  if (global._fyntricDbCache) {
    return global._fyntricDbCache;
  }
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as FyntricDatabase;
      if (parsed && Array.isArray(parsed.schools) && Array.isArray(parsed.curriculum)) {
        global._fyntricDbCache = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed reading Fyntric DB file, re-seeding:', err);
  }

  const seeded = buildSeedDatabase();
  writeDb(seeded);
  return seeded;
}

export function writeDb(db: FyntricDatabase): void {
  global._fyntricDbCache = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${DB_FILE}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpPath, DB_FILE);
  } catch (err) {
    console.error('Persist DB warning (kept in memory):', err);
  }
}

export function appendAuditLog(
  db: FyntricDatabase,
  entry: Omit<AuditLogEntry, 'id' | 'createdAt'>
): void {
  db.auditLogs.unshift({
    ...entry,
    id: `audit-${crypto.randomBytes(4).toString('hex')}`,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 120) {
    db.auditLogs = db.auditLogs.slice(0, 120);
  }
}

export function findDemoUserByRole(db: FyntricDatabase, role: UserRole): UserAccount | undefined {
  if (role === 'student') return db.users.find((u) => u.id === 'user-student-omar') ?? db.users.find((u) => u.role === 'student');
  if (role === 'teacher') return db.users.find((u) => u.id === 'user-teacher-cairo') ?? db.users.find((u) => u.role === 'teacher');
  if (role === 'parent') return db.users.find((u) => u.id === 'user-parent-tariq') ?? db.users.find((u) => u.role === 'parent');
  if (role === 'school_admin') return db.users.find((u) => u.id === 'user-schooladmin-cairo') ?? db.users.find((u) => u.role === 'school_admin');
  return db.users.find((u) => u.role === 'super_admin');
}

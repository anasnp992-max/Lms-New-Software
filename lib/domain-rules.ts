import type {
  BilingualText,
  FyntricDatabase,
  PublicUser,
  QuizQuestion,
  StudentLessonProgress,
  TeamInnovationProject,
  UserRole,
  VirtualRobotProject,
  VrMissionProgress,
} from './types';

export interface XpRankInfo {
  level: number;
  title: BilingualText;
  currentXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

export function calculateXpAndRank(xp: number): XpRankInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  const tiers: { min: number; max: number; level: number; title: BilingualText }[] = [
    {
      min: 0,
      max: 300,
      level: 1,
      title: { ar: 'مستكشف الذكاء الاصطناعي المبتدئ', en: 'AI Explorer Cadet' },
    },
    {
      min: 300,
      max: 700,
      level: 2,
      title: { ar: 'مهندس الحساسات الصغير', en: 'Junior Sensor Engineer' },
    },
    {
      min: 700,
      max: 1200,
      level: 3,
      title: { ar: 'مستكشف الروبوتات البشرية', en: 'Humanoid Robotics Explorer' },
    },
    {
      min: 1200,
      max: 1800,
      level: 4,
      title: { ar: 'مبتكر المختبر الإبداعي', en: 'Creativity Lab Innovator' },
    },
    {
      min: 1800,
      max: 2600,
      level: 5,
      title: { ar: 'قائد تقنية المستقبل', en: 'Young Technology Leader' },
    },
  ];

  const tier =
    tiers.find((t) => safeXp >= t.min && safeXp < t.max) ?? tiers[tiers.length - 1];
  const span = Math.max(1, tier.max - tier.min);
  const progressPercent =
    safeXp >= tiers[tiers.length - 1].max
      ? 100
      : Math.min(100, Math.round(((safeXp - tier.min) / span) * 100));

  return {
    level: tier.level,
    title: tier.title,
    currentXp: safeXp,
    nextLevelXp: tier.max,
    progressPercent,
  };
}

export interface QuizEvaluation {
  total: number;
  correct: number;
  scorePercent: number;
  passed: boolean;
  xpAwarded: number;
  results: { questionId: string; isCorrect: boolean; correctIndex: number }[];
}

export function evaluateQuizSubmission(
  questions: QuizQuestion[],
  selectedAnswers: number[],
  baseXpReward = 100
): QuizEvaluation {
  if (questions.length === 0) {
    return {
      total: 0,
      correct: 0,
      scorePercent: 100,
      passed: true,
      xpAwarded: baseXpReward,
      results: [],
    };
  }

  let correct = 0;
  const results = questions.map((q, idx) => {
    const isCorrect = selectedAnswers[idx] === q.correctIndex;
    if (isCorrect) correct += 1;
    return {
      questionId: q.id,
      isCorrect,
      correctIndex: q.correctIndex,
    };
  });

  const scorePercent = Math.round((correct / questions.length) * 100);
  const passed = scorePercent >= 66;
  const xpAwarded = passed
    ? Math.round(baseXpReward * (0.7 + (scorePercent / 100) * 0.3))
    : Math.round(baseXpReward * 0.2);

  return {
    total: questions.length,
    correct,
    scorePercent,
    passed,
    xpAwarded,
    results,
  };
}

export interface CertificateEligibility {
  eligible: boolean;
  completedDaysCount: number;
  requiredDays: number;
  projectCount: number;
  requiredProjects: number;
  reason: BilingualText;
}

export function checkCertificateEligibility(
  progressList: StudentLessonProgress[],
  virtualProjects: VirtualRobotProject[],
  teamProjects: TeamInnovationProject[],
  requiredDays = 3,
  requiredProjects = 1
): CertificateEligibility {
  const completedDaysCount = progressList.filter(
    (p) => p.lessonCompleted && p.quizPassed
  ).length;
  const projectCount = virtualProjects.length + teamProjects.length;
  const eligible =
    completedDaysCount >= requiredDays && projectCount >= requiredProjects;

  return {
    eligible,
    completedDaysCount,
    requiredDays,
    projectCount,
    requiredProjects,
    reason: eligible
      ? {
          ar: 'مؤهل لإصدار الشهادة المعتمدة باللغتين العربية والإنجليزية',
          en: 'Eligible for official bilingual Arabic & English certificate',
        }
      : {
          ar: `أكمل ${requiredDays} أيام تعليمية بنجاح ومشروعاً واحداً على الأقل لإصدار الشهادة`,
          en: `Complete at least ${requiredDays} learning days with passing quizzes and ${requiredProjects} project to unlock the certificate`,
        },
  };
}

export function generateVerificationCode(
  studentId: string,
  schoolId: string,
  year = 2026
): string {
  const seed = `${schoolId}:${studentId}:${year}:FYNTRIC`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `FYN-${year}-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export function canAccessTenantResource(
  actor: Pick<PublicUser, 'role' | 'schoolId'>,
  targetSchoolId: string | null
): boolean {
  if (actor.role === 'super_admin') return true;
  if (!actor.schoolId || !targetSchoolId) return false;
  return actor.schoolId === targetSchoolId;
}

export function hasPermission(
  role: UserRole,
  permission:
    | 'view_student_portal'
    | 'manage_class'
    | 'evaluate_project'
    | 'view_parent_portal'
    | 'manage_school'
    | 'manage_platform_cms'
    | 'manage_all_tenants'
): boolean {
  const matrix: Record<UserRole, Set<string>> = {
    student: new Set(['view_student_portal']),
    teacher: new Set(['manage_class', 'evaluate_project']),
    parent: new Set(['view_parent_portal']),
    school_admin: new Set(['manage_school', 'manage_class']),
    super_admin: new Set([
      'manage_platform_cms',
      'manage_all_tenants',
      'manage_school',
      'manage_class',
      'evaluate_project',
    ]),
  };
  return matrix[role]?.has(permission) ?? false;
}

const RESTRICTED_PATTERNS = [
  /\b(weapon|gun|bomb|kill|suicide|drugs|alcohol|gambling|violence|hack\s+bank|steal\s+password)\b/i,
  /(سلاح|قنبلة|قتل|انتحار|مخدرات|كحول|قمار|سرقة كلمة المرور)/i,
];

export function checkChildSafePrompt(message: string): {
  safe: boolean;
  redirectMessage?: BilingualText;
} {
  const trimmed = message.trim();
  if (!trimmed) {
    return {
      safe: false,
      redirectMessage: {
        ar: 'من فضلك اكتب سؤالك عن الذكاء الاصطناعي أو الروبوتات!',
        en: 'Please type a question about AI or robotics!',
      },
    };
  }
  for (const regex of RESTRICTED_PATTERNS) {
    if (regex.test(trimmed)) {
      return {
        safe: false,
        redirectMessage: {
          ar: 'أنا مساعد فينتريك التعليمي المخصص للذكاء الاصطناعي والروبوتات والابتكار! هيا نتحدث عن الحساسات أو كيف تتعلم الروبوتات أو تصميم روبوتك القادم.',
          en: 'I am your Fyntric educational AI & Robotics tutor! Let us explore safe STEM topics like robot sensors, computer vision, or how to design your helpful robot.',
        },
      };
    }
  }
  return { safe: true };
}

export interface StudentPillarScores {
  ai: number;
  robotics: number;
  creativity: number;
  teamwork: number;
  overall: number;
}

export function computeStudentPillarScores(
  progress: StudentLessonProgress[],
  virtualProjects: VirtualRobotProject[],
  teamProjects: TeamInnovationProject[],
  vrProgress: VrMissionProgress[]
): StudentPillarScores {
  const aiDays = progress.filter((p) => [1, 3, 6].includes(p.day) && p.lessonCompleted).length;
  const roboticsDays = progress.filter((p) => [2, 4, 7].includes(p.day) && p.lessonCompleted).length;
  const creativityDays = progress.filter((p) => [5, 8].includes(p.day) && p.lessonCompleted).length;
  const teamworkDays = progress.filter((p) => [9, 10].includes(p.day) && p.lessonCompleted).length;

  const vrDone = vrProgress.filter((v) => v.completed).length;

  const ai = Math.min(100, Math.round((aiDays / 3) * 75 + Math.min(25, vrDone * 8)));
  const robotics = Math.min(
    100,
    Math.round((roboticsDays / 3) * 70 + Math.min(30, vrDone * 10))
  );
  const creativity = Math.min(
    100,
    Math.round((creativityDays / 2) * 50 + Math.min(50, virtualProjects.length * 25))
  );
  const teamwork = Math.min(
    100,
    Math.round((teamworkDays / 2) * 45 + Math.min(55, teamProjects.length * 35))
  );

  const overall = Math.round((ai + robotics + creativity + teamwork) / 4);
  return { ai, robotics, creativity, teamwork, overall };
}

export interface AnalyticsSummary {
  totalSchools: number;
  totalStudents: number;
  totalTeachers: number;
  activeClasses: number;
  avgLessonCompletion: number;
  attendanceRate: number;
  quizPassRate: number;
  totalProjects: number;
  totalCertificates: number;
  monthlyRevenueUsdEquiv: number;
}

export function computeAnalyticsSummary(
  db: FyntricDatabase,
  schoolId: string | null
): AnalyticsSummary {
  const schools = schoolId
    ? db.schools.filter((s) => s.id === schoolId)
    : db.schools;
  const users = schoolId
    ? db.users.filter((u) => u.schoolId === schoolId)
    : db.users;
  const classes = schoolId
    ? db.classrooms.filter((c) => c.schoolId === schoolId)
    : db.classrooms;
  const progress = schoolId
    ? db.progress.filter((p) => p.schoolId === schoolId)
    : db.progress;
  const attendance = schoolId
    ? db.attendance.filter((a) => a.schoolId === schoolId)
    : db.attendance;
  const vProjects = schoolId
    ? db.virtualProjects.filter((p) => p.schoolId === schoolId)
    : db.virtualProjects;
  const tProjects = schoolId
    ? db.teamProjects.filter((p) => p.schoolId === schoolId)
    : db.teamProjects;
  const certs = schoolId
    ? db.certificates.filter((c) => c.schoolId === schoolId)
    : db.certificates;

  const students = users.filter((u) => u.role === 'student');
  const teachers = users.filter((u) => u.role === 'teacher');

  const maxPossibleLessons = Math.max(1, students.length * 10);
  const completedLessons = progress.filter((p) => p.lessonCompleted).length;
  const avgLessonCompletion = Math.min(
    100,
    Math.round((completedLessons / maxPossibleLessons) * 100)
  );

  const presentOrLate = attendance.filter((a) => a.status !== 'absent').length;
  const attendanceRate =
    attendance.length === 0
      ? 100
      : Math.round((presentOrLate / attendance.length) * 100);

  const attemptedQuizzes = progress.filter((p) => p.quizScore !== null);
  const passedQuizzes = attemptedQuizzes.filter((p) => p.quizPassed).length;
  const quizPassRate =
    attemptedQuizzes.length === 0
      ? 0
      : Math.round((passedQuizzes / attemptedQuizzes.length) * 100);

  const fxToUsd: Record<string, number> = {
    USD: 1,
    SAR: 0.27,
    AED: 0.27,
    EGP: 0.021,
  };
  const monthlyRevenueUsdEquiv = Math.round(
    schools
      .filter((s) => s.status === 'active')
      .reduce((sum, s) => sum + s.monthlyFee * (fxToUsd[s.currency] ?? 1), 0)
  );

  return {
    totalSchools: schools.length,
    totalStudents: students.length,
    totalTeachers: teachers.length,
    activeClasses: classes.length,
    avgLessonCompletion,
    attendanceRate,
    quizPassRate,
    totalProjects: vProjects.length + tProjects.length,
    totalCertificates: certs.length,
    monthlyRevenueUsdEquiv,
  };
}

export type ParsedVideoSource =
  | { valid: true; kind: 'youtube'; embedUrl: string }
  | { valid: true; kind: 'vimeo'; embedUrl: string }
  | { valid: true; kind: 'direct'; srcUrl: string }
  | { valid: false; reason: string };

/**
 * Strictly validates LMS video URLs to prevent XSS/javascript: injection or arbitrary iframe origins.
 * Allows only HTTPS YouTube, Vimeo, or direct MP4/WebM/OGG streams.
 */
export function parseSafeVideoUrl(rawUrl: string): ParsedVideoSource {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Empty URL' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'Invalid URL format' };
  }
  if (parsed.protocol !== 'https:') {
    return { valid: false, reason: 'Only HTTPS video URLs are allowed' };
  }

  const host = parsed.hostname.toLowerCase();
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\/+/, '').split('/')[0];
    if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
      return {
        valid: true,
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
      };
    }
    return { valid: false, reason: 'Invalid YouTube video ID' };
  }

  if (
    host === 'www.youtube.com' ||
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'www.youtube-nocookie.com'
  ) {
    let id = parsed.searchParams.get('v') ?? '';
    if (!id && parsed.pathname.startsWith('/embed/')) {
      id = parsed.pathname.replace('/embed/', '').split('/')[0];
    }
    if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
      return {
        valid: true,
        kind: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`,
      };
    }
    return { valid: false, reason: 'Invalid YouTube URL' };
  }

  if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const id = segments[segments.length - 1] ?? '';
    if (/^\d{6,12}$/.test(id)) {
      return {
        valid: true,
        kind: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${id}?dnt=1`,
      };
    }
    return { valid: false, reason: 'Invalid Vimeo video ID' };
  }

  if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
    return { valid: true, kind: 'direct', srcUrl: parsed.toString() };
  }

  return {
    valid: false,
    reason: 'Use an HTTPS YouTube, Vimeo, or direct .mp4/.webm video URL',
  };
}

export function calculateVideoCourseCompletion(
  progress: StudentLessonProgress[],
  totalDays = 10
): { completedVideos: number; totalDays: number; percent: number } {
  const safeTotal = Math.max(1, totalDays);
  const completedSet = new Set(
    progress.filter((p) => p.videoCompleted).map((p) => p.day)
  );
  const completedVideos = Math.min(safeTotal, completedSet.size);
  return {
    completedVideos,
    totalDays: safeTotal,
    percent: Math.round((completedVideos / safeTotal) * 100),
  };
}

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface ArSpatialTransform {
  offsetX: number;
  offsetZ: number;
  scale: number;
  yawDeg: number;
}

export function clampArTransform(
  offsetX: number,
  offsetZ: number,
  scale: number,
  yawDeg = 0
): ArSpatialTransform {
  const clamp = (v: number, min: number, max: number) =>
    Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;
  const normalizedYaw = Number.isFinite(yawDeg) ? ((yawDeg % 360) + 360) % 360 : 0;
  return {
    offsetX: Math.round(clamp(offsetX, -1.8, 1.8) * 100) / 100,
    offsetZ: Math.round(clamp(offsetZ, -1.8, 1.8) * 100) / 100,
    scale: Math.round(clamp(scale, 0.5, 1.5) * 100) / 100,
    yawDeg: Math.round(normalizedYaw),
  };
}

export type VrEnvironmentId =
  | 'ai_lab'
  | 'humanoid_lab'
  | 'mars_mission'
  | 'smart_factory'
  | 'future_city'
  | 'obstacle_course';

export interface VrWorldThemeConfig {
  id: VrEnvironmentId;
  skyHex: string;
  fogHex: string;
  floorHex: string;
  accentHex: string;
  keyLightHex: string;
  hemiSkyHex: string;
  hemiGroundHex: string;
  spawn: [number, number];
  beaconPositions: [number, number][];
}

export const VR_WORLD_THEMES: Record<VrEnvironmentId, VrWorldThemeConfig> = {
  ai_lab: {
    id: 'ai_lab',
    skyHex: '#E0ECFF',
    fogHex: '#E0ECFF',
    floorHex: '#F1F5F9',
    accentHex: '#1D4ED8',
    keyLightHex: '#FFF7ED',
    hemiSkyHex: '#DBEAFE',
    hemiGroundHex: '#334155',
    spawn: [0, 5.5],
    beaconPositions: [
      [-3.5, 1.5],
      [3.5, -2.5],
    ],
  },
  humanoid_lab: {
    id: 'humanoid_lab',
    skyHex: '#E0F2FE',
    fogHex: '#E0F2FE',
    floorHex: '#E2E8F0',
    accentHex: '#0284C7',
    keyLightHex: '#FEF3C7',
    hemiSkyHex: '#BAE6FD',
    hemiGroundHex: '#1E293B',
    spawn: [0, 5.5],
    beaconPositions: [
      [0, 1.8],
      [-4.0, -2.2],
    ],
  },
  mars_mission: {
    id: 'mars_mission',
    skyHex: '#FDBA74',
    fogHex: '#F59E70',
    floorHex: '#C2410C',
    accentHex: '#FACC15',
    keyLightHex: '#FFEDD5',
    hemiSkyHex: '#FED7AA',
    hemiGroundHex: '#7C2D12',
    spawn: [0, 5.5],
    beaconPositions: [
      [-4.2, 1.2],
      [4.2, -3.0],
    ],
  },
  smart_factory: {
    id: 'smart_factory',
    skyHex: '#DCE7F3',
    fogHex: '#DCE7F3',
    floorHex: '#CBD5E1',
    accentHex: '#F59E0B',
    keyLightHex: '#FFFBEB',
    hemiSkyHex: '#E2E8F0',
    hemiGroundHex: '#0F172A',
    spawn: [0, 5.5],
    beaconPositions: [
      [3.6, 0.8],
      [-3.6, -2.5],
    ],
  },
  future_city: {
    id: 'future_city',
    skyHex: '#D1FAE5',
    fogHex: '#D1FAE5',
    floorHex: '#E2E8F0',
    accentHex: '#059669',
    keyLightHex: '#FEF9C3',
    hemiSkyHex: '#A7F3D0',
    hemiGroundHex: '#065F46',
    spawn: [0, 5.5],
    beaconPositions: [
      [-3.8, 0.5],
      [3.8, -2.8],
    ],
  },
  obstacle_course: {
    id: 'obstacle_course',
    skyHex: '#DBEAFE',
    fogHex: '#DBEAFE',
    floorHex: '#E2E8F0',
    accentHex: '#2563EB',
    keyLightHex: '#FFF7ED',
    hemiSkyHex: '#93C5FD',
    hemiGroundHex: '#1E3A8A',
    spawn: [0, 6.2],
    beaconPositions: [
      [0, 1.2],
      [0, -4.2],
    ],
  },
};

export function clampVrPosition(
  x: number,
  z: number,
  arenaLimit = 10.5
): { x: number; z: number } {
  const safeLimit = Math.max(2, arenaLimit);
  const clamp = (v: number) =>
    Number.isFinite(v) ? Math.min(safeLimit, Math.max(-safeLimit, v)) : 0;
  return {
    x: Math.round(clamp(x) * 100) / 100,
    z: Math.round(clamp(z) * 100) / 100,
  };
}

export function calculateVrBeaconProximity(
  playerX: number,
  playerZ: number,
  beaconX: number,
  beaconZ: number,
  triggerRadius = 2.4
): { distance: number; reached: boolean } {
  const dx = playerX - beaconX;
  const dz = playerZ - beaconZ;
  const distance = Math.round(Math.hypot(dx, dz) * 100) / 100;
  return {
    distance,
    reached: distance <= triggerRadius,
  };
}



export type Locale = 'ar' | 'en';

export interface BilingualText {
  ar: string;
  en: string;
}

export type UserRole =
  | 'student'
  | 'teacher'
  | 'parent'
  | 'school_admin'
  | 'super_admin';

export type AgeLevel = 'level1' | 'level2' | 'level3';

export interface SchoolTenant {
  id: string;
  name: BilingualText;
  country: 'EG' | 'SA' | 'AE' | 'QA' | 'KW' | 'BH' | 'OM';
  city: BilingualText;
  status: 'active' | 'pending' | 'suspended';
  plan: 'pilot' | 'school_monthly' | 'school_annual' | 'enterprise_gcc';
  billingCycle: 'monthly' | 'annual';
  currency: 'EGP' | 'SAR' | 'AED' | 'USD';
  monthlyFee: number;
  maxStudents: number;
  subscriptionExpiresAt: string;
  paymentGateway: 'paymob_eg' | 'moyasar_sa' | 'telr_gcc' | 'stripe_global';
  createdAt: string;
}

export interface Classroom {
  id: string;
  schoolId: string;
  name: BilingualText;
  ageLevel: AgeLevel;
  teacherId: string;
  unlockedDays: number[];
  schedule: BilingualText;
}

export interface UserAccount {
  id: string;
  schoolId: string | null; // null only for platform super_admin
  role: UserRole;
  name: BilingualText;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  ageLevel?: AgeLevel;
  classId?: string;
  childUserId?: string; // for parent role
  xp: number;
  badges: string[];
  parentConsentApproved: boolean;
  preferredLocale: Locale;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  schoolId: string | null;
  role: UserRole;
  name: BilingualText;
  email: string;
  ageLevel?: AgeLevel;
  classId?: string;
  childUserId?: string;
  xp: number;
  badges: string[];
  parentConsentApproved: boolean;
  preferredLocale: Locale;
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  prompt: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
}

export interface AgeAdaptation {
  level1: BilingualText;
  level2: BilingualText;
  level3: BilingualText;
}

export interface VideoLessonChapter {
  id: string;
  title: BilingualText;
  startSec: number;
  endSec: number;
  caption: BilingualText;
  keyConcept: BilingualText;
  visualTheme: 'ai_brain' | 'humanoid' | 'vision' | 'audio' | 'design' | 'learning' | 'motion' | 'story' | 'team' | 'exhibition';
}

export interface VideoLessonSpec {
  title: BilingualText;
  instructor: BilingualText;
  durationSec: number;
  externalVideoUrl?: string;
  xpReward: number;
  chapters: VideoLessonChapter[];
}

export interface CurriculumDay {
  day: number;
  slug: string;
  title: BilingualText;
  subtitle: BilingualText;
  durationHours: number;
  practicalPercent: number;
  pillar: 'ai' | 'robotics' | 'creativity' | 'teamwork';
  objectives: BilingualText[];
  introduction: AgeAdaptation;
  videoLesson?: VideoLessonSpec;
  lessonBlocks: {
    id: string;
    heading: BilingualText;
    body: BilingualText;
    interactivePrompt: BilingualText;
  }[];
  practicalChallenge: {
    title: BilingualText;
    instructions: BilingualText;
    steps: BilingualText[];
    xpReward: number;
  };
  quiz: QuizQuestion[];
  xpReward: number;
  published: boolean;
  scheduledDate?: string;
}

export interface StudentLessonProgress {
  id: string;
  schoolId: string;
  studentId: string;
  day: number;
  lessonCompleted: boolean;
  challengeCompleted: boolean;
  videoCompleted?: boolean;
  videoWatchPercent?: number;
  videoNotes?: string;
  quizScore: number | null;
  quizPassed: boolean;
  xpEarned: number;
  updatedAt: string;
}

export interface VirtualRobotProject {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: BilingualText;
  robotName: string;
  appearance: {
    primaryColor: string;
    accentColor: string;
    headStyle: 'friendly_visor' | 'classic_dome' | 'explorer_sensor';
    chassisStyle: 'humanoid_agile' | 'helper_compact' | 'rover_hybrid';
  };
  personality: 'curious' | 'helpful' | 'playful' | 'analytical';
  components: string[];
  sensors: string[];
  abilities: string[];
  purpose: string;
  sharedWithTeacher: boolean;
  teacherScore?: number;
  teacherFeedback?: string;
  createdAt: string;
}

export interface TeamInnovationProject {
  id: string;
  schoolId: string;
  classId: string;
  studentId: string;
  teamName: string;
  robotName: string;
  problem: string;
  solution: string;
  targetUsers: string;
  requiredSensors: string[];
  robotFunctions: string[];
  description: string;
  presentationPitch: string;
  status: 'draft' | 'submitted' | 'evaluated';
  teacherScore?: number;
  teacherFeedback?: string;
  evaluatedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  schoolId: string;
  classId: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'late' | 'absent';
  recordedBy: string;
}

export interface CertificateRecord {
  id: string;
  schoolId: string;
  studentId: string;
  studentName: BilingualText;
  schoolName: BilingualText;
  courseName: BilingualText;
  ageLevel: AgeLevel;
  certificateNumber: string;
  verificationCode: string;
  issuedAt: string;
  totalXp: number;
  completedDays: number;
}

export interface InvoiceRecord {
  id: string;
  schoolId: string;
  schoolName: BilingualText;
  invoiceNumber: string;
  amount: number;
  currency: 'EGP' | 'SAR' | 'AED' | 'USD';
  status: 'paid' | 'pending' | 'overdue';
  periodLabel: BilingualText;
  issuedAt: string;
}

export interface AiChatMessage {
  id: string;
  schoolId: string;
  studentId: string;
  role: 'child' | 'robot';
  locale: Locale;
  text: string;
  topicFlagged?: boolean;
  createdAt: string;
}

export interface VrMissionProgress {
  id: string;
  schoolId: string;
  studentId: string;
  missionId: string;
  score: number;
  completed: boolean;
  completedAt: string;
}

export interface AuditLogEntry {
  id: string;
  schoolId: string | null;
  actorId: string;
  actorRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
}

export interface RobotComponentSpec {
  id:
    | 'head'
    | 'camera'
    | 'microphone'
    | 'sensors'
    | 'motors'
    | 'arms'
    | 'legs'
    | 'body'
    | 'battery';
  name: BilingualText;
  category: 'perception' | 'motion' | 'structure' | 'power';
  summary: BilingualText;
  howItWorks: BilingualText;
  humanAnalogy: BilingualText;
  funFact: BilingualText;
  quiz: QuizQuestion;
  cameraFocus: [number, number, number];
  highlightColor: string;
}

export interface VrEnvironmentSpec {
  id:
    | 'ai_lab'
    | 'humanoid_lab'
    | 'mars_mission'
    | 'smart_factory'
    | 'future_city'
    | 'obstacle_course';
  title: BilingualText;
  subtitle: BilingualText;
  difficulty: AgeLevel;
  xpReward: number;
  missionBrief: BilingualText;
  tasks: {
    id: string;
    prompt: BilingualText;
    options: BilingualText[];
    correctIndex: number;
    feedback: BilingualText;
  }[];
  accentHex: string;
}

export interface FyntricDatabase {
  schools: SchoolTenant[];
  classrooms: Classroom[];
  users: UserAccount[];
  curriculum: CurriculumDay[];
  progress: StudentLessonProgress[];
  virtualProjects: VirtualRobotProject[];
  teamProjects: TeamInnovationProject[];
  attendance: AttendanceRecord[];
  certificates: CertificateRecord[];
  invoices: InvoiceRecord[];
  aiChats: AiChatMessage[];
  vrProgress: VrMissionProgress[];
  auditLogs: AuditLogEntry[];
}

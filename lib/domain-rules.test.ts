import test from 'node:test';
import assert from 'node:assert/strict';
import {
  VR_WORLD_THEMES,
  calculateVideoCourseCompletion,
  calculateVrBeaconProximity,
  calculateXpAndRank,
  canAccessTenantResource,
  checkCertificateEligibility,
  checkChildSafePrompt,
  clampArTransform,
  clampVrPosition,
  computeStudentPillarScores,
  evaluateQuizSubmission,
  formatTimecode,
  generateVerificationCode,
  hasPermission,
  parseSafeVideoUrl,
} from './domain-rules';
import type { QuizQuestion, StudentLessonProgress } from './types';

test('calculateXpAndRank computes accurate level and progress', () => {
  const novice = calculateXpAndRank(150);
  assert.equal(novice.level, 1);
  assert.equal(novice.progressPercent, 50);

  const explorer = calculateXpAndRank(850);
  assert.equal(explorer.level, 3);
  assert.equal(explorer.title.en, 'Humanoid Robotics Explorer');

  const max = calculateXpAndRank(3200);
  assert.equal(max.level, 5);
  assert.equal(max.progressPercent, 100);
});

test('evaluateQuizSubmission scores bilingual quizzes accurately', () => {
  const qs: QuizQuestion[] = [
    {
      id: 'q1',
      prompt: { ar: 'س1', en: 'Q1' },
      options: [
        { ar: 'أ', en: 'A' },
        { ar: 'ب', en: 'B' },
      ],
      correctIndex: 1,
      explanation: { ar: 'شرح', en: 'Exp' },
    },
    {
      id: 'q2',
      prompt: { ar: 'س2', en: 'Q2' },
      options: [
        { ar: 'أ', en: 'A' },
        { ar: 'ب', en: 'B' },
      ],
      correctIndex: 0,
      explanation: { ar: 'شرح', en: 'Exp' },
    },
    {
      id: 'q3',
      prompt: { ar: 'س3', en: 'Q3' },
      options: [
        { ar: 'أ', en: 'A' },
        { ar: 'ب', en: 'B' },
      ],
      correctIndex: 1,
      explanation: { ar: 'شرح', en: 'Exp' },
    },
  ];

  const passRes = evaluateQuizSubmission(qs, [1, 0, 0], 100);
  assert.equal(passRes.correct, 2);
  assert.equal(passRes.scorePercent, 67);
  assert.equal(passRes.passed, true);

  const failRes = evaluateQuizSubmission(qs, [0, 1, 0], 100);
  assert.equal(failRes.correct, 0);
  assert.equal(failRes.passed, false);
  assert.equal(failRes.xpAwarded, 20);
});

test('canAccessTenantResource strictly isolates schools while allowing super_admin', () => {
  assert.equal(
    canAccessTenantResource({ role: 'school_admin', schoolId: 'school-cairo' }, 'school-cairo'),
    true
  );
  assert.equal(
    canAccessTenantResource({ role: 'school_admin', schoolId: 'school-cairo' }, 'school-riyadh'),
    false
  );
  assert.equal(
    canAccessTenantResource({ role: 'teacher', schoolId: 'school-cairo' }, 'school-riyadh'),
    false
  );
  assert.equal(
    canAccessTenantResource({ role: 'super_admin', schoolId: null }, 'school-riyadh'),
    true
  );
});

test('hasPermission enforces role-based access control matrix', () => {
  assert.equal(hasPermission('student', 'view_student_portal'), true);
  assert.equal(hasPermission('student', 'manage_all_tenants'), false);
  assert.equal(hasPermission('teacher', 'evaluate_project'), true);
  assert.equal(hasPermission('parent', 'manage_school'), false);
  assert.equal(hasPermission('super_admin', 'manage_platform_cms'), true);
});

test('checkChildSafePrompt blocks unsafe topics and allows STEM questions', () => {
  assert.equal(checkChildSafePrompt('Why do robots need sensors?').safe, true);
  assert.equal(checkChildSafePrompt('لماذا يحتاج الروبوت إلى الحساسات؟').safe, true);
  assert.equal(checkChildSafePrompt('How to build a weapon').safe, false);
  assert.equal(checkChildSafePrompt('كيف أصنع قنبلة').safe, false);
});

test('checkCertificateEligibility and verification code generation are deterministic', () => {
  const progress: StudentLessonProgress[] = [1, 2, 3].map((day) => ({
    id: `p-${day}`,
    schoolId: 'school-cairo',
    studentId: 'stu-1',
    day,
    lessonCompleted: true,
    challengeCompleted: true,
    quizScore: 100,
    quizPassed: true,
    xpEarned: 150,
    updatedAt: '2026-12-20T00:00:00Z',
  }));

  const blocked = checkCertificateEligibility(progress, [], [], 3, 1);
  assert.equal(blocked.eligible, false);

  const eligible = checkCertificateEligibility(
    progress,
    [
      {
        id: 'vp-1',
        schoolId: 'school-cairo',
        studentId: 'stu-1',
        studentName: { ar: 'عمر', en: 'Omar' },
        robotName: 'Noor',
        appearance: {
          primaryColor: '#1D4ED8',
          accentColor: '#FACC15',
          headStyle: 'friendly_visor',
          chassisStyle: 'humanoid_agile',
        },
        personality: 'helpful',
        components: ['head'],
        sensors: ['camera'],
        abilities: ['speak'],
        purpose: 'Help library',
        sharedWithTeacher: true,
        createdAt: '2026-12-20T00:00:00Z',
      },
    ],
    [],
    3,
    1
  );
  assert.equal(eligible.eligible, true);

  const code1 = generateVerificationCode('stu-1', 'school-cairo', 2026);
  const code2 = generateVerificationCode('stu-1', 'school-cairo', 2026);
  assert.equal(code1, code2);
  assert.match(code1, /^FYN-2026-[A-F0-9]{4}-[A-F0-9]{4}$/);
});

test('computeStudentPillarScores computes realistic bounded percentages', () => {
  const scores = computeStudentPillarScores([], [], [], []);
  assert.equal(scores.overall, 0);
  assert.equal(scores.ai, 0);
});

test('parseSafeVideoUrl validates YouTube, Vimeo, direct MP4 and blocks unsafe schemes', () => {
  const yt = parseSafeVideoUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(yt.valid, true);
  if (yt.valid && yt.kind === 'youtube') {
    assert.ok(yt.embedUrl.includes('youtube-nocookie.com/embed/dQw4w9WgXcQ'));
  }

  const vimeo = parseSafeVideoUrl('https://vimeo.com/123456789');
  assert.equal(vimeo.valid, true);
  if (vimeo.valid && vimeo.kind === 'vimeo') {
    assert.ok(vimeo.embedUrl.includes('player.vimeo.com/video/123456789'));
  }

  const mp4 = parseSafeVideoUrl('https://cdn.example.edu/lessons/day1.mp4');
  assert.equal(mp4.valid, true);

  assert.equal(parseSafeVideoUrl('javascript:alert(1)').valid, false);
  assert.equal(parseSafeVideoUrl('http://insecure.example.com/day1.mp4').valid, false);
  assert.equal(parseSafeVideoUrl('https://untrusted.example.com/embed/foo').valid, false);
});

test('calculateVideoCourseCompletion and formatTimecode compute LMS progress accurately', () => {
  const progress: StudentLessonProgress[] = [
    {
      id: 'p1',
      schoolId: 's1',
      studentId: 'u1',
      day: 1,
      lessonCompleted: true,
      challengeCompleted: false,
      videoCompleted: true,
      videoWatchPercent: 100,
      quizScore: null,
      quizPassed: false,
      xpEarned: 50,
      updatedAt: '2026-12-20T00:00:00Z',
    },
    {
      id: 'p2',
      schoolId: 's1',
      studentId: 'u1',
      day: 2,
      lessonCompleted: false,
      challengeCompleted: false,
      videoCompleted: true,
      videoWatchPercent: 95,
      quizScore: null,
      quizPassed: false,
      xpEarned: 30,
      updatedAt: '2026-12-20T00:00:00Z',
    },
  ];
  const stats = calculateVideoCourseCompletion(progress, 10);
  assert.equal(stats.completedVideos, 2);
  assert.equal(stats.percent, 20);
  assert.equal(formatTimecode(0), '00:00');
  assert.equal(formatTimecode(125), '02:05');
});

test('clampArTransform bounds spatial placement, scale, and yaw cleanly', () => {
  const clamped = clampArTransform(4.2, -3.5, 2.5, -45);
  assert.equal(clamped.offsetX, 1.8);
  assert.equal(clamped.offsetZ, -1.8);
  assert.equal(clamped.scale, 1.5);
  assert.equal(clamped.yawDeg, 315);

  const low = clampArTransform(0.35, -0.5, 0.1, 725);
  assert.equal(low.offsetX, 0.35);
  assert.equal(low.scale, 0.5);
  assert.equal(low.yawDeg, 5);
});

test('VR_WORLD_THEMES, clampVrPosition, and calculateVrBeaconProximity work for all 6 VR worlds', () => {
  const ids = Object.keys(VR_WORLD_THEMES) as (keyof typeof VR_WORLD_THEMES)[];
  assert.equal(ids.length, 6);
  for (const id of ids) {
    const cfg = VR_WORLD_THEMES[id];
    assert.ok(cfg.beaconPositions.length >= 2);
  }

  const clamped = clampVrPosition(19.5, -22, 10.5);
  assert.equal(clamped.x, 10.5);
  assert.equal(clamped.z, -10.5);

  const far = calculateVrBeaconProximity(0, 5.5, -3.5, 1.5, 2.4);
  assert.equal(far.reached, false);
  assert.ok(far.distance > 4);

  const near = calculateVrBeaconProximity(-3.0, 2.0, -3.5, 1.5, 2.4);
  assert.equal(near.reached, true);
  assert.ok(near.distance <= 2.4);
});



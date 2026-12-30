import { NextResponse } from 'next/server';
import { authenticateRequest } from '@/lib/api-auth';
import { toPublicUser } from '@/lib/auth';
import { computeAnalyticsSummary } from '@/lib/domain-rules';

export async function GET(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  const isSuper = user.role === 'super_admin';
  const tenantId = user.schoolId;

  // Enforce strict multi-tenant data isolation
  const schools = isSuper
    ? db.schools
    : db.schools.filter((s) => s.id === tenantId);

  const classrooms = isSuper
    ? db.classrooms
    : db.classrooms.filter((c) => c.schoolId === tenantId);

  const visibleUsers = isSuper
    ? db.users.map(toPublicUser)
    : db.users
        .filter((u) => u.schoolId === tenantId)
        .map(toPublicUser);

  const progress = isSuper
    ? db.progress
    : user.role === 'student'
      ? db.progress.filter((p) => p.schoolId === tenantId && p.studentId === user.id)
      : user.role === 'parent'
        ? db.progress.filter(
            (p) => p.schoolId === tenantId && p.studentId === user.childUserId
          )
        : db.progress.filter((p) => p.schoolId === tenantId);

  const virtualProjects = isSuper
    ? db.virtualProjects
    : user.role === 'student'
      ? db.virtualProjects.filter((p) => p.schoolId === tenantId && p.studentId === user.id)
      : user.role === 'parent'
        ? db.virtualProjects.filter(
            (p) => p.schoolId === tenantId && p.studentId === user.childUserId
          )
        : db.virtualProjects.filter((p) => p.schoolId === tenantId);

  const teamProjects = isSuper
    ? db.teamProjects
    : user.role === 'parent'
      ? db.teamProjects.filter(
          (p) => p.schoolId === tenantId && p.studentId === user.childUserId
        )
      : db.teamProjects.filter((p) => p.schoolId === tenantId);

  const attendance = isSuper
    ? db.attendance
    : user.role === 'parent'
      ? db.attendance.filter(
          (a) => a.schoolId === tenantId && a.studentId === user.childUserId
        )
      : user.role === 'student'
        ? db.attendance.filter((a) => a.schoolId === tenantId && a.studentId === user.id)
        : db.attendance.filter((a) => a.schoolId === tenantId);

  const certificates = isSuper
    ? db.certificates
    : user.role === 'student'
      ? db.certificates.filter((c) => c.schoolId === tenantId && c.studentId === user.id)
      : user.role === 'parent'
        ? db.certificates.filter(
            (c) => c.schoolId === tenantId && c.studentId === user.childUserId
          )
        : db.certificates.filter((c) => c.schoolId === tenantId);

  const invoices = isSuper
    ? db.invoices
    : user.role === 'school_admin'
      ? db.invoices.filter((i) => i.schoolId === tenantId)
      : [];

  const aiChats =
    user.role === 'student'
      ? db.aiChats.filter((c) => c.schoolId === tenantId && c.studentId === user.id)
      : user.role === 'parent'
        ? db.aiChats.filter(
            (c) => c.schoolId === tenantId && c.studentId === user.childUserId
          )
        : [];

  const vrProgress = isSuper
    ? db.vrProgress
    : db.vrProgress.filter((v) => v.schoolId === tenantId);

  const auditLogs = isSuper
    ? db.auditLogs.slice(0, 40)
    : user.role === 'school_admin'
      ? db.auditLogs.filter((a) => a.schoolId === tenantId).slice(0, 25)
      : [];

  const analytics = computeAnalyticsSummary(db, isSuper ? null : tenantId);

  // Class leaderboard for student / teacher views (strictly within same tenant)
  const leaderboard = db.users
    .filter((u) => u.role === 'student' && (isSuper || u.schoolId === tenantId))
    .map((u) => ({
      id: u.id,
      name: u.name,
      xp: u.xp,
      badgesCount: u.badges.length,
      ageLevel: u.ageLevel ?? 'level2',
      classId: u.classId ?? '',
    }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 12);

  return NextResponse.json({
    user: toPublicUser(user),
    schools,
    classrooms,
    users: visibleUsers,
    curriculum: isSuper
      ? db.curriculum
      : db.curriculum.filter((d) => d.published),
    progress,
    virtualProjects,
    teamProjects,
    attendance,
    certificates,
    invoices,
    aiChats,
    vrProgress,
    auditLogs,
    analytics,
    leaderboard,
  });
}

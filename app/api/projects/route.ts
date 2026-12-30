import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/api-auth';
import { canAccessTenantResource, hasPermission } from '@/lib/domain-rules';
import { appendAuditLog, writeDb } from '@/lib/store';

const VirtualProjectSchema = z.object({
  kind: z.literal('virtual'),
  robotName: z.string().min(2).max(60),
  appearance: z.object({
    primaryColor: z.string().min(4).max(20),
    accentColor: z.string().min(4).max(20),
    headStyle: z.enum(['friendly_visor', 'classic_dome', 'explorer_sensor']),
    chassisStyle: z.enum(['humanoid_agile', 'helper_compact', 'rover_hybrid']),
  }),
  personality: z.enum(['curious', 'helpful', 'playful', 'analytical']),
  components: z.array(z.string().max(40)).min(1).max(12),
  sensors: z.array(z.string().max(40)).min(1).max(10),
  abilities: z.array(z.string().max(50)).min(1).max(10),
  purpose: z.string().min(5).max(400),
  sharedWithTeacher: z.boolean(),
});

const TeamProjectSchema = z.object({
  kind: z.literal('team'),
  teamName: z.string().min(2).max(80),
  robotName: z.string().min(2).max(60),
  problem: z.string().min(8).max(500),
  solution: z.string().min(8).max(600),
  targetUsers: z.string().min(3).max(200),
  requiredSensors: z.array(z.string().max(60)).min(1).max(10),
  robotFunctions: z.array(z.string().max(120)).min(1).max(10),
  description: z.string().min(8).max(800),
  presentationPitch: z.string().min(5).max(400),
  status: z.enum(['draft', 'submitted']),
});

const EvaluateSchema = z.object({
  kind: z.enum(['virtual', 'team']),
  projectId: z.string().min(2),
  score: z.number().int().min(0).max(100),
  feedback: z.string().min(3).max(500),
});

export async function POST(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  if (!user.schoolId) {
    return NextResponse.json(
      { error: 'Projects must belong to an active school tenant' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();

    if (body?.kind === 'virtual') {
      const parsed = VirtualProjectSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'Please complete all robot design fields before saving.' },
          { status: 400 }
        );
      }

      const project = {
        id: `vproj-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: user.schoolId,
        studentId: user.id,
        studentName: user.name,
        robotName: parsed.data.robotName.trim(),
        appearance: parsed.data.appearance,
        personality: parsed.data.personality,
        components: parsed.data.components,
        sensors: parsed.data.sensors,
        abilities: parsed.data.abilities,
        purpose: parsed.data.purpose.trim(),
        sharedWithTeacher: parsed.data.sharedWithTeacher,
        createdAt: new Date().toISOString(),
      };

      db.virtualProjects.unshift(project);
      user.xp += 100;
      if (!user.badges.includes('robot_creator')) {
        user.badges.push('robot_creator');
      }
      appendAuditLog(db, {
        schoolId: user.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'VIRTUAL_ROBOT_SAVED',
        details: `Created virtual robot "${project.robotName}"`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, project, totalXp: user.xp, badges: user.badges }, { status: 201 });
    }

    if (body?.kind === 'team') {
      const parsed = TeamProjectSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'Please fill out all Team Innovation Project fields.' },
          { status: 400 }
        );
      }

      const project = {
        id: `tproj-${crypto.randomBytes(4).toString('hex')}`,
        schoolId: user.schoolId,
        classId: user.classId ?? 'class-cairo-l2',
        studentId: user.id,
        teamName: parsed.data.teamName.trim(),
        robotName: parsed.data.robotName.trim(),
        problem: parsed.data.problem.trim(),
        solution: parsed.data.solution.trim(),
        targetUsers: parsed.data.targetUsers.trim(),
        requiredSensors: parsed.data.requiredSensors,
        robotFunctions: parsed.data.robotFunctions,
        description: parsed.data.description.trim(),
        presentationPitch: parsed.data.presentationPitch.trim(),
        status: parsed.data.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      db.teamProjects.unshift(project);
      user.xp += 150;
      if (!user.badges.includes('team_innovator')) {
        user.badges.push('team_innovator');
      }
      appendAuditLog(db, {
        schoolId: user.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'TEAM_PROJECT_SUBMITTED',
        details: `Submitted team project "${project.robotName}" (${project.teamName})`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, project, totalXp: user.xp, badges: user.badges }, { status: 201 });
    }

    return NextResponse.json({ error: 'Unknown project kind' }, { status: 400 });
  } catch (err) {
    console.error('Project create error:', err);
    return NextResponse.json({ error: 'Failed to save project' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  if (!hasPermission(user.role, 'evaluate_project')) {
    return NextResponse.json(
      { error: 'Forbidden: Only teachers or administrators can evaluate projects' },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = EvaluateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid evaluation payload' }, { status: 400 });
    }

    const { kind, projectId, score, feedback } = parsed.data;

    if (kind === 'virtual') {
      const target = db.virtualProjects.find((p) => p.id === projectId);
      if (!target) {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
      }
      if (!canAccessTenantResource(user, target.schoolId)) {
        return NextResponse.json({ error: 'Forbidden: Cross-tenant access blocked' }, { status: 403 });
      }
      target.teacherScore = score;
      target.teacherFeedback = feedback.trim();
      appendAuditLog(db, {
        schoolId: target.schoolId,
        actorId: user.id,
        actorRole: user.role,
        action: 'EVALUATE_VIRTUAL_PROJECT',
        details: `Scored "${target.robotName}" ${score}/100`,
      });
      writeDb(db);
      return NextResponse.json({ ok: true, project: target });
    }

    const target = db.teamProjects.find((p) => p.id === projectId);
    if (!target) {
      return NextResponse.json({ error: 'Team project not found' }, { status: 404 });
    }
    if (!canAccessTenantResource(user, target.schoolId)) {
      return NextResponse.json({ error: 'Forbidden: Cross-tenant access blocked' }, { status: 403 });
    }
    target.teacherScore = score;
    target.teacherFeedback = feedback.trim();
    target.evaluatedBy = user.name.en;
    target.status = 'evaluated';
    target.updatedAt = new Date().toISOString();

    appendAuditLog(db, {
      schoolId: target.schoolId,
      actorId: user.id,
      actorRole: user.role,
      action: 'EVALUATE_TEAM_PROJECT',
      details: `Evaluated team "${target.teamName}" (${score}/100)`,
    });
    writeDb(db);
    return NextResponse.json({ ok: true, project: target });
  } catch (err) {
    console.error('Project evaluate error:', err);
    return NextResponse.json({ error: 'Failed to evaluate project' }, { status: 500 });
  }
}

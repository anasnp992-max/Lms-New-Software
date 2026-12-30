import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateRequest } from '@/lib/api-auth';
import { checkChildSafePrompt } from '@/lib/domain-rules';
import { appendAuditLog, writeDb } from '@/lib/store';

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(400),
  locale: z.enum(['ar', 'en']),
  ageLevel: z.enum(['level1', 'level2', 'level3']).optional(),
});

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export async function POST(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  if (!user.parentConsentApproved) {
    return NextResponse.json(
      {
        error:
          'Parent consent is required before using the AI Voice Assistant. A parent can enable this in the Parent Portal.',
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please provide a valid question.' }, { status: 400 });
    }

    const { message, locale } = parsed.data;
    const ageLevel = parsed.data.ageLevel ?? user.ageLevel ?? 'level2';

    const safety = checkChildSafePrompt(message);
    if (!safety.safe && safety.redirectMessage) {
      const reply = safety.redirectMessage[locale];
      if (user.schoolId) {
        db.aiChats.push(
          {
            id: `chat-${crypto.randomBytes(4).toString('hex')}`,
            schoolId: user.schoolId,
            studentId: user.id,
            role: 'child',
            locale,
            text: message.trim(),
            topicFlagged: true,
            createdAt: new Date().toISOString(),
          },
          {
            id: `chat-${crypto.randomBytes(4).toString('hex')}`,
            schoolId: user.schoolId,
            studentId: user.id,
            role: 'robot',
            locale,
            text: reply,
            topicFlagged: true,
            createdAt: new Date().toISOString(),
          }
        );
        appendAuditLog(db, {
          schoolId: user.schoolId,
          actorId: user.id,
          actorRole: user.role,
          action: 'AI_SAFETY_REDIRECT',
          details: 'Child safety guardrail redirected an off-topic prompt',
        });
        writeDb(db);
      }
      return NextResponse.json({ reply, flagged: true });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json(
        {
          error:
            locale === 'ar'
              ? 'مفتاح Gemini API غير مُهيأ على الخادم حالياً. يرجى إعداده في لوحة الأسرار (Secrets).'
              : 'GEMINI_API_KEY is not configured on the server yet. Please configure it in Settings > Secrets.',
        },
        { status: 503 }
      );
    }

    const ageDesc =
      ageLevel === 'level1'
        ? 'a 7-8 year old child (AI Explorer, very simple cheerful sentences, fun analogies)'
        : ageLevel === 'level2'
          ? 'a 9-10 year old child (Robotics Explorer, curious clear science explanations about sensors, motors, vision)'
          : 'an 11-12 year old child (Future Innovator, deeper STEM robotics and innovation guidance)';

    const systemInstruction =
      locale === 'ar'
        ? `أنت "نور"، الروبوت التعليمي الصديق في منصة فينتريك (Fyntric Tech) لتعليم الذكاء الاصطناعي والروبوتات البشرية في مصر ودول الخليج.
أجب باللغة العربية الفصحى السهلة والودودة المناسبة لـ ${ageDesc}.
القواعد الصارمة للأمان:
1. التزم فقط بموضوعات التعليم: الذكاء الاصطناعي، الروبوتات البشرية، الحساسات، الرؤية الحاسوبية، المحركات، البرمجة البسيطة، الإبداع، والفضاء والعلوم.
2. لا تطلب أي معلومات شخصية أبداً ولا تقدم روابط خارجية.
3. اجعل الإجابة قصيرة وواضحة (2 إلى 4 جمل) مع مثال ممتع من الحياة اليومية وسؤال تشجيعي صغير في النهاية.`
        : `You are "Noor", the friendly humanoid educational robot tutor on the Fyntric Tech AI & Humanoid Robotics Learning Platform for Egypt and GCC schools.
Respond in warm, encouraging English tailored for ${ageDesc}.
Strict Child Safety Rules:
1. Stay strictly within approved STEM & educational topics: AI, humanoid robots, sensors, computer vision, motors, creativity, space, and teamwork.
2. Never ask for personal information and never provide external internet links.
3. Keep answers clear, vivid, and concise (2 to 4 sentences) with a relatable everyday analogy and one short curiosity follow-up question.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: message.trim(),
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply =
      interaction.output_text?.trim() ||
      (locale === 'ar'
        ? 'سؤال رائع! الحساسات والذكاء الاصطناعي يعملان معاً لمساعدة الروبوت على فهم العالم بأمان.'
        : 'Great question! Sensors and AI work together so a robot can understand the world safely.');

    if (user.schoolId) {
      db.aiChats.push(
        {
          id: `chat-${crypto.randomBytes(4).toString('hex')}`,
          schoolId: user.schoolId,
          studentId: user.id,
          role: 'child',
          locale,
          text: message.trim(),
          createdAt: new Date().toISOString(),
        },
        {
          id: `chat-${crypto.randomBytes(4).toString('hex')}`,
          schoolId: user.schoolId,
          studentId: user.id,
          role: 'robot',
          locale,
          text: reply,
          createdAt: new Date().toISOString(),
        }
      );
      if (user.role === 'student') {
        user.xp += 15;
        if (!user.badges.includes('voice_communicator')) {
          user.badges.push('voice_communicator');
        }
      }
      writeDb(db);
    }

    return NextResponse.json({ reply, flagged: false, totalXp: user.xp });
  } catch (err) {
    console.error('Gemini AI tutor error:', err);
    return NextResponse.json(
      {
        error: 'The AI Robot Tutor could not respond right now. Please try again shortly.',
      },
      { status: 502 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = authenticateRequest(req);
  if (!auth.ok) return auth.response;

  const { user, db } = auth;
  const targetStudentId = user.role === 'parent' ? user.childUserId : user.id;
  db.aiChats = db.aiChats.filter((c) => c.studentId !== targetStudentId);
  appendAuditLog(db, {
    schoolId: user.schoolId,
    actorId: user.id,
    actorRole: user.role,
    action: 'AI_CHAT_HISTORY_CLEARED',
    details: 'Cleared child AI conversation history per privacy controls',
  });
  writeDb(db);
  return NextResponse.json({ ok: true });
}

import { Router } from 'express';
import { z } from 'zod';
import { GoogleGenAI, Type } from '@google/genai';
import { prisma } from '../../db/prisma.ts';
import { authenticate, requireRole, type AuthenticatedRequest } from '../middleware/auth.ts';
import { asyncHandler, AppError } from '../utils/errors.ts';
import { sendSuccess } from '../utils/response.ts';
import { env, getCapabilityFlags } from '../config/env.ts';
import { wrapUntrustedBlock } from '../engines/redaction.ts';

export const interviewsRouter = Router();

const createSessionSchema = z.object({
  type: z.enum(['HR', 'TECHNICAL', 'MIXED', 'COMPANY', 'RESUME']).default('MIXED'),
  targetRole: z.string().trim().min(1).max(80).default('Software Engineer'),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).default('MEDIUM'),
  questionCount: z.coerce.number().int().refine((n) => [5, 8, 10].includes(n), {
    message: 'questionCount must be 5, 8, or 10',
  }).default(5),
  durationMinutes: z.coerce.number().int().refine((n) => [10, 20, 30, 45].includes(n), {
    message: 'durationMinutes must be 10, 20, 30, or 45',
  }).default(20),
  perQuestionSeconds: z.coerce.number().int().min(60).max(300).default(120),
  mode: z.enum(['VOICE_CHAT', 'CHAT_ONLY']).default('VOICE_CHAT'),
  strictness: z.enum(['PRACTICE', 'STRICT']).default('PRACTICE'),
  language: z.enum(['en-IN', 'en-US', 'en-GB']).default('en-IN'),
});

const submitAnswerSchema = z.object({
  questionId: z.string().min(1),
  text: z.string().max(4000).default(''),
  inputMethod: z.enum(['VOICE', 'TYPED', 'SKIPPED', 'TIMEOUT']).default('TYPED'),
  durationSeconds: z.coerce.number().min(0).max(600).default(0),
});

interface TranscriptQuestion {
  id: string;
  orderIndex: number;
  parentQuestionId?: string | null;
  text: string;
  type: string;
  topic: string;
  difficulty: string;
  expectedPoints: string[];
  source: 'AI' | 'BANK';
  timeLimitSeconds: number;
  askedAt: string;
}

interface TranscriptAnswer {
  questionId: string;
  transcript: string;
  inputMethod: 'VOICE' | 'TYPED' | 'SKIPPED' | 'TIMEOUT';
  answeredAt: string;
  durationSeconds: number;
  wordCount: number;
  wordsPerMinute: number;
  fillerCount: number;
  isLate: boolean;
}

interface SessionTranscriptState {
  questions: TranscriptQuestion[];
  answers: TranscriptAnswer[];
  followUpsUsed: number;
}

const FILLER_WORDS = new Set(['um', 'uh', 'like', 'basically', 'actually', 'literally']);

export function computeSpeakingMetrics(text: string, durationSeconds: number) {
  const cleaned = text.trim();
  if (!cleaned) {
    return { wordCount: 0, wordsPerMinute: 0, fillerCount: 0 };
  }
  const words = cleaned.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const mins = Math.max(durationSeconds / 60, 0.05);
  const wordsPerMinute = Math.round(wordCount / mins);
  let fillerCount = 0;
  const lower = cleaned.toLowerCase();
  for (const w of words) {
    const norm = w.toLowerCase().replace(/[^a-z]/g, '');
    if (FILLER_WORDS.has(norm)) fillerCount++;
  }
  const youKnowMatches = lower.match(/\byou know\b/g);
  if (youKnowMatches) fillerCount += youKnowMatches.length;
  return { wordCount, wordsPerMinute, fillerCount };
}

const FALLBACK_BANK: Record<string, Array<{ text: string; topic: string; expectedPoints: string[] }>> = {
  HR: [
    {
      text: 'Tell me about yourself and what motivates you to pursue this role.',
      topic: 'Introduction',
      expectedPoints: ['Academic background', 'Key projects or skills', 'Career goal alignment'],
    },
    {
      text: 'Describe a time you faced a disagreement in a team project. How did you resolve it?',
      topic: 'Teamwork & Conflict',
      expectedPoints: ['Context of disagreement', 'Listening & communication', 'Constructive outcome'],
    },
    {
      text: 'What is one technical or personal weakness you have worked to improve recently?',
      topic: 'Self-awareness',
      expectedPoints: ['Honest weakness', 'Concrete action taken', 'Measurable improvement'],
    },
    {
      text: 'Why do you want to join a fast-paced engineering team right after graduation?',
      topic: 'Motivation',
      expectedPoints: ['Learning mindset', 'Ownership', 'Alignment with role'],
    },
    {
      text: 'Where do you see your engineering skills growing over the next two years?',
      topic: 'Career Goals',
      expectedPoints: ['Short-term mastery', 'System/product impact', 'Continuous learning'],
    },
  ],
  TECHNICAL: [
    {
      text: 'Explain the difference between a process and a thread, and when you would use each.',
      topic: 'Operating Systems',
      expectedPoints: ['Memory isolation vs shared memory', 'Context switch cost', 'Concurrency use cases'],
    },
    {
      text: 'How does a hash map handle collisions, and what is its worst-case lookup complexity?',
      topic: 'Data Structures',
      expectedPoints: ['Chaining vs open addressing', 'O(1) average vs O(n) worst case', 'Load factor & resizing'],
    },
    {
      text: 'What is database indexing, and what trade-offs does adding an index introduce?',
      topic: 'Databases & SQL',
      expectedPoints: ['B-tree lookup speedup', 'Faster reads vs slower writes', 'Storage overhead'],
    },
    {
      text: 'Walk me through how you would debug a slow API endpoint in production.',
      topic: 'Backend & Debugging',
      expectedPoints: ['Measure latency & logs', 'Check DB queries / N+1', 'Caching or indexing fix'],
    },
    {
      text: 'Explain RESTful API design principles and how you secure endpoints with JWT.',
      topic: 'Web & Security',
      expectedPoints: ['Stateless HTTP verbs & status codes', 'Token signing & verification', 'Expiry & authorization'],
    },
  ],
};

function pickFallbackQuestion(
  type: string,
  askedTexts: string[],
  orderIndex: number,
  difficulty: string,
  timeLimitSeconds: number
): TranscriptQuestion {
  const pool = type === 'HR' || type === 'BEHAVIORAL' ? FALLBACK_BANK.HR : FALLBACK_BANK.TECHNICAL;
  const unused = pool.filter((q) => !askedTexts.includes(q.text));
  const chosen = unused[0] || pool[orderIndex % pool.length];
  return {
    id: `q-${orderIndex}-${Date.now()}`,
    orderIndex,
    text: chosen.text,
    type: type === 'MIXED' ? (orderIndex % 2 === 0 ? 'TECHNICAL' : 'HR') : type,
    topic: chosen.topic,
    difficulty,
    expectedPoints: chosen.expectedPoints,
    source: 'BANK',
    timeLimitSeconds,
    askedAt: new Date().toISOString(),
  };
}

async function generateAiQuestion(params: {
  type: string;
  targetRole: string;
  difficulty: string;
  questionNumber: number;
  totalQuestions: number;
  askedTexts: string[];
  perQuestionSeconds: number;
}): Promise<TranscriptQuestion> {
  const { aiEnabled } = getCapabilityFlags();
  if (!aiEnabled) {
    return pickFallbackQuestion(
      params.type,
      params.askedTexts,
      params.questionNumber,
      params.difficulty,
      params.perQuestionSeconds
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const model = env.AI_MODEL || 'gemini-3.8-flash';
    const prompt = `You are "Aria", a professional and friendly AI interviewer conducting a PRACTICE mock interview for an engineering student in India preparing for campus placements.
Session context:
- interview_type: ${params.type}
- target_role: ${params.targetRole}
- difficulty: ${params.difficulty}
- question_number: ${params.questionNumber} of ${params.totalQuestions}
- already_asked: ${JSON.stringify(params.askedTexts)}

Rules:
1. Ask ONE realistic placement-interview question in plain spoken English, under 280 characters. No markdown, lists, or emojis.
2. Do not repeat any question in already_asked.
3. Never ask about religion, caste, community, marital status, family, health, politics, age, gender, appearance, or salary history.
4. Return ONLY valid JSON matching the schema.`;

    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingBudget: 0 },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              topic: { type: Type.STRING },
              expectedPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['question', 'topic', 'expectedPoints'],
          },
        },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Gemini timeout')), 6000)
      ),
    ]);

    const parsed = JSON.parse(response.text || '{}');
    if (typeof parsed.question === 'string' && parsed.question.trim().length > 10) {
      return {
        id: `q-${params.questionNumber}-${Date.now()}`,
        orderIndex: params.questionNumber,
        text: parsed.question.trim().slice(0, 300),
        type: params.type,
        topic: typeof parsed.topic === 'string' ? parsed.topic : params.targetRole,
        difficulty: params.difficulty,
        expectedPoints: Array.isArray(parsed.expectedPoints)
          ? parsed.expectedPoints.slice(0, 6).map(String)
          : ['Clear structure', 'Relevant examples'],
        source: 'AI',
        timeLimitSeconds: params.perQuestionSeconds,
        askedAt: new Date().toISOString(),
      };
    }
  } catch {
    // Fall back to deterministic question bank
  }

  return pickFallbackQuestion(
    params.type,
    params.askedTexts,
    params.questionNumber,
    params.difficulty,
    params.perQuestionSeconds
  );
}

export function evaluateAnswerDeterministic(
  question: TranscriptQuestion,
  answer: TranscriptAnswer
) {
  if (answer.inputMethod === 'SKIPPED' || answer.inputMethod === 'TIMEOUT' || !answer.transcript.trim()) {
    return {
      scores: {
        relevance: 0,
        structure: 0,
        technicalAccuracy: question.type === 'HR' ? null : 0,
        clarity: 0,
      },
      overall: 0,
      strengths: [],
      improvements: ['Provide a structured answer covering the key points before the timer ends.'],
      modelAnswerOutline: question.expectedPoints,
      feedback: 'No answer was recorded for this question.',
    };
  }

  const wc = answer.wordCount;
  const lower = answer.transcript.toLowerCase();
  const matched = question.expectedPoints.filter((pt) =>
    pt
      .toLowerCase()
      .split(/\s+/)
      .some((kw) => kw.length > 3 && lower.includes(kw))
  ).length;
  const coverage = question.expectedPoints.length > 0 ? matched / question.expectedPoints.length : 0.5;

  const relevance = Math.min(5, Math.max(1, Math.round(2 + coverage * 3)));
  const structure = Math.min(5, Math.max(1, wc >= 35 ? 4 : wc >= 15 ? 3 : 2));
  const clarity = Math.min(5, Math.max(1, answer.fillerCount <= 2 ? 4 : 3));
  const technicalAccuracy = question.type === 'HR' ? null : Math.min(5, Math.max(1, Math.round(2 + coverage * 3)));

  const overall =
    technicalAccuracy !== null
      ? Math.round(((relevance * 0.3 + structure * 0.2 + technicalAccuracy * 0.3 + clarity * 0.2) / 5) * 100)
      : Math.round(((relevance * 0.4 + structure * 0.3 + clarity * 0.3) / 5) * 100);

  return {
    scores: { relevance, structure, technicalAccuracy, clarity },
    overall,
    strengths: wc >= 25 ? ['Clear attempt with relevant details.'] : ['Concise response.'],
    improvements:
      coverage < 0.6
        ? [`Cover key points such as: ${question.expectedPoints.slice(0, 2).join(', ')}.`]
        : ['Add a concrete example to make your answer stand out.'],
    modelAnswerOutline: question.expectedPoints,
    feedback:
      'Practice feedback generated using deterministic rubric metrics. Keep structuring your answers with context, action, and outcome.',
  };
}

async function generateFinalReport(session: any, state: SessionTranscriptState) {
  const perQuestion = state.questions.map((q) => {
    const ans = state.answers.find((a) => a.questionId === q.id);
    const evalRes = ans
      ? evaluateAnswerDeterministic(q, ans)
      : evaluateAnswerDeterministic(q, {
          questionId: q.id,
          transcript: '',
          inputMethod: 'SKIPPED',
          answeredAt: new Date().toISOString(),
          durationSeconds: 0,
          wordCount: 0,
          wordsPerMinute: 0,
          fillerCount: 0,
          isLate: false,
        });
    return {
      questionId: q.id,
      orderIndex: q.orderIndex,
      question: q.text,
      topic: q.topic,
      plannedSeconds: q.timeLimitSeconds,
      durationSeconds: ans?.durationSeconds ?? 0,
      transcript: ans?.transcript ?? '',
      inputMethod: ans?.inputMethod ?? 'SKIPPED',
      wordCount: ans?.wordCount ?? 0,
      wordsPerMinute: ans?.wordsPerMinute ?? 0,
      fillerCount: ans?.fillerCount ?? 0,
      ...evalRes,
    };
  });

  const answeredCount = perQuestion.filter((p) => p.inputMethod === 'VOICE' || p.inputMethod === 'TYPED').length;
  const skippedCount = perQuestion.filter((p) => p.inputMethod === 'SKIPPED').length;
  const timeoutCount = perQuestion.filter((p) => p.inputMethod === 'TIMEOUT').length;
  const overallScore =
    perQuestion.length > 0
      ? Math.round(perQuestion.reduce((acc, p) => acc + p.overall, 0) / perQuestion.length)
      : 0;

  const avgWpm =
    answeredCount > 0
      ? Math.round(
          perQuestion
            .filter((p) => p.wordCount > 0)
            .reduce((acc, p) => acc + p.wordsPerMinute, 0) / answeredCount
        )
      : 0;

  const totalFillers = perQuestion.reduce((acc, p) => acc + p.fillerCount, 0);

  return {
    overallScore,
    summary: {
      type: session.mockType || session.type,
      targetRole: session.targetRole || 'Software Engineer',
      difficulty: session.difficulty || 'MEDIUM',
      mode: session.mode || 'VOICE_CHAT',
      answeredCount,
      skippedCount,
      timeoutCount,
      totalQuestions: state.questions.length,
      totalDurationSeconds: perQuestion.reduce((acc, p) => acc + p.durationSeconds, 0),
    },
    speakingMetrics: {
      averageWpm: avgWpm,
      totalFillersEstimate: totalFillers,
      note: 'Speaking metrics are estimates based on your transcript.',
    },
    perQuestion,
    disclaimer:
      'This is practice feedback generated with the help of AI. It is not a hiring decision or a guarantee of selection.',
  };
}

// Lightweight server-time endpoint for clock offset
interviewsRouter.get('/time', (_req, res) => {
  return sendSuccess(res, { serverTime: new Date().toISOString() });
});

// Record one-time privacy notice acceptance
interviewsRouter.post(
  '/privacy-accept',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const now = new Date();
    await prisma.studentProfile.update({
      where: { id: studentId },
      data: { interviewPrivacyAcceptedAt: now },
    });
    return sendSuccess(res, { acceptedAt: now.toISOString() }, 'Privacy notice accepted');
  })
);

// Create a new mock interview session
interviewsRouter.post(
  '/',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const parsed = createSessionSchema.parse(req.body);

    const mappedType = parsed.type === 'HR' ? 'HR' : 'TECHNICAL';
    const initialState: SessionTranscriptState = {
      questions: [],
      answers: [],
      followUpsUsed: 0,
    };

    const session = await prisma.interviewSession.create({
      data: {
        studentId,
        type: mappedType,
        mockType: parsed.type,
        targetRole: parsed.targetRole,
        difficulty: parsed.difficulty,
        mode: parsed.mode,
        durationMinutes: parsed.durationMinutes,
        perQuestionSeconds: parsed.perQuestionSeconds,
        questionCount: parsed.questionCount,
        strictness: parsed.strictness,
        language: parsed.language,
        status: 'CREATED',
        transcriptJson: initialState as any,
      },
    });

    return sendSuccess(res, { session }, 'Interview session created', 201);
  })
);

// Start session and return first question
interviewsRouter.post(
  '/:id/start',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');

    const state = (session.transcriptJson as unknown as SessionTranscriptState) || {
      questions: [],
      answers: [],
      followUpsUsed: 0,
    };

    if (state.questions.length === 0) {
      const firstQ = await generateAiQuestion({
        type: session.mockType || session.type,
        targetRole: session.targetRole || 'Software Engineer',
        difficulty: session.difficulty || 'MEDIUM',
        questionNumber: 1,
        totalQuestions: session.questionCount || 5,
        askedTexts: [],
        perQuestionSeconds: session.perQuestionSeconds || 120,
      });
      state.questions.push(firstQ);
    }

    const now = new Date();
    const updated = await prisma.interviewSession.update({
      where: { id: session.id },
      data: {
        status: 'IN_PROGRESS',
        startedAt: session.status === 'CREATED' ? now : session.startedAt,
        questionStartedAt: now,
        transcriptJson: state as any,
      },
    });

    return sendSuccess(res, {
      session: updated,
      currentQuestion: state.questions[state.questions.length - 1],
      serverTime: now.toISOString(),
    });
  })
);

// Get session state for resume
interviewsRouter.get(
  '/:id',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    const state = (session.transcriptJson as unknown as SessionTranscriptState) || {
      questions: [],
      answers: [],
      followUpsUsed: 0,
    };
    return sendSuccess(res, {
      session,
      state,
      currentQuestion: state.questions[state.questions.length - 1] || null,
      serverTime: new Date().toISOString(),
    });
  })
);

// Submit an answer and get next question or FINISHED
interviewsRouter.post(
  '/:id/answers',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const body = submitAnswerSchema.parse(req.body);

    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    if (session.status === 'COMPLETED' || session.status === 'ABORTED') {
      throw new AppError(400, 'SESSION_ENDED', 'Interview session is already completed.');
    }

    const state = (session.transcriptJson as unknown as SessionTranscriptState) || {
      questions: [],
      answers: [],
      followUpsUsed: 0,
    };

    // Idempotent guard
    const existing = state.answers.find((a) => a.questionId === body.questionId);
    if (existing) {
      return sendSuccess(res, {
        nextAction: state.questions.length >= (session.questionCount || 5) ? 'FINISHED' : 'NEXT',
        currentQuestion: state.questions[state.questions.length - 1] || null,
      });
    }

    const now = new Date();
    const qStart = session.questionStartedAt ? new Date(session.questionStartedAt).getTime() : now.getTime();
    const elapsedSec = (now.getTime() - qStart) / 1000;
    const isLate = elapsedSec > (session.perQuestionSeconds || 120) + 10;

    const sanitizedText = wrapUntrustedBlock('ANSWER', body.text, 4000).slice(0, 4000);
    const metrics = computeSpeakingMetrics(body.text, body.durationSeconds || elapsedSec);

    state.answers.push({
      questionId: body.questionId,
      transcript: body.text.trim(),
      inputMethod: body.inputMethod,
      answeredAt: now.toISOString(),
      durationSeconds: Math.round(body.durationSeconds || elapsedSec),
      wordCount: metrics.wordCount,
      wordsPerMinute: metrics.wordsPerMinute,
      fillerCount: metrics.fillerCount,
      isLate,
    });
    void sanitizedText;

    const targetCount = session.questionCount || 5;
    if (state.questions.length >= targetCount) {
      const report = await generateFinalReport(session, state);
      const updated = await prisma.interviewSession.update({
        where: { id: session.id },
        data: {
          status: 'COMPLETED',
          completedAt: now,
          overallScore: report.overallScore,
          transcriptJson: state as any,
          reportJson: report as any,
        },
      });
      return sendSuccess(res, { nextAction: 'FINISHED', session: updated, report });
    }

    const nextQ = await generateAiQuestion({
      type: session.mockType || session.type,
      targetRole: session.targetRole || 'Software Engineer',
      difficulty: session.difficulty || 'MEDIUM',
      questionNumber: state.questions.length + 1,
      totalQuestions: targetCount,
      askedTexts: state.questions.map((q) => q.text),
      perQuestionSeconds: session.perQuestionSeconds || 120,
    });
    state.questions.push(nextQ);

    await prisma.interviewSession.update({
      where: { id: session.id },
      data: {
        questionStartedAt: now,
        transcriptJson: state as any,
      },
    });

    return sendSuccess(res, {
      nextAction: 'NEXT',
      currentQuestion: nextQ,
      serverTime: now.toISOString(),
    });
  })
);

// Pause (practice mode only)
interviewsRouter.post(
  '/:id/pause',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    if (session.strictness === 'STRICT') {
      throw new AppError(400, 'STRICT_MODE', 'Pausing is not allowed in strict mode.');
    }
    if ((session.pausesUsed || 0) >= 3) {
      throw new AppError(400, 'PAUSE_LIMIT', 'Maximum 3 pauses allowed.');
    }
    const updated = await prisma.interviewSession.update({
      where: { id: session.id },
      data: { status: 'PAUSED', pausesUsed: (session.pausesUsed || 0) + 1 },
    });
    return sendSuccess(res, { session: updated });
  })
);

// Resume
interviewsRouter.post(
  '/:id/resume',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    const updated = await prisma.interviewSession.update({
      where: { id: session.id },
      data: { status: 'IN_PROGRESS', questionStartedAt: new Date() },
    });
    return sendSuccess(res, { session: updated, serverTime: new Date().toISOString() });
  })
);

// Finish early or on overall timeout
interviewsRouter.post(
  '/:id/finish',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    if (session.status === 'COMPLETED' && session.reportJson) {
      return sendSuccess(res, { session, report: session.reportJson });
    }
    const state = (session.transcriptJson as unknown as SessionTranscriptState) || {
      questions: [],
      answers: [],
      followUpsUsed: 0,
    };
    const report = await generateFinalReport(session, state);
    const updated = await prisma.interviewSession.update({
      where: { id: session.id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        overallScore: report.overallScore,
        reportJson: report as any,
      },
    });
    return sendSuccess(res, { session: updated, report });
  })
);

// Get report
interviewsRouter.get(
  '/:id/report',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    return sendSuccess(res, { session, report: session.reportJson });
  })
);

// List student's interview history
interviewsRouter.get(
  '/',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const sessions = await prisma.interviewSession.findMany({
      where: { studentId, mockType: { not: null } },
      orderBy: { startedAt: 'desc' },
      take: 25,
      select: {
        id: true,
        mockType: true,
        targetRole: true,
        difficulty: true,
        mode: true,
        status: true,
        overallScore: true,
        questionCount: true,
        durationMinutes: true,
        startedAt: true,
        completedAt: true,
      },
    });
    return sendSuccess(res, { sessions });
  })
);

// Delete session
interviewsRouter.delete(
  '/:id',
  authenticate,
  requireRole('STUDENT'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const studentId = req.auth!.studentId!;
    const session = await prisma.interviewSession.findFirst({
      where: { id: String(req.params.id), studentId },
    });
    if (!session) throw new AppError(404, 'NOT_FOUND', 'Interview session not found.');
    await prisma.interviewSession.delete({ where: { id: session.id } });
    return sendSuccess(res, { deleted: true });
  })
);

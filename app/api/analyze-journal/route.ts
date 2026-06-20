/**
 * POST /api/analyze-journal
 *
 * Decision Engine Pipeline:
 * Journal → Sentiment Analysis → Stress Detection → Cognitive Distortion Detection
 * → Risk Classification → Personalized Intervention → Reflection Prompt → Progress Tracking
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { callGemini, callGroq, buildJournalPrompt, extractJson, sanitize } from '@/lib/serverAI';
import { JournalAnalysisSchema } from '@/lib/validators';
import { UserProfile, JournalEntry } from '@/types';

// ── Request schema ─────────────────────────────────────────────────
const RequestSchema = z.object({
  journal: z.string().min(10, 'Journal too short').max(10000),
  userProfile: z.object({
    name: z.string(),
    exams: z.array(z.object({ examId: z.string(), examName: z.string(), examDate: z.string(), category: z.string() })),
    pssScore: z.number().min(0).max(40),
    stressFingerprint: z
      .object({
        primaryTrigger: z.string(),
        peakStressWindow: z.string(),
        stressStyle: z.string(),
        recoverySpeed: z.string(),
        burnoutRisk: z.number(),
        generatedAt: z.string(),
      })
      .nullable()
      .optional(),
    streakDays: z.number(),
    level: z.number(),
  }),
  recentEntries: z.array(
    z.object({
      date: z.string(),
      moodBefore: z.number(),
      aiAnalysis: z
        .object({
          moodScore: z.number().optional(),
          stressScore: z.number().optional(),
          triggers: z.array(z.string()).optional(),
        })
        .optional(),
    })
  ).max(10),
});

// ── Fallback analysis ──────────────────────────────────────────────
function buildFallback(moodBefore: number) {
  return {
    moodScore: moodBefore,
    stressScore: 50,
    triggers: [],
    cognitiveDistortions: [],
    burnoutRisk: 30,
    crisisType: null,
    philosophyRecommended: null,
    insight: 'Keep journaling — patterns emerge over time.',
    affirmation: 'You are doing your best, and that is enough.',
    suggestedActivities: ['10-minute walk'],
    questsGenerated: [
      { type: 'mind', title: '5-Minute Mindfulness', description: 'Focus on 5 deep breaths. Count each exhale.', xpReward: 30 },
      { type: 'body', title: 'Desk Stretch Break', description: 'Roll your neck, shoulders, and wrists for 3 minutes.', xpReward: 25 },
      { type: 'focus', title: 'One Concept Deep Dive', description: 'Pick one topic you struggle with. Read just the summary/formula.', xpReward: 35 },
    ],
  };
}

export async function POST(req: NextRequest) {
  try {
    // 1. Parse and validate request
    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    }

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const { journal, userProfile, recentEntries } = parsed.data;
    const sanitizedJournal = sanitize(journal, 2000);

    // 2. Build prompt
    const prompt = buildJournalPrompt(
      sanitizedJournal,
      userProfile as UserProfile,
      recentEntries as JournalEntry[]
    );

    let rawAnalysis: unknown;
    let provider: 'gemini' | 'groq' = 'gemini';

    // 3. Try Gemini first (better reasoning for clinical analysis)
    try {
      const raw = await callGemini(prompt);
      rawAnalysis = extractJson(raw);
    } catch (geminiErr) {
      const msg = geminiErr instanceof Error ? geminiErr.message : '';
      // 4. Fallback to Groq if rate-limited
      if (msg.includes('RATE_LIMITED')) {
        provider = 'groq';
        try {
          const groqPrompt = `Analyze this exam student's journal and return JSON with: moodScore (1-10), stressScore (0-100), triggers (array), cognitiveDistortions (array of {type,detected,reframe}), burnoutRisk (0-100), crisisType (null or string), philosophyRecommended (null or string), insight (string), affirmation (string), suggestedActivities (array), questsGenerated (array of exactly 3 {type,title,description,xpReward}).

Journal: "${sanitizedJournal.slice(0, 500)}"

Return ONLY valid JSON.`;
          const raw = await callGroq(
            'You are a wellness AI for Indian exam students. Return only valid JSON.',
            groqPrompt,
            1024
          );
          rawAnalysis = extractJson(raw);
        } catch {
          rawAnalysis = buildFallback(body.userProfile?.pssScore ?? 5);
          provider = 'groq';
        }
      } else {
        throw geminiErr;
      }
    }

    // 5. Validate AI response with Zod
    const analysisResult = JournalAnalysisSchema.safeParse(rawAnalysis);
    const analysis = analysisResult.success
      ? analysisResult.data
      : buildFallback(userProfile.pssScore ?? 5);

    return NextResponse.json({ analysis, provider, fallback: !analysisResult.success });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API /analyze-journal]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/weekly-report
 * Generates a weekly mental wellness narrative report from journal entries.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { callGemini, buildWeeklyReportPrompt, extractJson } from '@/lib/serverAI';
import { WeeklyInsightSchema } from '@/lib/validators';
import { UserProfile, JournalEntry } from '@/types';

const RequestSchema = z.object({
  entries: z.array(
    z.object({
      id: z.string(),
      date: z.string(),
      text: z.string(),
      moodBefore: z.number(),
      energyLevel: z.number(),
      sleepHours: z.number(),
      aiAnalysis: z
        .object({
          moodScore: z.number().optional(),
          stressScore: z.number().optional(),
          triggers: z.array(z.string()).optional(),
        })
        .optional(),
      activities: z.array(z.any()).default([]),
    })
  ).min(1).max(30),
  userProfile: z.object({
    name: z.string(),
    exams: z.array(z.object({ examId: z.string(), examName: z.string(), examDate: z.string(), category: z.string() })),
    pssScore: z.number(),
    streakDays: z.number(),
    level: z.number(),
    stressFingerprint: z.any().optional(),
  }),
});

function buildFallbackReport(entries: z.infer<typeof RequestSchema>['entries'], userProfile: z.infer<typeof RequestSchema>['userProfile']) {
  const avgMood = entries.reduce((s, e) => s + (e.aiAnalysis?.moodScore ?? e.moodBefore), 0) / entries.length;
  const avgStress = entries.reduce((s, e) => s + (e.aiAnalysis?.stressScore ?? 50), 0) / entries.length;
  const allTriggers = entries.flatMap((e) => e.aiAnalysis?.triggers ?? []);
  const topTriggers = Array.from(new Set(allTriggers)).slice(0, 3);

  return {
    avgStress: Math.round(avgStress),
    avgMood: Math.round(avgMood),
    topTriggers: topTriggers.length ? topTriggers : ['Syllabus pressure', 'Lack of sleep'],
    bestActivity: 'Deep Breathing Studio',
    streakHighlight: `You kept a streak of ${userProfile.streakDays} days — consistency is key!`,
    narrativeReport: `This week showed your commitment to your exam preparation. Your average stress was ${Math.round(avgStress)}% with an average mood of ${avgMood.toFixed(1)}/10. Keep taking regular breaks to prevent burnout.`,
    nextWeekFocus: 'Integrate a daily 5-minute deep breathing break between study blocks.',
    philosophyUsed: [] as ('ikigai' | 'stoic' | 'kaizen' | 'antifragile')[],
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });

    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: parsed.error.flatten() },
        { status: 422 }
      );
    }

    const { entries, userProfile } = parsed.data;

    let rawData: unknown;
    let provider: 'gemini' | 'fallback' = 'gemini';

    try {
      const prompt = buildWeeklyReportPrompt(entries as JournalEntry[], userProfile as UserProfile);
      const raw = await callGemini(prompt);
      rawData = extractJson(raw);
    } catch {
      rawData = buildFallbackReport(entries, userProfile);
      provider = 'fallback';
    }

    const result = WeeklyInsightSchema.safeParse(rawData);
    const weekOf = new Date().toISOString().split('T')[0];
    const report = result.success
      ? { ...result.data, weekOf }
      : { ...buildFallbackReport(entries, userProfile), weekOf };

    return NextResponse.json({ report, provider, fallback: !result.success });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API /weekly-report]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/quests
 * Generates 3 daily micro-quests tailored to the student's current mood and stress.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { callGroq, buildQuestGenerationPrompt, extractJson } from '@/lib/serverAI';

const RequestSchema = z.object({
  moodScore: z.number().min(1).max(10),
  stressScore: z.number().min(0).max(100),
  examName: z.string().min(1).max(100),
});

const QuestArraySchema = z.array(
  z.object({
    type: z.enum(['mind', 'body', 'focus']),
    title: z.string().min(1).max(100),
    description: z.string().min(1).max(500),
    xpReward: z.number().int().min(1).max(200),
  })
).min(1).max(10);

const STATIC_QUESTS = [
  { type: 'mind' as const, title: '5-Minute Mindfulness', description: 'Close your eyes and focus on 5 deep breaths. Count each exhale.', xpReward: 30 },
  { type: 'body' as const, title: 'Desk Stretch Break', description: 'Roll your neck, shoulders, and wrists for 3 minutes.', xpReward: 25 },
  { type: 'focus' as const, title: 'One Concept Deep Dive', description: 'Pick one topic you struggle with. Read just the summary/formula.', xpReward: 35 },
];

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

    const { moodScore, stressScore, examName } = parsed.data;

    let quests = STATIC_QUESTS;
    let provider: 'groq' | 'static' = 'groq';

    try {
      const raw = await callGroq(
        'You are a wellness quest generator for Indian exam students. Return only valid JSON arrays.',
        buildQuestGenerationPrompt(moodScore, stressScore, examName),
        512
      );
      const rawData = extractJson(raw);
      const result = QuestArraySchema.safeParse(rawData);
      if (result.success) {
        quests = result.data;
      } else {
        quests = STATIC_QUESTS;
        provider = 'static';
      }
    } catch {
      provider = 'static';
    }

    return NextResponse.json({ quests, provider });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API /quests]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/chat
 * Stateless chat endpoint — history is passed in the request body.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { callGroq, callGemini, buildNeuroBotSystemPrompt, sanitize } from '@/lib/serverAI';
import { UserProfile, JournalEntry } from '@/types';

const RequestSchema = z.object({
  message: z.string().min(1).max(2000),
  userProfile: z.object({
    name: z.string(),
    exams: z.array(z.object({ examId: z.string(), examName: z.string(), examDate: z.string(), category: z.string() })),
    pssScore: z.number().min(0).max(40),
    streakDays: z.number(),
    level: z.number(),
    stressFingerprint: z.any().optional(),
  }),
  recentJournals: z.array(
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
  ).max(10).default([]),
  history: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })
  ).max(20).default([]),
});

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

    const { message, userProfile, recentJournals, history } = parsed.data;
    const sanitizedMsg = sanitize(message, 1000);

    const systemPrompt = buildNeuroBotSystemPrompt(
      userProfile as UserProfile,
      recentJournals as JournalEntry[]
    );

    let response: string;
    let provider: 'groq' | 'gemini' = 'groq';

    // Primary: Groq (fast, conversational)
    try {
      response = await callGroq(systemPrompt, sanitizedMsg, 512, history);
    } catch (groqErr) {
      const msg = groqErr instanceof Error ? groqErr.message : '';
      if (msg.includes('RATE_LIMITED')) {
        // Fallback: Gemini for chat
        provider = 'gemini';
        try {
          const fullPrompt = `${systemPrompt}\n\nConversation history:\n${history
            .slice(-6)
            .map((m) => `${m.role === 'user' ? 'Student' : 'NeuroBot'}: ${m.content}`)
            .join('\n')}\n\nStudent: ${sanitizedMsg}\n\nNeuroBot:`;
          response = await callGemini(fullPrompt);
        } catch {
          response =
            "I'm here for you! The AI is a bit busy right now — please try again in a minute. Meanwhile, take a deep breath. 🌬️";
          provider = 'groq';
        }
      } else {
        throw groqErr;
      }
    }

    return NextResponse.json({ response, provider });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API /chat]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

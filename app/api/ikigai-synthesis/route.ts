/**
 * POST /api/ikigai-synthesis
 * Generates a purpose synthesis using the student's Ikigai answers.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { callGemini, callGroq, buildIkigaiPrompt, sanitize } from '@/lib/serverAI';
import { IkigaiAnswersSchema } from '@/lib/validators';

const RequestSchema = z.object({
  answers: z.object({
    love: z.string().min(1).max(500),
    goodAt: z.string().min(1).max(500),
    worldNeeds: z.string().min(1).max(500),
    paidFor: z.string().min(1).max(500),
    synthesis: z.string().default(''),
  }),
  examNames: z.array(z.string().min(1)).min(1).max(10),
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

    const { answers, examNames } = parsed.data;
    const sanitizedAnswers = {
      love: sanitize(answers.love, 300),
      goodAt: sanitize(answers.goodAt, 300),
      worldNeeds: sanitize(answers.worldNeeds, 300),
      paidFor: sanitize(answers.paidFor, 300),
      synthesis: '',
    };

    const prompt = buildIkigaiPrompt(sanitizedAnswers, examNames);

    let synthesis: string;
    let provider: 'gemini' | 'groq' = 'gemini';

    try {
      synthesis = await callGemini(prompt);
      synthesis = synthesis.trim();
    } catch (geminiErr) {
      const msg = geminiErr instanceof Error ? geminiErr.message : '';
      if (msg.includes('RATE_LIMITED')) {
        provider = 'groq';
        const groqPrompt = `Create a 2-sentence Ikigai synthesis for an Indian student who loves: "${sanitizedAnswers.love}", is good at: "${sanitizedAnswers.goodAt}", wants to help the world by: "${sanitizedAnswers.worldNeeds}", dreams of: "${sanitizedAnswers.paidFor}". They're preparing for ${examNames.join(', ')}.`;
        synthesis = await callGroq(
          'You are a compassionate life coach. Give a warm, personalized Ikigai synthesis.',
          groqPrompt,
          256
        );
      } else {
        throw geminiErr;
      }
    }

    return NextResponse.json({ synthesis, provider });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API /ikigai-synthesis]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

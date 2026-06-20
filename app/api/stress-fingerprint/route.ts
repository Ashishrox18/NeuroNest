/**
 * POST /api/stress-fingerprint
 * Generates a personalized stress profile from the PSS-10 score and exam list.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { callGemini, buildStressFingerprintPrompt, extractJson } from '@/lib/serverAI';
import { StressFingerprintSchema } from '@/lib/validators';

const RequestSchema = z.object({
  pssScore: z.number().int().min(0).max(40),
  examNames: z.array(z.string().min(1)).min(1).max(10),
});

function buildFallback(pssScore: number, examNames: string[]) {
  const zone = pssScore <= 13 ? 'low' : pssScore <= 26 ? 'moderate' : 'high';
  return {
    primaryTrigger:
      examNames.some((n) => ['NEET', 'JEE'].includes(n))
        ? 'Performance anxiety during mock tests'
        : 'Time management and syllabus overwhelm',
    peakStressWindow: 'Evening study sessions (8-11 PM)',
    stressStyle: zone === 'high' ? ('internalizer' as const) : ('mixed' as const),
    recoverySpeed: zone === 'low' ? ('fast' as const) : zone === 'moderate' ? ('medium' as const) : ('slow' as const),
    burnoutRisk: Math.min(95, pssScore * 2.2),
    generatedAt: new Date().toISOString(),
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

    const { pssScore, examNames } = parsed.data;

    let rawData: unknown;
    let provider: 'gemini' | 'fallback' = 'gemini';

    try {
      const raw = await callGemini(buildStressFingerprintPrompt(pssScore, examNames));
      rawData = extractJson(raw);
    } catch {
      rawData = buildFallback(pssScore, examNames);
      provider = 'fallback';
    }

    const result = StressFingerprintSchema.safeParse(rawData);
    const fingerprint = result.success ? result.data : buildFallback(pssScore, examNames);

    return NextResponse.json({ fingerprint, provider, fallback: !result.success });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[API /stress-fingerprint]', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

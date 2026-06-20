/**
 * Client-side AI Router
 *
 * All AI calls are proxied through Next.js API routes so API keys
 * never leave the server. Rate limiting is enforced server-side.
 */

import { UserProfile, JournalEntry, IkigaiAnswers } from '@/types';
import { JournalAnalysis, StressFingerprint, WeeklyInsight } from '@/types';

export type RouterResult<T> = {
  data: T;
  provider: string;
  fallback: boolean;
};

// ── Generic fetch helper ──────────────────────────────────────────
async function apiFetch<T>(endpoint: string, body: unknown): Promise<T> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }));
    const msg = err?.error ?? `Request to ${endpoint} failed`;
    if (res.status === 429) throw new Error('RATE_LIMITED');
    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}

// ── JSON parsing helper (kept for backward compatibility) ──────────
export function parseJsonSafely<T>(raw: string, fallback: T): T {
  const cleaned = raw
    .replace(/```json\n?/gi, '')
    .replace(/```\n?/gi, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return fallback;
  }
}

// ── Journal Analysis ──────────────────────────────────────────────
export async function routeJournalAnalysis(
  journal: string,
  userProfile: UserProfile,
  recentEntries: JournalEntry[]
): Promise<RouterResult<JournalAnalysis>> {
  const result = await apiFetch<{
    analysis: JournalAnalysis;
    provider: string;
    fallback: boolean;
  }>('/api/analyze-journal', {
    journal,
    userProfile: {
      name: userProfile.name,
      exams: userProfile.exams,
      pssScore: userProfile.pssScore,
      stressFingerprint: userProfile.stressFingerprint ?? null,
      streakDays: userProfile.streakDays,
      level: userProfile.level,
    },
    recentEntries: recentEntries.slice(0, 5).map((e) => ({
      date: e.date,
      moodBefore: e.moodBefore,
      aiAnalysis: e.aiAnalysis
        ? {
            moodScore: e.aiAnalysis.moodScore,
            stressScore: e.aiAnalysis.stressScore,
            triggers: e.aiAnalysis.triggers,
          }
        : undefined,
    })),
  });

  return {
    data: result.analysis,
    provider: result.provider as 'gemini' | 'groq',
    fallback: result.fallback,
  };
}

// ── Stress Fingerprint ────────────────────────────────────────────
export async function routeStressFingerprint(
  pssScore: number,
  examNames: string[]
): Promise<RouterResult<StressFingerprint>> {
  const result = await apiFetch<{
    fingerprint: StressFingerprint;
    provider: string;
    fallback: boolean;
  }>('/api/stress-fingerprint', { pssScore, examNames });

  return {
    data: result.fingerprint,
    provider: result.provider,
    fallback: result.fallback,
  };
}

// ── Ikigai Synthesis ──────────────────────────────────────────────
export async function routeIkigaiSynthesis(
  answers: IkigaiAnswers,
  examNames: string[]
): Promise<RouterResult<string>> {
  const result = await apiFetch<{ synthesis: string; provider: string }>(
    '/api/ikigai-synthesis',
    { answers, examNames }
  );

  return {
    data: result.synthesis,
    provider: result.provider,
    fallback: false,
  };
}

// ── Chat Response ─────────────────────────────────────────────────
export async function routeChatResponse(
  message: string,
  userProfile: UserProfile,
  recentJournals: JournalEntry[],
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<RouterResult<string>> {
  const result = await apiFetch<{ response: string; provider: string }>(
    '/api/chat',
    {
      message,
      userProfile: {
        name: userProfile.name,
        exams: userProfile.exams,
        pssScore: userProfile.pssScore,
        streakDays: userProfile.streakDays,
        level: userProfile.level,
        stressFingerprint: userProfile.stressFingerprint ?? null,
      },
      recentJournals: recentJournals.slice(0, 5).map((j) => ({
        date: j.date,
        moodBefore: j.moodBefore,
        aiAnalysis: j.aiAnalysis
          ? {
              moodScore: j.aiAnalysis.moodScore,
              stressScore: j.aiAnalysis.stressScore,
              triggers: j.aiAnalysis.triggers,
            }
          : undefined,
      })),
      history: history.slice(-20),
    }
  );

  return {
    data: result.response,
    provider: result.provider,
    fallback: false,
  };
}

// ── Quest Generation ──────────────────────────────────────────────
export async function routeQuestGeneration(
  moodScore: number,
  stressScore: number,
  examName: string
): Promise<RouterResult<Array<{ type: string; title: string; description: string; xpReward: number }>>> {
  const result = await apiFetch<{
    quests: Array<{ type: string; title: string; description: string; xpReward: number }>;
    provider: string;
  }>('/api/quests', { moodScore, stressScore, examName });

  return {
    data: result.quests,
    provider: result.provider,
    fallback: result.provider === 'static',
  };
}

// ── Weekly Report ──────────────────────────────────────────────────
export async function routeWeeklyReport(
  entries: JournalEntry[],
  userProfile: UserProfile
): Promise<RouterResult<WeeklyInsight>> {
  const result = await apiFetch<{
    report: WeeklyInsight;
    provider: string;
    fallback: boolean;
  }>('/api/weekly-report', {
    entries: entries.map((e) => ({
      id: e.id,
      date: e.date,
      text: e.text,
      moodBefore: e.moodBefore,
      energyLevel: e.energyLevel,
      sleepHours: e.sleepHours,
      activities: [],
      aiAnalysis: e.aiAnalysis
        ? {
            moodScore: e.aiAnalysis.moodScore,
            stressScore: e.aiAnalysis.stressScore,
            triggers: e.aiAnalysis.triggers,
          }
        : undefined,
    })),
    userProfile: {
      name: userProfile.name,
      exams: userProfile.exams,
      pssScore: userProfile.pssScore,
      streakDays: userProfile.streakDays,
      level: userProfile.level,
      stressFingerprint: userProfile.stressFingerprint ?? null,
    },
  });

  return {
    data: result.report,
    provider: result.provider,
    fallback: result.fallback,
  };
}

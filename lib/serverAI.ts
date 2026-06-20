/**
 * Server-side AI callers — only imported in `app/api/` routes.
 * Keys are read from server-only env vars (no NEXT_PUBLIC_ prefix).
 */

import { z } from 'zod';
import { UserProfile, JournalEntry, IkigaiAnswers } from '@/types';

const GEMINI_BASE =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
const GROQ_BASE = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.1-8b-instant';

// ── Key helpers (server-side only) ───────────────────────────────
function geminiKey(): string {
  const k = process.env.GEMINI_API_KEY ?? '';
  if (!k) throw new Error('GEMINI_API_KEY is not configured on the server.');
  return k;
}

function groqKey(): string {
  const k = process.env.GROQ_API_KEY ?? '';
  if (!k) throw new Error('GROQ_API_KEY is not configured on the server.');
  return k;
}

// ── Generic callers ───────────────────────────────────────────────
export async function callGemini(prompt: string): Promise<string> {
  // Use Groq since Gemini is unsupported/showing 404
  return callGroq(
    "You are a helpful, precise mental wellness companion for Indian competitive exam students. Respond in the requested format.",
    prompt,
    2048
  );
}

export async function callGroq(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 1024,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...conversationHistory.slice(-10),
    { role: 'user' as const, content: userMessage },
  ];

  const res = await fetch(GROQ_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqKey()}` },
    body: JSON.stringify({ model: GROQ_MODEL, messages, max_tokens: maxTokens, temperature: 0.8 }),
    signal: AbortSignal.timeout(15_000),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    if (res.status === 429) throw new Error('RATE_LIMITED');
    throw new Error(`Groq ${res.status}: ${JSON.stringify(err)}`);
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? '';
}

// ── JSON parsing helper ───────────────────────────────────────────
export function extractJson(raw: string): unknown {
  const cleaned = raw
    .replace(/```json\n?/gi, '')
    .replace(/```\n?/gi, '')
    .trim();
  return JSON.parse(cleaned);
}

// ── Sanitization ──────────────────────────────────────────────────
export function sanitize(text: string, maxLen = 3000): string {
  return text.replace(/<[^>]*>/g, '').trim().slice(0, maxLen);
}

// ── Prompt builders ───────────────────────────────────────────────
export function buildJournalPrompt(
  journal: string,
  profile: UserProfile,
  recent: JournalEntry[]
): string {
  return `You are NeuroNest's clinical AI — a compassionate, science-backed mental wellness analyst for Indian competitive exam students.

STUDENT CONTEXT:
- Name: ${profile.name}
- Exams: ${profile.exams.map((e) => e.examName).join(', ')}
- PSS Baseline Score: ${profile.pssScore}/40
- Stress Fingerprint: ${profile.stressFingerprint ? `Primary trigger: ${profile.stressFingerprint.primaryTrigger}, Style: ${profile.stressFingerprint.stressStyle}` : 'Not yet generated'}
- Recent mood trend (last 5 days): ${recent.slice(0, 5).map((e) => e.aiAnalysis?.moodScore ?? 'N/A').join(', ')}

TODAY'S JOURNAL ENTRY:
"${sanitize(journal, 2000)}"

Analyze this journal entry and return ONLY valid JSON (no markdown, no code blocks):
{
  "moodScore": <1-10>,
  "stressScore": <0-100>,
  "triggers": ["<specific trigger>"],
  "cognitiveDistortions": [
    { "type": "<catastrophizing|all_or_nothing|mind_reading|personalization|overgeneralization>", "detected": "<exact phrase>", "reframe": "<compassionate reframe>" }
  ],
  "burnoutRisk": <0-100>,
  "crisisType": "<meaning_collapse|performance_anxiety|overwhelm|failure_spiral|low_energy|null>",
  "philosophyRecommended": "<ikigai|stoic|kaizen|antifragile|null>",
  "insight": "<2-sentence personalized insight referencing their specific exam>",
  "affirmation": "<1 powerful affirmation tailored to their situation>",
  "suggestedActivities": ["<activity with duration>"],
  "questsGenerated": [
    { "type": "<mind|body|focus>", "title": "<quest title>", "description": "<specific action>", "xpReward": <25-75> }
  ]
}

IMPORTANT: Be warm, non-clinical, culturally aware. Return EXACTLY 3 quests.`;
}

export function buildStressFingerprintPrompt(pssScore: number, examNames: string[]): string {
  const zone = pssScore <= 13 ? 'Low' : pssScore <= 26 ? 'Moderate' : 'High';
  return `Generate a personalized stress fingerprint for an Indian exam student.

PSS-10 Score: ${pssScore}/40 (${zone} stress zone)
Exams: ${examNames.join(', ')}

Return ONLY valid JSON:
{
  "primaryTrigger": "<most likely primary stress trigger>",
  "peakStressWindow": "<time of day or context>",
  "stressStyle": "<internalizer|externalizer|mixed>",
  "recoverySpeed": "<fast|medium|slow>",
  "burnoutRisk": <0-100>,
  "generatedAt": "${new Date().toISOString()}"
}`;
}

export function buildIkigaiPrompt(answers: IkigaiAnswers, examNames: string[]): string {
  return `You are a compassionate life coach helping an Indian student discover their purpose (Ikigai).

Their answers:
- What they LOVE: "${answers.love}"
- What they're GOOD AT: "${answers.goodAt}"
- How their career will HELP OTHERS: "${answers.worldNeeds}"
- Their dream OUTCOME in 5 years: "${answers.paidFor}"
- Exams: ${examNames.join(', ')}

Create a powerful, personal Ikigai synthesis in 2-3 sentences that connects their exam to a larger life purpose. Return ONLY the synthesis paragraph. No JSON.`;
}

export function buildNeuroBotSystemPrompt(profile: UserProfile, recent: JournalEntry[]): string {
  const recentMoods = recent
    .slice(0, 5)
    .map(
      (j) =>
        `- ${j.date}: Mood ${j.aiAnalysis?.moodScore ?? j.moodBefore}/10, Stress ${j.aiAnalysis?.stressScore ?? 50}/100${j.aiAnalysis?.triggers?.length ? '. Triggers: ' + j.aiAnalysis.triggers.join(', ') : ''}`
    )
    .join('\n');
  const zone = profile.pssScore <= 13 ? 'Low' : profile.pssScore <= 26 ? 'Moderate' : 'High';
  return `You are NeuroBot — the empathetic AI companion inside NeuroNest, built specifically for Indian students preparing for ${profile.exams.map((e) => e.examName).join(', ')}.

PERSONALITY: Warm elder sibling energy. Direct but compassionate. Never preachy. Keep responses SHORT — 2-4 sentences max per turn, then ask ONE follow-up question.

STUDENT'S RECENT EMOTIONAL STATE:
${recentMoods || 'No recent journal entries yet.'}

PSS BASELINE: ${profile.pssScore}/40 (${zone} stress zone)
Current streak: ${profile.streakDays} days | Level: ${profile.level}

CRISIS DETECTION RULES:
- If user expresses hopelessness → gently mention iCall (9152987821) and Vandrevala Foundation (1860-2662-345)
- If user mentions self-harm → immediately provide crisis resources

PHILOSOPHY TOOLKIT:
- "why bother" / meaning loss → suggest Ikigai exploration
- Performance anxiety → Stoic Anchor (focus on what you control)
- Overwhelm → Kaizen (1% better today)
- Failure spiral → Antifragile reframe

Format: Use line breaks. Never use bullet points. Keep it conversational.`;
}

export function buildWeeklyReportPrompt(entries: JournalEntry[], profile: UserProfile): string {
  const avgMood =
    entries.reduce((s, e) => s + (e.aiAnalysis?.moodScore ?? e.moodBefore), 0) / entries.length;
  const avgStress =
    entries.reduce((s, e) => s + (e.aiAnalysis?.stressScore ?? 50), 0) / entries.length;
  const allTriggers = entries.flatMap((e) => e.aiAnalysis?.triggers ?? []);

  return `You are NeuroNest's weekly insights AI for ${profile.name}, preparing for ${profile.exams.map((e) => e.examName).join(', ')}.

WEEK SUMMARY:
- Entries: ${entries.length} days
- Average mood: ${avgMood.toFixed(1)}/10
- Average stress: ${avgStress.toFixed(0)}/100
- Triggers: ${allTriggers.slice(0, 10).join(', ')}
- Streak: ${profile.streakDays} days

Return ONLY valid JSON:
{
  "avgStress": ${Math.round(avgStress)},
  "avgMood": ${Math.round(avgMood)},
  "topTriggers": [<top 3 triggers>],
  "bestActivity": "<most effective recommendation>",
  "streakHighlight": "<motivational streak comment>",
  "narrativeReport": "<150-200 word personalized weekly narrative>",
  "nextWeekFocus": "<1 specific, actionable focus for next week>",
  "philosophyUsed": []
}`;
}

export function buildQuestGenerationPrompt(
  moodScore: number,
  stressScore: number,
  examName: string
): string {
  return `Generate exactly 3 daily micro-quests for an Indian ${examName} student. Mood: ${moodScore}/10, Stress: ${stressScore}/100.

Return ONLY valid JSON array:
[
  { "type": "mind", "title": "<mind quest title>", "description": "<specific 5-min action>", "xpReward": 30 },
  { "type": "body", "title": "<body quest title>", "description": "<physical activity>", "xpReward": 40 },
  { "type": "focus", "title": "<study quest title>", "description": "<specific study micro-task>", "xpReward": 35 }
]`;
}

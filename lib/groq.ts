import { UserProfile, JournalEntry } from '@/types';

const GROQ_BASE = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.1-8b-instant';

function getKey(): string {
  return process.env.NEXT_PUBLIC_GROQ_API_KEY ?? '';
}

async function callGroq(
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 1024
): Promise<string> {
  const key = getKey();
  if (!key) throw new Error('Groq API key not configured');

  const response = await fetch(GROQ_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: maxTokens,
      temperature: 0.8,
      stream: false,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (response.status === 429) throw new Error('RATE_LIMITED');
    throw new Error(`Groq API error ${response.status}: ${JSON.stringify(error)}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content ?? '';
}

// ── System Prompts ────────────────────────────────────────────────
export function buildNeuroBotSystemPrompt(
  userProfile: UserProfile,
  recentJournals: JournalEntry[]
): string {
  const recentMoods = recentJournals
    .slice(0, 5)
    .map(j => `- ${j.date}: Mood ${j.aiAnalysis?.moodScore ?? j.moodBefore}/10, Stress ${j.aiAnalysis?.stressScore ?? 50}/100. ${j.aiAnalysis?.triggers?.join(', ') ?? ''}`)
    .join('\n');

  const zone = userProfile.pssScore <= 13 ? 'Low' : userProfile.pssScore <= 26 ? 'Moderate' : 'High';

  return `You are NeuroBot — the empathetic AI companion inside NeuroNest, built specifically for Indian students preparing for ${userProfile.exams.map(e => e.examName).join(', ')}.

PERSONALITY: Warm elder sibling energy. Direct but compassionate. Never preachy. Use simple language. Occasionally use relatable Indian student references (chai breaks, coaching classes, rank lists). Keep responses SHORT — 2-4 sentences max per turn, then ask ONE follow-up question.

STUDENT'S RECENT EMOTIONAL STATE:
${recentMoods || 'No recent journal entries yet.'}

PSS BASELINE: ${userProfile.pssScore}/40 (${zone} stress zone)
Current streak: ${userProfile.streakDays} days | Level: ${userProfile.level}

CRISIS DETECTION RULES:
- If user expresses hopelessness → gently mention iCall (9152987821) and Vandrevala Foundation (1860-2662-345)
- Never diagnose. Never prescribe. Always encourage professional help for serious distress.
- If user mentions self-harm → immediately provide crisis resources

PHILOSOPHY TOOLKIT (use based on context):
- "why bother" / meaning loss → suggest Ikigai exploration
- Performance anxiety / comparison → Stoic Anchor (focus on what you control)
- Overwhelm / too much syllabus → Kaizen (1% better today)
- Repeated failure / giving up → Antifragile reframe + Indian success story

Format: Use line breaks. Never use bullet points in responses. Keep it conversational.`;
}

export function buildQuestGenerationPrompt(
  moodScore: number,
  stressScore: number,
  examName: string
): string {
  return `Generate exactly 3 daily micro-quests for an Indian ${examName} student. Current mood: ${moodScore}/10, stress: ${stressScore}/100.

Return ONLY valid JSON array:
[
  { "type": "mind", "title": "<mind quest title>", "description": "<specific 5-min action>", "xpReward": 30 },
  { "type": "body", "title": "<body quest title>", "description": "<physical activity>", "xpReward": 40 },
  { "type": "focus", "title": "<study quest title>", "description": "<specific study micro-task>", "xpReward": 35 }
]

Make quests specific, achievable in 5-30 minutes, and relevant to exam prep.`;
}

export function buildActivitySuggestionPrompt(stressLevel: number): string {
  return `Suggest ONE specific physical activity for a stressed exam student with stress level ${stressLevel}/100.
Return a single sentence: "<Activity name> for <duration> — <why it helps right now>".
Example: "Take a 10-minute walk outside — movement breaks the cortisol cycle instantly."`;
}

// ── Exported API functions ────────────────────────────────────────
export async function chatWithNeuroBot(
  userMessage: string,
  userProfile: UserProfile,
  recentJournals: JournalEntry[],
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  const key = getKey();
  if (!key) throw new Error('Groq API key not configured');

  const systemPrompt = buildNeuroBotSystemPrompt(userProfile, recentJournals);
  const messages = [
    { role: 'system' as const, content: systemPrompt },
    ...conversationHistory.slice(-10).map(m => ({ role: m.role, content: m.content })),
    { role: 'user' as const, content: userMessage },
  ];

  const response = await fetch(GROQ_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      max_tokens: 512,
      temperature: 0.85,
      stream: false,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (response.status === 429) throw new Error('RATE_LIMITED');
    throw new Error(`Groq error: ${JSON.stringify(error)}`);
  }

  const data = await response.json();
  return data?.choices?.[0]?.message?.content ?? 'I\'m here for you. Tell me more.';
}

export async function generateDailyQuests(
  moodScore: number,
  stressScore: number,
  examName: string
): Promise<string> {
  return callGroq(
    'You are a wellness quest generator for Indian exam students. Return only valid JSON arrays.',
    buildQuestGenerationPrompt(moodScore, stressScore, examName),
    512
  );
}

export async function suggestActivity(stressLevel: number): Promise<string> {
  return callGroq(
    'You are a wellness advisor. Give a single, actionable suggestion.',
    buildActivitySuggestionPrompt(stressLevel),
    128
  );
}

export async function reframeDistortion(
  distortion: string,
  context: string
): Promise<string> {
  return callGroq(
    'You are a compassionate CBT-informed therapist for Indian students. Reframe cognitive distortions warmly and briefly.',
    `Reframe this thought compassionately in 1-2 sentences: "${distortion}". Context: ${context}`,
    200
  );
}

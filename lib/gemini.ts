import { UserProfile, JournalEntry, IkigaiAnswers } from '@/types';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

function getKey(): string {
  return process.env.NEXT_PUBLIC_GEMINI_API_KEY ?? '';
}

async function callGemini(prompt: string): Promise<string> {
  const key = getKey();
  if (!key) throw new Error('Gemini API key not configured');

  const response = await fetch(`${GEMINI_BASE}?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const status = response.status;
    if (status === 429) throw new Error('RATE_LIMITED');
    throw new Error(`Gemini API error ${status}: ${JSON.stringify(error)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini');
  return text;
}

// ── Prompts ───────────────────────────────────────────────────────
export function buildJournalAnalysisPrompt(
  journal: string,
  userProfile: UserProfile,
  recentEntries: JournalEntry[]
): string {
  const sanitized = journal.replace(/<[^>]*>/g, '').slice(0, 2000);
  return `You are NeuroNest's clinical AI — a compassionate, science-backed mental wellness analyst for Indian competitive exam students.

STUDENT CONTEXT:
- Name: ${userProfile.name}
- Exams: ${userProfile.exams.map(e => e.examName).join(', ')}
- PSS Baseline Score: ${userProfile.pssScore}/40
- Stress Fingerprint: ${userProfile.stressFingerprint ? `Primary trigger: ${userProfile.stressFingerprint.primaryTrigger}, Style: ${userProfile.stressFingerprint.stressStyle}` : 'Not yet generated'}
- Recent mood trend (last 5 days): ${recentEntries.slice(0, 5).map(e => e.aiAnalysis?.moodScore ?? 'N/A').join(', ')}

TODAY'S JOURNAL ENTRY:
"${sanitized}"

Analyze this journal entry and return ONLY valid JSON (no markdown, no code blocks, no explanation):
{
  "moodScore": <1-10>,
  "stressScore": <0-100>,
  "triggers": ["<specific trigger>"],
  "cognitiveDistortions": [
    { "type": "<catastrophizing|all_or_nothing|mind_reading|personalization|overgeneralization>", "detected": "<exact phrase from journal>", "reframe": "<compassionate reframe>" }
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

IMPORTANT: Be warm, non-clinical, culturally aware of Indian student pressures. Never dismiss emotions. Return EXACTLY 3 quests.`;
}

export function buildStressFingerprintPrompt(pssScore: number, examNames: string[]): string {
  return `You are NeuroNest's AI analyst. Generate a personalized stress fingerprint for an Indian exam student.

PSS-10 Score: ${pssScore}/40
Stress Zone: ${pssScore <= 13 ? 'Low' : pssScore <= 26 ? 'Moderate' : 'High'}
Exams: ${examNames.join(', ')}

Return ONLY valid JSON:
{
  "primaryTrigger": "<most likely primary stress trigger>",
  "peakStressWindow": "<time of day or context when stress peaks>",
  "stressStyle": "<internalizer|externalizer|mixed>",
  "recoverySpeed": "<fast|medium|slow>",
  "burnoutRisk": <0-100>,
  "generatedAt": "${new Date().toISOString()}"
}`;
}

export function buildIkigaiSynthesisPrompt(answers: IkigaiAnswers, examNames: string[]): string {
  return `You are a compassionate life coach helping an Indian student discover their purpose (Ikigai).

Their answers:
- What they LOVE about their preparation: "${answers.love}"
- What they're GOOD AT: "${answers.goodAt}"
- How their career will HELP OTHERS: "${answers.worldNeeds}"
- Their dream OUTCOME in 5 years: "${answers.paidFor}"
- Exams they're preparing for: ${examNames.join(', ')}

Create a powerful, personal Ikigai synthesis in 2-3 sentences that:
1. Connects their specific exam to a larger life purpose
2. Reminds them WHY this struggle matters
3. Is emotionally resonant and specific to their answers

Return ONLY the synthesis paragraph. No JSON, no headers.`;
}

export function buildWeeklyReportPrompt(
  entries: JournalEntry[],
  userProfile: UserProfile
): string {
  const avgMood = entries.reduce((s, e) => s + (e.aiAnalysis?.moodScore ?? e.moodBefore), 0) / entries.length;
  const avgStress = entries.reduce((s, e) => s + (e.aiAnalysis?.stressScore ?? 50), 0) / entries.length;
  const allTriggers = entries.flatMap(e => e.aiAnalysis?.triggers ?? []);

  return `You are NeuroNest's weekly insights AI for ${userProfile.name}, an Indian student preparing for ${userProfile.exams.map(e => e.examName).join(', ')}.

WEEK SUMMARY:
- Entries analyzed: ${entries.length} days
- Average mood: ${avgMood.toFixed(1)}/10
- Average stress: ${avgStress.toFixed(0)}/100
- Triggers mentioned: ${allTriggers.slice(0, 10).join(', ')}
- Current streak: ${userProfile.streakDays} days
- XP this week: ~${entries.length * 50}

Write a personalized weekly report. Return ONLY valid JSON:
{
  "avgStress": ${Math.round(avgStress)},
  "avgMood": ${Math.round(avgMood)},
  "topTriggers": [<top 3 from this list: ${JSON.stringify(allTriggers.slice(0, 10))}>],
  "bestActivity": "<most effective stress-reducing activity from entries or recommendation>",
  "streakHighlight": "<motivational streak comment>",
  "narrativeReport": "<150-200 word personalized weekly narrative, warm and specific>",
  "nextWeekFocus": "<1 specific, actionable focus for next week>",
  "philosophyUsed": []
}`;
}

// ── Exported API functions ────────────────────────────────────────
export async function analyzeJournal(
  journal: string,
  userProfile: UserProfile,
  recentEntries: JournalEntry[]
): Promise<string> {
  const prompt = buildJournalAnalysisPrompt(journal, userProfile, recentEntries);
  return callGemini(prompt);
}

export async function generateStressFingerprint(
  pssScore: number,
  examNames: string[]
): Promise<string> {
  return callGemini(buildStressFingerprintPrompt(pssScore, examNames));
}

export async function synthesizeIkigai(
  answers: IkigaiAnswers,
  examNames: string[]
): Promise<string> {
  return callGemini(buildIkigaiSynthesisPrompt(answers, examNames));
}

export async function generateWeeklyReport(
  entries: JournalEntry[],
  userProfile: UserProfile
): Promise<string> {
  return callGemini(buildWeeklyReportPrompt(entries, userProfile));
}

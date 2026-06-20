/**
 * aiRouter.test.ts
 *
 * Tests the client-side aiRouter which now proxies all AI calls through
 * Next.js API routes (no direct Gemini/Groq SDK imports on client).
 * We mock global fetch to simulate API route responses.
 */

import {
  routeStressFingerprint,
  routeIkigaiSynthesis,
  routeQuestGeneration,
  routeWeeklyReport,
  routeJournalAnalysis,
  routeChatResponse,
} from '../lib/aiRouter';
import { UserProfile, JournalEntry, StressFingerprint, WeeklyInsight } from '../types';

// ── Mock fetch globally ───────────────────────────────────────────
const mockFetch = jest.fn();
global.fetch = mockFetch;

function mockApiResponse(body: unknown, ok = true, status = 200) {
  mockFetch.mockResolvedValueOnce({
    ok,
    status,
    json: async () => body,
  });
}

// ── Test data ─────────────────────────────────────────────────────
const mockProfile: UserProfile = {
  id: 'test-uuid',
  name: 'Arjun',
  exams: [{ examId: 'neet', examName: 'NEET', examDate: '2027-05-01', category: 'medical' }],
  pssScore: 18,
  stressFingerprint: {
    primaryTrigger: 'Mock exams stress',
    peakStressWindow: '8-11 PM',
    stressStyle: 'mixed',
    recoverySpeed: 'medium',
    burnoutRisk: 45,
    generatedAt: new Date().toISOString(),
  },
  level: 2,
  xp: 250,
  badges: [],
  streakDays: 5,
  streakShields: 1,
  lastCheckIn: '2026-06-20',
  onboardingComplete: true,
};

const mockEntries: JournalEntry[] = [
  {
    id: 'entry-1',
    date: '2026-06-20',
    text: 'I struggled with organic chemistry today. Feeling overwhelmed.',
    moodBefore: 4,
    energyLevel: 5,
    sleepHours: 7,
    activities: [],
    aiAnalysis: { moodScore: 4, stressScore: 72, triggers: ['chemistry'], cognitiveDistortions: [], burnoutRisk: 55, crisisType: 'overwhelm', philosophyRecommended: 'kaizen', insight: 'test', affirmation: 'test', suggestedActivities: [], questsGenerated: [] },
  },
];

const mockFingerprint: StressFingerprint = {
  primaryTrigger: 'Mock exams stress',
  peakStressWindow: '8-11 PM',
  stressStyle: 'mixed',
  recoverySpeed: 'medium',
  burnoutRisk: 55,
  generatedAt: new Date().toISOString(),
};

// ── Tests ─────────────────────────────────────────────────────────
describe('aiRouter — client API proxy', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  // ── Stress Fingerprint ────────────────────────────────────────
  test('routeStressFingerprint returns typed StressFingerprint from API', async () => {
    mockApiResponse({ fingerprint: mockFingerprint, provider: 'gemini', fallback: false });
    const res = await routeStressFingerprint(18, ['NEET']);
    expect(res.provider).toBe('gemini');
    expect(res.fallback).toBe(false);
    expect(res.data.primaryTrigger).toBe('Mock exams stress');
    expect(res.data.burnoutRisk).toBe(55);
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/stress-fingerprint',
      expect.objectContaining({ method: 'POST' })
    );
  });

  // ── Ikigai Synthesis ──────────────────────────────────────────
  test('routeIkigaiSynthesis returns string synthesis from API', async () => {
    mockApiResponse({ synthesis: 'Your purpose is to heal the world through medicine.', provider: 'gemini' });
    const res = await routeIkigaiSynthesis(
      { love: 'Biology', goodAt: 'Anatomy', worldNeeds: 'Healing', paidFor: 'Doctor salary', synthesis: '' },
      ['NEET']
    );
    expect(res.provider).toBe('gemini');
    expect(res.data).toBe('Your purpose is to heal the world through medicine.');
  });

  // ── Quest Generation ──────────────────────────────────────────
  test('routeQuestGeneration returns array of quests from API', async () => {
    const quests = [
      { type: 'mind', title: 'Meditation', description: 'Breathe for 5 min', xpReward: 30 },
      { type: 'body', title: 'Stretch', description: 'Desk stretch', xpReward: 25 },
      { type: 'focus', title: 'Deep Dive', description: 'One concept', xpReward: 35 },
    ];
    mockApiResponse({ quests, provider: 'groq' });
    const res = await routeQuestGeneration(6, 45, 'NEET');
    expect(res.data).toHaveLength(3);
    expect(res.data[0].type).toBe('mind');
    expect(res.data[2].xpReward).toBe(35);
  });

  // ── Weekly Report ─────────────────────────────────────────────
  test('routeWeeklyReport returns typed WeeklyInsight from API', async () => {
    const mockReport: WeeklyInsight = {
      weekOf: '2026-06-20',
      avgStress: 55,
      avgMood: 6,
      topTriggers: ['Chemistry prep'],
      bestActivity: 'Breathing Studio',
      streakHighlight: 'Good streak!',
      narrativeReport: 'A challenging but consistent week of study and reflection.',
      nextWeekFocus: 'Focus on sleep hygiene.',
      philosophyUsed: ['stoic'],
    };
    mockApiResponse({ report: mockReport, provider: 'gemini', fallback: false });
    const res = await routeWeeklyReport(mockEntries, mockProfile);
    expect(res.data.avgStress).toBe(55);
    expect(res.data.topTriggers).toContain('Chemistry prep');
    expect(res.data.narrativeReport).toContain('challenging');
  });

  // ── Journal Analysis ──────────────────────────────────────────
  test('routeJournalAnalysis returns typed JournalAnalysis from API', async () => {
    const mockAnalysis = {
      moodScore: 4,
      stressScore: 70,
      triggers: ['chemistry', 'mock tests'],
      cognitiveDistortions: [],
      burnoutRisk: 55,
      crisisType: 'overwhelm',
      philosophyRecommended: 'kaizen',
      insight: 'Your chemistry struggle is temporary.',
      affirmation: 'You are stronger than this syllabus.',
      suggestedActivities: ['10-minute walk'],
      questsGenerated: [
        { type: 'mind', title: 'Breathe', description: '5 deep breaths', xpReward: 30 },
        { type: 'body', title: 'Walk', description: '10-min walk', xpReward: 40 },
        { type: 'focus', title: 'One topic', description: 'One concept', xpReward: 35 },
      ],
    };
    mockApiResponse({ analysis: mockAnalysis, provider: 'gemini', fallback: false });
    const res = await routeJournalAnalysis(
      'I struggled with organic chemistry today. Feeling overwhelmed by the syllabus.',
      mockProfile,
      []
    );
    expect(res.data.moodScore).toBe(4);
    expect(res.data.stressScore).toBe(70);
    expect(res.data.triggers).toContain('chemistry');
    expect(res.data.questsGenerated).toHaveLength(3);
  });

  // ── Chat Response ─────────────────────────────────────────────
  test('routeChatResponse returns string response from API', async () => {
    mockApiResponse({ response: "I hear you. Chemistry can feel like a mountain sometimes. What part specifically?", provider: 'groq' });
    const res = await routeChatResponse(
      "I'm struggling with chemistry",
      mockProfile,
      mockEntries,
      []
    );
    expect(res.data).toContain('Chemistry');
    expect(res.provider).toBe('groq');
  });

  // ── Error handling ────────────────────────────────────────────
  test('throws on non-OK API response', async () => {
    mockApiResponse({ error: 'Rate limit exceeded' }, false, 429);
    await expect(routeStressFingerprint(25, ['JEE'])).rejects.toThrow('RATE_LIMITED');
  });

  test('throws on 500 server error', async () => {
    mockApiResponse({ error: 'Internal server error' }, false, 500);
    await expect(routeQuestGeneration(5, 60, 'JEE')).rejects.toThrow();
  });
});

import {
  safeParseJournalEntry,
  safeParseUserProfile,
  safeParseJournalAnalysis
} from '../lib/validators';

describe('validators tests', () => {
  test('safeParseUserProfile validation', () => {
    // Invalid profile missing name
    const invalidProfile = {
      id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
      exams: [],
      pssScore: 20,
    };
    expect(safeParseUserProfile(invalidProfile).success).toBe(false);

    // Valid profile
    const validProfile = {
      id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
      name: 'Rohan Sharma',
      exams: [
        {
          examId: 'neet_ug',
          examName: 'NEET UG',
          examDate: new Date(Date.now() + 86_400_000 * 50).toISOString().split('T')[0], // 50 days in future
          category: 'medical',
        }
      ],
      pssScore: 22,
      stressFingerprint: {
        primaryTrigger: 'Mock exams',
        peakStressWindow: '8 PM',
        stressStyle: 'mixed',
        recoverySpeed: 'medium',
        burnoutRisk: 60,
        generatedAt: new Date().toISOString(),
      },
      level: 1,
      xp: 150,
      badges: ['self_aware'],
      streakDays: 2,
      streakShields: 1,
      lastCheckIn: new Date().toISOString().split('T')[0],
      onboardingComplete: true,
    };
    expect(safeParseUserProfile(validProfile).success).toBe(true);
  });

  test('safeParseJournalEntry validation', () => {
    const invalidEntry = {
      id: 'abc', // Not a uuid
      date: '2026/06/20', // Invalid format
      text: '', // Empty
    };
    expect(safeParseJournalEntry(invalidEntry).success).toBe(false);

    const validEntry = {
      id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
      date: '2026-06-20',
      text: 'I practiced biology questions today, feeling more confident but tired.',
      moodBefore: 7,
      energyLevel: 6,
      sleepHours: 7.5,
      activities: [],
    };
    expect(safeParseJournalEntry(validEntry).success).toBe(true);
  });
});

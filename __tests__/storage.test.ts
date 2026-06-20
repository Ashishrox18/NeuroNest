import {
  getUserProfile,
  saveUserProfile,
  updateUserProfile,
  getJournalEntries,
  saveJournalEntry,
  checkRateLimit,
  updateStreak,
  clearAllData
} from '../lib/storage';

describe('storage tests', () => {
  beforeEach(() => {
    clearAllData();
  });

  const mockProfile = {
    id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
    name: 'Test Student',
    exams: [
      {
        examId: 'neet_ug',
        examName: 'NEET UG',
        examDate: new Date(Date.now() + 86_400_000 * 50).toISOString().split('T')[0],
        category: 'medical' as const,
      }
    ],
    pssScore: 22,
    stressFingerprint: {
      primaryTrigger: 'Mocks',
      peakStressWindow: '8 PM',
      stressStyle: 'mixed' as const,
      recoverySpeed: 'medium' as const,
      burnoutRisk: 60,
      generatedAt: new Date().toISOString(),
    },
    level: 1,
    xp: 100,
    badges: [],
    streakDays: 5,
    streakShields: 1,
    lastCheckIn: new Date(Date.now() - 86_400_000).toISOString().split('T')[0], // Yesterday
    onboardingComplete: true,
  };

  test('getUserProfile & saveUserProfile', () => {
    expect(getUserProfile()).toBeNull();
    saveUserProfile(mockProfile);
    expect(getUserProfile()?.name).toBe('Test Student');
  });

  test('updateUserProfile updates fields', () => {
    saveUserProfile(mockProfile);
    updateUserProfile({ name: 'New Name', xp: 250 });
    const profile = getUserProfile();
    expect(profile?.name).toBe('New Name');
    expect(profile?.xp).toBe(250);
  });

  test('saveJournalEntry inserts and updates entries', () => {
    const entry = {
      id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
      date: '2026-06-20',
      text: 'Practiced revision',
      moodBefore: 8,
      energyLevel: 7,
      sleepHours: 8,
      activities: [],
    };
    saveJournalEntry(entry);
    expect(getJournalEntries().length).toBe(1);

    // Update
    const updatedEntry = { ...entry, text: 'Practiced revision and mocks' };
    saveJournalEntry(updatedEntry);
    expect(getJournalEntries().length).toBe(1);
    expect(getJournalEntries()[0].text).toBe('Practiced revision and mocks');
  });

  test('checkRateLimit rate limit functionality', () => {
    // Calling 15 times should be fine, 16th should fail if max limit is 15
    for (let i = 0; i < 15; i++) {
      expect(checkRateLimit('gemini', 15)).toBe(true);
    }
    expect(checkRateLimit('gemini', 15)).toBe(false);
  });

  test('updateStreak maintains/breaks streak correctly', () => {
    saveUserProfile(mockProfile);
    
    // Last check-in was yesterday, so updateStreak today should increment streak
    const res = updateStreak();
    expect(res.streakDays).toBe(6);
    expect(res.streakShields).toBe(1);
    expect(res.streakBroken).toBe(false);
  });
});

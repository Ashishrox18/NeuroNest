import {
  getLevelFromXP,
  getXPProgress,
  awardXP,
  checkAndAwardBadges,
  LEVELS
} from '../lib/gamification';
import { saveUserProfile, clearAllData } from '../lib/storage';

describe('gamification tests', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
  });

  test('getLevelFromXP thresholds', () => {
    expect(getLevelFromXP(0).level).toBe(1);
    expect(getLevelFromXP(499).level).toBe(1);
    expect(getLevelFromXP(500).level).toBe(2);
    expect(getLevelFromXP(1200).level).toBe(3);
    expect(getLevelFromXP(10000).level).toBe(6);
  });

  test('getXPProgress calculations', () => {
    // Level 1 min is 0, level 2 min is 500
    const progress = getXPProgress(200);
    expect(progress.current).toBe(200);
    expect(progress.next).toBe(500);
    expect(progress.percentage).toBe(40);
  });

  test('awardXP increments correctly', () => {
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
      xp: 480, // Needs 20 to level up
      badges: [],
      streakDays: 1,
      streakShields: 1,
      lastCheckIn: new Date().toISOString().split('T')[0],
      onboardingComplete: true,
    };
    saveUserProfile(mockProfile);

    // awarding daily_journal gives 50 XP
    const result = awardXP('daily_journal');
    expect(result.newXP).toBe(530);
    expect(result.leveledUp).toBe(true);
    expect(result.newLevel).toBe(2);
  });
});

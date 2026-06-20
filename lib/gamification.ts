import { BadgeData, LevelData, XPRewards } from '@/types';
import { getUserProfile, updateUserProfile } from './storage';

export const LEVELS: LevelData[] = [
  { level: 1, title: 'Rookie Researcher', minXP: 0, unlocks: ['Basic mood tracking', 'Daily journal', 'NeuroBot chat'] },
  { level: 2, title: 'Mind Navigator', minXP: 500, unlocks: ['Ikigai Explorer', 'Weekly AI insights', 'Breathing Studio'] },
  { level: 3, title: 'Focus Warrior', minXP: 1200, unlocks: ['Stoic Anchor', 'Activity Impact Map', 'Stress Fingerprint'] },
  { level: 4, title: 'Resilience Scholar', minXP: 2500, unlocks: ['Kaizen 1% Tracker', 'Pattern Deep Dive', 'Streak Shields'] },
  { level: 5, title: 'Exam Sage', minXP: 4500, unlocks: ['Antifragile Reframe', 'Failure Journal', 'Advanced Insights'] },
  { level: 6, title: 'Zenith Master', minXP: 7000, unlocks: ['Custom Philosophy Blend', 'All features unlocked', 'Mentor Mode'] },
];

export const XP_REWARDS: XPRewards = {
  daily_journal: 50,
  mood_checkin: 20,
  activity_logged: 40,
  activity_after_mood: 15,
  quest_completed: 30,
  breathing_session: 25,
  pss_assessment: 100,
  streak_7_day: 200,
  streak_14_day: 400,
  streak_30_day: 1000,
  ikigai_completed: 150,
  weekly_insight_viewed: 30,
  crisis_survived: 100,
};

export const BADGES: BadgeData[] = [
  { id: 'iron_mind', name: 'Iron Mind', emoji: '🧠', condition: '7 consecutive meditation/breathing sessions' },
  { id: 'streak_keeper', name: 'Streak Keeper', emoji: '🔥', condition: '14-day journal streak' },
  { id: 'motion_master', name: 'Motion Master', emoji: '🏃', condition: '10 physical activities logged' },
  { id: 'pattern_hunter', name: 'Pattern Hunter', emoji: '📊', condition: 'First stress fingerprint generated' },
  { id: 'comeback_kid', name: 'Comeback Kid', emoji: '💪', condition: 'Stress score drops 20+ points in a week' },
  { id: 'sleep_guardian', name: 'Sleep Guardian', emoji: '🌙', condition: '7 nights of 7+ hours logged' },
  { id: 'self_aware', name: 'Self-Aware Scholar', emoji: '🎯', condition: 'Completed PSS-10 assessment' },
  { id: 'ikigai_found', name: 'Purpose Found', emoji: '🌸', condition: 'Completed Ikigai Explorer' },
  { id: 'stoic_warrior', name: 'Stoic Warrior', emoji: '⚔️', condition: 'Used Stoic Anchor 5 times' },
  { id: 'kaizen_master', name: 'Kaizen Master', emoji: '📈', condition: '21-day consistency streak' },
  { id: 'antifragile', name: 'Antifragile', emoji: '🔱', condition: 'Logged 5 failures and reframed all' },
  { id: 'zenith', name: 'Zenith', emoji: '⭐', condition: 'Reached Level 6' },
];

export function getLevelFromXP(xp: number): LevelData {
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (xp >= level.minXP) current = level;
  }
  return current;
}

export function getNextLevel(currentLevel: number): LevelData | null {
  return LEVELS.find(l => l.level === currentLevel + 1) ?? null;
}

export function getXPProgress(xp: number): { current: number; next: number; percentage: number } {
  const current = getLevelFromXP(xp);
  const next = getNextLevel(current.level);
  if (!next) return { current: xp - current.minXP, next: 0, percentage: 100 };
  const rangeXP = next.minXP - current.minXP;
  const earnedXP = xp - current.minXP;
  return {
    current: earnedXP,
    next: rangeXP,
    percentage: Math.min(100, Math.round((earnedXP / rangeXP) * 100)),
  };
}

export function awardXP(source: keyof XPRewards): { newXP: number; leveledUp: boolean; newLevel: number } {
  const profile = getUserProfile();
  if (!profile) return { newXP: 0, leveledUp: false, newLevel: 1 };

  const xpToAdd = XP_REWARDS[source];
  const oldLevel = getLevelFromXP(profile.xp).level;
  const newXP = profile.xp + xpToAdd;
  const newLevel = getLevelFromXP(newXP).level;
  const leveledUp = newLevel > oldLevel;

  updateUserProfile({ xp: newXP, level: newLevel });
  return { newXP, leveledUp, newLevel };
}

export function awardBadge(badgeId: string): boolean {
  const profile = getUserProfile();
  if (!profile) return false;
  if (profile.badges.includes(badgeId)) return false;
  updateUserProfile({ badges: [...profile.badges, badgeId] });
  return true;
}

export function checkAndAwardBadges(): string[] {
  const profile = getUserProfile();
  if (!profile) return [];

  const awarded: string[] = [];

  // PSS badge
  if (profile.pssScore >= 0 && !profile.badges.includes('self_aware')) {
    if (awardBadge('self_aware')) awarded.push('self_aware');
  }

  // Ikigai badge
  if (profile.ikigaiAnswers?.synthesis && !profile.badges.includes('ikigai_found')) {
    if (awardBadge('ikigai_found')) awarded.push('ikigai_found');
  }

  // Streak badges
  if (profile.streakDays >= 14 && !profile.badges.includes('streak_keeper')) {
    if (awardBadge('streak_keeper')) awarded.push('streak_keeper');
  }
  if (profile.streakDays >= 21 && !profile.badges.includes('kaizen_master')) {
    if (awardBadge('kaizen_master')) awarded.push('kaizen_master');
  }

  // Pattern hunter
  if (profile.stressFingerprint?.primaryTrigger && !profile.badges.includes('pattern_hunter')) {
    if (awardBadge('pattern_hunter')) awarded.push('pattern_hunter');
  }

  // Zenith
  if (profile.level >= 6 && !profile.badges.includes('zenith')) {
    if (awardBadge('zenith')) awarded.push('zenith');
  }

  return awarded;
}

export function isFeatureUnlocked(featureName: string, level: number): boolean {
  const featureRequirements: Record<string, number> = {
    'ikigai': 2,
    'stoic': 3,
    'kaizen': 4,
    'antifragile': 5,
    'custom_philosophy': 6,
  };
  return level >= (featureRequirements[featureName] ?? 1);
}

export function getBadgeById(id: string): BadgeData | undefined {
  return BADGES.find(b => b.id === id);
}

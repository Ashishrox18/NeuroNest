'use client';

import { useCallback } from 'react';
import { useNeuroStore } from './useNeuroStore';
import { awardXP, awardBadge, getLevelFromXP, getXPProgress, BADGES } from '@/lib/gamification';
import { getUserProfile } from '@/lib/storage';

export function useGamification() {
  const { userProfile, updateProfile, setLastXPGain, setNewBadges, setLeveledUp } = useNeuroStore();

  const earnXP = useCallback(
    (source: Parameters<typeof awardXP>[0]) => {
      const { newXP, leveledUp, newLevel } = awardXP(source);
      // Reload from storage to get updated values
      const updated = getUserProfile();
      if (updated) updateProfile(updated);
      if (leveledUp) setLeveledUp(true);
      setLastXPGain(newXP);
    },
    [updateProfile, setLastXPGain, setLeveledUp]
  );

  const earnBadge = useCallback(
    (badgeId: string) => {
      const awarded = awardBadge(badgeId);
      if (awarded) {
        const updated = getUserProfile();
        if (updated) updateProfile(updated);
        setNewBadges([badgeId]);
      }
      return awarded;
    },
    [updateProfile, setNewBadges]
  );

  const level = userProfile ? getLevelFromXP(userProfile.xp) : null;
  const xpProgress = userProfile ? getXPProgress(userProfile.xp) : null;
  const earnedBadges = (userProfile?.badges ?? []).map(id => BADGES.find(b => b.id === id)).filter(Boolean);

  return {
    level,
    xpProgress,
    earnedBadges,
    streakDays: userProfile?.streakDays ?? 0,
    streakShields: userProfile?.streakShields ?? 0,
    earnXP,
    earnBadge,
  };
}

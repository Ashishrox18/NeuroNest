'use client';

import { useState, useCallback } from 'react';
import { useNeuroStore } from './useNeuroStore';
import { JournalEntry, JournalAnalysis } from '@/types';
import { routeJournalAnalysis } from '@/lib/aiRouter';
import { awardXP, checkAndAwardBadges } from '@/lib/gamification';
import { updateStreak } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

export function useJournal() {
  const { userProfile, addJournalEntry, updateJournalEntry, setLoading, setError, setLastXPGain, setNewBadges, setLeveledUp, journalEntries } = useNeuroStore();
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const todayEntry = journalEntries.find(e => e.date === today) ?? null;

  const createEntry = useCallback(
    (data: { text: string; moodBefore: number; energyLevel: number; sleepHours: number }) => {
      const entry: JournalEntry = {
        id: uuidv4(),
        date: today,
        text: data.text,
        moodBefore: data.moodBefore,
        energyLevel: data.energyLevel,
        sleepHours: data.sleepHours,
        activities: [],
      };

      addJournalEntry(entry);

      // Award XP and update streak
      const { newXP, leveledUp } = awardXP('daily_journal');
      const { streakDays } = updateStreak();
      setLastXPGain(50);
      if (leveledUp) setLeveledUp(true);

      // Check streak XP
      if (streakDays === 7) awardXP('streak_7_day');
      if (streakDays === 14) awardXP('streak_14_day');
      if (streakDays === 30) awardXP('streak_30_day');

      return entry;
    },
    [addJournalEntry, today, setLastXPGain, setLeveledUp]
  );

  const analyzeEntry = useCallback(
    async (entry: JournalEntry) => {
      if (!userProfile) return;
      if (entry.text.trim().split(/\s+/).length < 20) {
        setAnalysisError('Please write at least 20 words for AI analysis.');
        return;
      }

      setAnalyzing(true);
      setAnalysisError(null);

      try {
        const recent = journalEntries.slice(0, 5);
        const { data: analysis } = await routeJournalAnalysis(entry.text, userProfile, recent);

        // Add UUIDs to quests
        const quests = (analysis.questsGenerated ?? []).map(q => ({
          ...q,
          id: uuidv4(),
          completed: false,
          date: today,
        }));

        const updatedEntry: JournalEntry = {
          ...entry,
          aiAnalysis: { ...analysis, questsGenerated: quests },
        };

        updateJournalEntry(updatedEntry);

        // Award badges
        const newBadges = checkAndAwardBadges();
        if (newBadges.length > 0) setNewBadges(newBadges);

        return updatedEntry;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Analysis failed';
        setAnalysisError(msg);
        throw err;
      } finally {
        setAnalyzing(false);
      }
    },
    [userProfile, journalEntries, updateJournalEntry, today, setNewBadges]
  );

  return {
    todayEntry,
    journalEntries,
    analyzing,
    analysisError,
    createEntry,
    analyzeEntry,
  };
}

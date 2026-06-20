'use client';

import { useMemo } from 'react';
import { useNeuroStore } from './useNeuroStore';
import { getExamPhase, getDaysUntilExam } from '@/lib/stressEngine';
import { ExamEntry } from '@/types';

export function useCalendar() {
  const { userProfile, journalEntries } = useNeuroStore();

  const exams = userProfile?.exams ?? [];

  const examPhases = useMemo(() => {
    return exams.map(exam => ({
      ...exam,
      phase: getExamPhase(exam.examDate),
      daysUntil: getDaysUntilExam(exam.examDate),
    }));
  }, [exams]);

  const nearestExam = useMemo(() => {
    if (!exams.length) return null;
    return [...exams].sort(
      (a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime()
    )[0];
  }, [exams]);

  const calendarData = useMemo(() => {
    const map: Record<string, { hasMood: boolean; hasActivity: boolean; hasJournal: boolean; moodScore: number }> = {};
    journalEntries.forEach(entry => {
      map[entry.date] = {
        hasMood: true,
        hasActivity: entry.activities.length > 0,
        hasJournal: entry.text.length > 0,
        moodScore: entry.aiAnalysis?.moodScore ?? entry.moodBefore,
      };
    });
    return map;
  }, [journalEntries]);

  function getMoodColor(moodScore: number): string {
    if (moodScore >= 8) return '#10B981';
    if (moodScore >= 6) return '#84CC16';
    if (moodScore >= 4) return '#F59E0B';
    if (moodScore >= 2) return '#F97316';
    return '#EF4444';
  }

  const monthlyConsistency = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const journaledDays = journalEntries.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return Math.round((journaledDays / daysInMonth) * 100);
  }, [journalEntries]);

  return {
    exams,
    examPhases,
    nearestExam,
    calendarData,
    getMoodColor,
    monthlyConsistency,
  };
}

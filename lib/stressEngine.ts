import { StressFingerprint, StressZone } from '@/types';

// Real PSS-10 questions (Perceived Stress Scale)
export const PSS_QUESTIONS = [
  {
    id: 1,
    text: 'In the last month, how often have you been upset because of something that happened unexpectedly?',
    reversed: false,
  },
  {
    id: 2,
    text: 'In the last month, how often have you felt that you were unable to control the important things in your life?',
    reversed: false,
  },
  {
    id: 3,
    text: 'In the last month, how often have you felt nervous and stressed?',
    reversed: false,
  },
  {
    id: 4,
    text: 'In the last month, how often have you felt confident about your ability to handle your personal problems?',
    reversed: true,
  },
  {
    id: 5,
    text: 'In the last month, how often have you felt that things were going your way?',
    reversed: true,
  },
  {
    id: 6,
    text: 'In the last month, how often have you been able to control irritations in your life?',
    reversed: true,
  },
  {
    id: 7,
    text: 'In the last month, how often have you felt that you were on top of things?',
    reversed: true,
  },
  {
    id: 8,
    text: 'In the last month, how often have you been angered because of things that were outside of your control?',
    reversed: false,
  },
  {
    id: 9,
    text: 'In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?',
    reversed: false,
  },
  {
    id: 10,
    text: 'In the last month, how often have you been able to cope with all the things you had to do?',
    reversed: true,
  },
] as const;

export const PSS_ANSWER_OPTIONS = [
  { label: 'Never', value: 0 },
  { label: 'Almost Never', value: 1 },
  { label: 'Sometimes', value: 2 },
  { label: 'Fairly Often', value: 3 },
  { label: 'Very Often', value: 4 },
] as const;

export const STRESS_ZONES: StressZone[] = [
  {
    label: 'Low',
    color: '#10B981',
    range: [0, 13],
    description: 'You\'re managing well. This is the optimal zone for peak performance.',
  },
  {
    label: 'Moderate',
    color: '#F59E0B',
    range: [14, 26],
    description: 'Manageable but watch for burnout. This is the Yellow Zone.',
  },
  {
    label: 'High',
    color: '#EF4444',
    range: [27, 40],
    description: 'High stress detected. Prioritise recovery and support systems.',
  },
];

// PSS-10 scoring — reversed questions use (4 - value)
export function calculatePssScore(answers: Record<number, number>): number {
  let total = 0;
  for (const question of PSS_QUESTIONS) {
    const raw = answers[question.id] ?? 0;
    total += question.reversed ? (4 - raw) : raw;
  }
  return Math.min(40, Math.max(0, total));
}

export function getStressZone(score: number): StressZone {
  if (score <= 13) return STRESS_ZONES[0];
  if (score <= 26) return STRESS_ZONES[1];
  return STRESS_ZONES[2];
}

export function getPssPercentile(score: number, examType: string): string {
  const isExtreme = ['jee_advanced', 'neet_ug', 'upsc_cse_prelims', 'upsc_cse_mains', 'cat'].includes(examType);
  const typicalRange = isExtreme ? '21-30' : '18-26';
  const zone = getStressZone(score);
  return `${zone.label} stress zone. Most aspirants preparing for competitive exams score ${typicalRange}.`;
}

export function getYerkesDodsonPosition(score: number): {
  zone: 'under-aroused' | 'optimal' | 'over-aroused';
  performancePotential: number;
  label: string;
} {
  if (score <= 10) {
    return {
      zone: 'under-aroused',
      performancePotential: 55,
      label: 'Under-Aroused — You might need more motivation and urgency.',
    };
  } else if (score <= 22) {
    return {
      zone: 'optimal',
      performancePotential: 95,
      label: 'Optimal Zone — This is where peak performance happens!',
    };
  } else {
    const excess = score - 22;
    const perf = Math.max(30, 95 - excess * 3.5);
    return {
      zone: 'over-aroused',
      performancePotential: Math.round(perf),
      label: 'Over-Aroused — Stress is reducing your performance capacity.',
    };
  }
}

export function buildStressFingerprintPrompt(pssScore: number, examNames: string[]): string {
  const zone = getStressZone(pssScore);
  return `
You are NeuroNest's AI analyst. Based on this student's PSS-10 stress data, generate a personalized stress fingerprint.

PSS-10 Score: ${pssScore}/40
Stress Zone: ${zone.label}
Exams Being Prepared: ${examNames.join(', ')}

Generate a JSON stress fingerprint:
{
  "primaryTrigger": "<most likely primary stress trigger for this exam type>",
  "peakStressWindow": "<time of day or study context when stress peaks>",
  "stressStyle": "<internalizer|externalizer|mixed based on score pattern>",
  "recoverySpeed": "<fast|medium|slow based on PSS score>",
  "burnoutRisk": <0-100 based on PSS score>,
  "generatedAt": "${new Date().toISOString()}"
}

Return ONLY valid JSON. No markdown.`;
}

export function getDaysUntilExam(examDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exam = new Date(examDate);
  exam.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((exam.getTime() - today.getTime()) / 86_400_000));
}

export function getExamPhase(examDate: string): {
  phase: 'foundation' | 'intensity' | 'crunch' | 'game_week';
  label: string;
  color: string;
  daysUntilExam: number;
} {
  const days = getDaysUntilExam(examDate);
  if (days > 90) return { phase: 'foundation', label: 'Foundation Phase', color: '#10B981', daysUntilExam: days };
  if (days > 30) return { phase: 'intensity', label: 'Intensity Phase', color: '#F59E0B', daysUntilExam: days };
  if (days > 7) return { phase: 'crunch', label: 'Crunch Phase', color: '#F97316', daysUntilExam: days };
  return { phase: 'game_week', label: '🎯 Game Week', color: '#EF4444', daysUntilExam: days };
}

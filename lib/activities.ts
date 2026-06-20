import { ActivityData } from '@/types';

export const ACTIVITIES: ActivityData[] = [
  // 2-minute activities
  {
    id: 'box_breathing',
    name: 'Box Breathing',
    type: 'breathing',
    durationMinutes: 2,
    scienceStat: 'Activates parasympathetic nervous system in 90 seconds (US Navy SEALs protocol)',
    xpReward: 25,
    description: 'Breathe in 4, hold 4, out 4, hold 4. A square pattern that resets your nervous system instantly.',
    steps: ['Inhale for 4 counts', 'Hold for 4 counts', 'Exhale for 4 counts', 'Hold for 4 counts', 'Repeat 4-6 times'],
  },
  {
    id: 'hand_stretches',
    name: 'Hand & Wrist Stretches',
    type: 'stretching',
    durationMinutes: 2,
    scienceStat: 'Reduces repetitive strain injury risk by 40% in students (Journal of Occupational Health)',
    xpReward: 15,
    description: 'Quick stretches for hands cramped from writing and typing.',
    steps: ['Extend arms forward', 'Flex wrists up and down 10x', 'Circle wrists 10x each direction', 'Spread fingers wide, hold 5 sec, release'],
  },
  {
    id: 'physiological_sigh',
    name: 'Physiological Sigh',
    type: 'breathing',
    durationMinutes: 2,
    scienceStat: 'Proven fastest way to reduce physiological stress in real-time (Stanford Neuroscience, 2023)',
    xpReward: 20,
    description: 'Double inhale through nose + long exhale. Stanford\'s proven instant calm technique.',
    steps: ['Inhale deeply through nose', 'Take a second quick sniff on top', 'Long, slow exhale through mouth', 'Repeat 3-5 times'],
  },
  // 5-minute activities
  {
    id: 'desk_yoga',
    name: 'Desk Yoga',
    type: 'yoga',
    durationMinutes: 5,
    scienceStat: 'Reduces cortisol by 12% and improves focus for 45 minutes post-session (Harvard Study)',
    xpReward: 30,
    description: 'Simple yoga poses you can do without leaving your study chair.',
    steps: ['Seated cat-cow (10 reps)', 'Shoulder rolls forward and back (10 each)', 'Neck rolls side to side', 'Seated spinal twist both sides', 'Seated forward fold'],
  },
  {
    id: 'neck_rolls',
    name: 'Neck Rolls & Eye Rest',
    type: 'stretching',
    durationMinutes: 5,
    scienceStat: '20-20-20 rule reduces eye strain by 67% (American Optometric Association)',
    xpReward: 20,
    description: 'Neck stretches + eye exercises to counter study fatigue.',
    steps: ['Drop ear to shoulder 30 sec each side', 'Chin to chest, hold 30 sec', 'Look 20 feet away for 20 seconds', 'Trace a figure-8 with your eyes', 'Palm your eyes for 30 seconds'],
  },
  {
    id: 'breathing_478',
    name: '4-7-8 Breathing',
    type: 'breathing',
    durationMinutes: 5,
    scienceStat: 'Reduces anxiety markers by 44% and promotes sleep onset within 15 minutes (Dr. Andrew Weil)',
    xpReward: 25,
    description: 'The natural tranquilizer. Inhale 4, hold 7, exhale 8. Perfect before sleep or exams.',
    steps: ['Exhale completely', 'Inhale through nose for 4 counts', 'Hold breath for 7 counts', 'Exhale completely through mouth for 8 counts', 'Complete 4 full cycles'],
  },
  // 10-minute activities
  {
    id: 'walking_circuit',
    name: '10-Min Walking Circuit',
    type: 'walking',
    durationMinutes: 10,
    scienceStat: 'Walking 10 min reduces cortisol by 26% and boosts BDNF (Harvard Medical School)',
    xpReward: 40,
    description: 'A brisk 10-minute walk — the single most research-backed stress reducer for students.',
    steps: ['Put on comfortable shoes', 'Walk at a brisk pace', 'Focus on your breathing', 'Notice 5 things you can see', 'Return feeling refreshed'],
  },
  {
    id: 'sun_salutation',
    name: 'Sun Salutation (3 rounds)',
    type: 'yoga',
    durationMinutes: 10,
    scienceStat: 'Surya Namaskar reduces anxiety by 38% and improves working memory (AIIMS study)',
    xpReward: 45,
    description: 'The complete 12-pose sequence, done 3 times. A full body reset in 10 minutes.',
    steps: ['Mountain pose', 'Raised arms', 'Forward fold', 'Half lift', 'Plank → Chaturanga', 'Upward dog', 'Downward dog', 'Step forward', 'Forward fold', 'Raised arms', 'Mountain pose', 'Repeat 3x'],
  },
  // 20-minute activities
  {
    id: 'full_yoga_flow',
    name: 'Full Yoga Flow',
    type: 'yoga',
    durationMinutes: 20,
    scienceStat: '20-min yoga reduces exam anxiety by 52% and improves concentration (Bangalore University Research)',
    xpReward: 60,
    description: 'A complete yoga session including warm-up, flow, and cool-down.',
    steps: ['5 min warm-up breathing', '10 min standing poses', '5 min floor poses + savasana'],
  },
  {
    id: 'jogging',
    name: 'Light Jogging',
    type: 'running',
    durationMinutes: 20,
    scienceStat: '20-min aerobic exercise raises BDNF by 32%, enhancing memory consolidation (Johns Hopkins)',
    xpReward: 60,
    description: 'A gentle jog to clear your head. The brain\'s natural fertilizer — BDNF — spikes after aerobic exercise.',
    steps: ['5 min warm-up walk', '12 min steady jog', '3 min cool-down walk'],
  },
  {
    id: 'dance_break',
    name: 'Dance Break',
    type: 'dance',
    durationMinutes: 20,
    scienceStat: 'Dancing reduces depression symptoms by 19% and boosts dopamine more than any other exercise (BMC Psychology)',
    xpReward: 55,
    description: 'Put on your favorite playlist and just move. No rules, no judgment.',
    steps: ['Put on your favorite energetic playlist', 'Dance freely for 15 minutes', 'Slow down with one gentle song to cool down'],
  },
  {
    id: 'sports',
    name: 'Outdoor Sports (Cricket, Badminton, etc.)',
    type: 'sports',
    durationMinutes: 20,
    scienceStat: 'Team sports reduce stress hormones 30% more than solo exercise (Sports Medicine Journal)',
    xpReward: 65,
    description: 'Any outdoor sport with friends. Social connection + physical activity = ultimate stress buster.',
    steps: ['Call a friend or go to a park', 'Play your preferred sport', 'Focus on fun, not performance'],
  },
];

export function getActivitiesByDuration(maxMinutes: number): ActivityData[] {
  return ACTIVITIES.filter(a => a.durationMinutes <= maxMinutes);
}

export function getActivitiesByType(type: string): ActivityData[] {
  return ACTIVITIES.filter(a => a.type === type);
}

export function getActivityById(id: string): ActivityData | undefined {
  return ACTIVITIES.find(a => a.id === id);
}

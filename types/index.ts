export interface UserProfile {
  id: string;
  name: string;
  exams: ExamEntry[];
  pssScore: number;
  stressFingerprint: StressFingerprint;
  level: number;
  xp: number;
  badges: string[];
  streakDays: number;
  streakShields: number;
  lastCheckIn: string;
  onboardingComplete: boolean;
  ikigaiAnswers?: IkigaiAnswers;
}

export interface ExamEntry {
  examId: string;
  examName: string;
  examDate: string;
  category: ExamCategory;
  registrationDeadline?: string;
  admitCardDate?: string;
}

export type ExamCategory = 'engineering' | 'medical' | 'management' | 'civil_services' | 'central' | 'state';

export interface JournalEntry {
  id: string;
  date: string;
  text: string;
  moodBefore: number;
  energyLevel: number;
  sleepHours: number;
  aiAnalysis?: JournalAnalysis;
  activities: ActivityLog[];
  moodAfterActivity?: number;
}

export interface JournalAnalysis {
  moodScore: number;
  stressScore: number;
  triggers: string[];
  cognitiveDistortions: CognitiveDistortion[];
  burnoutRisk: number;
  crisisType: CrisisType | null;
  philosophyRecommended: PhilosophyFramework | null;
  insight: string;
  affirmation: string;
  suggestedActivities: string[];
  questsGenerated: Quest[];
}

export type CrisisType = 'meaning_collapse' | 'performance_anxiety' | 'overwhelm' | 'failure_spiral' | 'low_energy';
export type PhilosophyFramework = 'ikigai' | 'stoic' | 'kaizen' | 'antifragile';

export interface CognitiveDistortion {
  type: 'catastrophizing' | 'all_or_nothing' | 'mind_reading' | 'personalization' | 'overgeneralization';
  detected: string;
  reframe: string;
}

export interface StressFingerprint {
  primaryTrigger: string;
  peakStressWindow: string;
  stressStyle: 'internalizer' | 'externalizer' | 'mixed';
  recoverySpeed: 'fast' | 'medium' | 'slow';
  burnoutRisk: number;
  generatedAt: string;
}

export interface ActivityLog {
  id: string;
  date: string;
  type: ActivityType;
  name: string;
  durationMinutes: number;
  stressBefore: number;
  stressAfter?: number;
  notes?: string;
}

export type ActivityType = 'walking' | 'running' | 'yoga' | 'stretching' | 'breathing' | 'journaling' | 'sports' | 'dance' | 'other';

export interface Quest {
  id: string;
  type: 'mind' | 'body' | 'focus';
  title: string;
  description: string;
  xpReward: number;
  completed: boolean;
  date: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  frameworkUsed?: PhilosophyFramework;
}

export interface IkigaiAnswers {
  love: string;
  goodAt: string;
  worldNeeds: string;
  paidFor: string;
  synthesis: string;
}

export interface WeeklyInsight {
  weekOf: string;
  avgStress: number;
  avgMood: number;
  topTriggers: string[];
  bestActivity: string;
  streakHighlight: string;
  philosophyUsed: PhilosophyFramework[];
  narrativeReport: string;
  nextWeekFocus: string;
}

export interface ExamData {
  id: string;
  name: string;
  fullName: string;
  category: ExamCategory;
  conductedBy: string;
  typicalMonth: string;
  prepDurationMonths: number;
  syllabusTags: string[];
  stressProfile: 'extreme' | 'high' | 'moderate';
  website: string;
  helplineNote: string;
}

export interface ActivityData {
  id: string;
  name: string;
  type: ActivityType;
  durationMinutes: number;
  scienceStat: string;
  xpReward: number;
  description: string;
  steps: string[];
}

export interface IndianStory {
  id: string;
  name: string;
  exam: string;
  examCategory: ExamCategory;
  background: string;
  challenge: string;
  achievement: string;
  keyLesson: string;
  personalizedTo: string[];
}

export interface StressZone {
  label: 'Low' | 'Moderate' | 'High';
  color: string;
  range: [number, number];
  description: string;
}

export type AITask =
  | 'journal_analysis'
  | 'weekly_report'
  | 'stress_fingerprint'
  | 'ikigai_synthesis'
  | 'chat_response'
  | 'quest_generation'
  | 'activity_suggestion'
  | 'distortion_reframe';

export interface XPRewards {
  daily_journal: number;
  mood_checkin: number;
  activity_logged: number;
  activity_after_mood: number;
  quest_completed: number;
  breathing_session: number;
  pss_assessment: number;
  streak_7_day: number;
  streak_14_day: number;
  streak_30_day: number;
  ikigai_completed: number;
  weekly_insight_viewed: number;
  crisis_survived: number;
}

export interface BadgeData {
  id: string;
  name: string;
  emoji: string;
  condition: string;
}

export interface LevelData {
  level: number;
  title: string;
  minXP: number;
  unlocks: string[];
}

export interface ExamPhase {
  phase: 'foundation' | 'intensity' | 'crunch' | 'game_week';
  label: string;
  color: string;
  daysUntilExam: number;
}

import { z } from 'zod';

// ── Primitive Schemas ────────────────────────────────────────────
export const MoodScoreSchema = z.number().int().min(1).max(10);
export const EnergyScoreSchema = z.number().int().min(1).max(10);
export const SleepHoursSchema = z.number().min(0).max(24);
export const StressScoreSchema = z.number().min(0).max(100);
export const XpSchema = z.number().int().min(0);
export const PssScoreSchema = z.number().int().min(0).max(40);

// ── Enum Schemas ─────────────────────────────────────────────────
export const ExamCategorySchema = z.enum(['engineering', 'medical', 'management', 'civil_services', 'central', 'state']);
export const ActivityTypeSchema = z.enum(['walking', 'running', 'yoga', 'stretching', 'breathing', 'journaling', 'sports', 'dance', 'other']);
export const CrisisTypeSchema = z.enum(['meaning_collapse', 'performance_anxiety', 'overwhelm', 'failure_spiral', 'low_energy']).nullable();
export const PhilosophyFrameworkSchema = z.enum(['ikigai', 'stoic', 'kaizen', 'antifragile']).nullable();
export const StressStyleSchema = z.enum(['internalizer', 'externalizer', 'mixed']);
export const RecoverySpeedSchema = z.enum(['fast', 'medium', 'slow']);
export const QuestTypeSchema = z.enum(['mind', 'body', 'focus']);
export const ChatRoleSchema = z.enum(['user', 'assistant']);

// ── Complex Object Schemas ────────────────────────────────────────
export const CognitiveDistortionSchema = z.object({
  type: z.enum(['catastrophizing', 'all_or_nothing', 'mind_reading', 'personalization', 'overgeneralization']),
  detected: z.string().min(1),
  reframe: z.string().min(1),
});

export const QuestSchema = z.object({
  id: z.string().uuid(),
  type: QuestTypeSchema,
  title: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  xpReward: z.number().int().min(1).max(200),
  completed: z.boolean(),
  date: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
});

export const JournalAnalysisSchema = z.object({
  moodScore: MoodScoreSchema,
  stressScore: StressScoreSchema,
  triggers: z.array(z.string()),
  cognitiveDistortions: z.array(CognitiveDistortionSchema),
  burnoutRisk: StressScoreSchema,
  crisisType: CrisisTypeSchema,
  philosophyRecommended: PhilosophyFrameworkSchema,
  insight: z.string().min(1),
  affirmation: z.string().min(1),
  suggestedActivities: z.array(z.string()),
  questsGenerated: z.array(QuestSchema.omit({ id: true, completed: true, date: true })),
});

export const ActivityLogSchema = z.object({
  id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
  type: ActivityTypeSchema,
  name: z.string().min(1).max(100),
  durationMinutes: z.number().int().min(1).max(300),
  stressBefore: z.number().int().min(1).max(10),
  stressAfter: z.number().int().min(1).max(10).optional(),
  notes: z.string().max(500).optional(),
});

export const JournalEntrySchema = z.object({
  id: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}/),
  text: z.string().min(1, 'Journal text cannot be empty'),
  moodBefore: MoodScoreSchema,
  energyLevel: EnergyScoreSchema,
  sleepHours: SleepHoursSchema,
  aiAnalysis: JournalAnalysisSchema.optional(),
  activities: z.array(ActivityLogSchema),
  moodAfterActivity: MoodScoreSchema.optional(),
});

export const ExamEntrySchema = z.object({
  examId: z.string().min(1),
  examName: z.string().min(1),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'Invalid date format').refine(
    (date) => new Date(date) > new Date(),
    'Exam date must be in the future'
  ),
  category: ExamCategorySchema,
  registrationDeadline: z.string().optional(),
  admitCardDate: z.string().optional(),
});

export const StressFingerprintSchema = z.object({
  primaryTrigger: z.string().min(1),
  peakStressWindow: z.string().min(1),
  stressStyle: StressStyleSchema,
  recoverySpeed: RecoverySpeedSchema,
  burnoutRisk: StressScoreSchema,
  generatedAt: z.string(),
});

export const IkigaiAnswersSchema = z.object({
  love: z.string().min(1),
  goodAt: z.string().min(1),
  worldNeeds: z.string().min(1),
  paidFor: z.string().min(1),
  synthesis: z.string(),
});

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Name is required').max(100),
  exams: z.array(ExamEntrySchema).min(1, 'At least one exam is required'),
  pssScore: PssScoreSchema,
  stressFingerprint: StressFingerprintSchema,
  level: z.number().int().min(1).max(6),
  xp: XpSchema,
  badges: z.array(z.string()),
  streakDays: z.number().int().min(0),
  streakShields: z.number().int().min(0).max(3),
  lastCheckIn: z.string(),
  onboardingComplete: z.boolean(),
  ikigaiAnswers: IkigaiAnswersSchema.optional(),
});

export const ChatMessageSchema = z.object({
  id: z.string().uuid(),
  role: ChatRoleSchema,
  content: z.string().min(1),
  timestamp: z.string(),
  frameworkUsed: z.enum(['ikigai', 'stoic', 'kaizen', 'antifragile']).optional(),
});

export const WeeklyInsightSchema = z.object({
  weekOf: z.string(),
  avgStress: StressScoreSchema,
  avgMood: MoodScoreSchema,
  topTriggers: z.array(z.string()),
  bestActivity: z.string(),
  streakHighlight: z.string(),
  philosophyUsed: z.array(z.enum(['ikigai', 'stoic', 'kaizen', 'antifragile'])),
  narrativeReport: z.string().min(50),
  nextWeekFocus: z.string().min(10),
});

// ── Validation Helpers ────────────────────────────────────────────
export function safeParseJournalEntry(data: unknown) {
  return JournalEntrySchema.safeParse(data);
}

export function safeParseUserProfile(data: unknown) {
  return UserProfileSchema.safeParse(data);
}

export function safeParseJournalAnalysis(data: unknown) {
  return JournalAnalysisSchema.safeParse(data);
}

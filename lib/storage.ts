import { UserProfile, JournalEntry, ChatMessage, WeeklyInsight, ActivityLog, Quest } from '@/types';
import { safeParseUserProfile, safeParseJournalEntry } from './validators';

const KEYS = {
  USER_PROFILE: 'neuronest_user_profile',
  JOURNAL_ENTRIES: 'neuronest_journal_entries',
  CHAT_MESSAGES: 'neuronest_chat_messages',
  WEEKLY_INSIGHTS: 'neuronest_weekly_insights',
  API_RATE_LIMITS: 'neuronest_api_rate_limits',
  DAILY_QUESTS: 'neuronest_daily_quests',
  ONBOARDING_STEP: 'neuronest_onboarding_step',
} as const;

function safeGet<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`[NeuroNest Storage] Failed to save ${key}:`, e);
  }
}

// ── User Profile ──────────────────────────────────────────────────
export function getUserProfile(): UserProfile | null {
  return safeGet<UserProfile>(KEYS.USER_PROFILE);
}

export function saveUserProfile(profile: UserProfile): void {
  const result = safeParseUserProfile(profile);
  if (!result.success) {
    console.error('[NeuroNest] Invalid profile data:', result.error.issues);
    return;
  }
  safeSet(KEYS.USER_PROFILE, profile);
}

export function updateUserProfile(updates: Partial<UserProfile>): UserProfile | null {
  const existing = getUserProfile();
  if (!existing) return null;
  const updated = { ...existing, ...updates };
  saveUserProfile(updated);
  return updated;
}

// ── Journal Entries ───────────────────────────────────────────────
export function getJournalEntries(): JournalEntry[] {
  return safeGet<JournalEntry[]>(KEYS.JOURNAL_ENTRIES) ?? [];
}

export function getJournalEntryByDate(date: string): JournalEntry | null {
  const entries = getJournalEntries();
  return entries.find(e => e.date === date) ?? null;
}

export function saveJournalEntry(entry: JournalEntry): void {
  const result = safeParseJournalEntry(entry);
  if (!result.success) {
    console.warn('[NeuroNest] Journal validation warning:', result.error.issues);
  }
  const entries = getJournalEntries();
  const existing = entries.findIndex(e => e.id === entry.id);
  if (existing >= 0) {
    entries[existing] = entry;
  } else {
    entries.unshift(entry);
  }
  // Keep last 365 entries
  const trimmed = entries.slice(0, 365);
  safeSet(KEYS.JOURNAL_ENTRIES, trimmed);
}

export function getRecentJournalEntries(count: number = 7): JournalEntry[] {
  return getJournalEntries().slice(0, count);
}

// ── Chat Messages ─────────────────────────────────────────────────
export function getChatMessages(): ChatMessage[] {
  return safeGet<ChatMessage[]>(KEYS.CHAT_MESSAGES) ?? [];
}

export function saveChatMessage(message: ChatMessage): void {
  const messages = getChatMessages();
  messages.push(message);
  // Keep last 50 messages
  const trimmed = messages.slice(-50);
  safeSet(KEYS.CHAT_MESSAGES, trimmed);
}

export function clearChatMessages(): void {
  safeSet(KEYS.CHAT_MESSAGES, []);
}

// ── Weekly Insights ───────────────────────────────────────────────
export function getWeeklyInsights(): WeeklyInsight[] {
  return safeGet<WeeklyInsight[]>(KEYS.WEEKLY_INSIGHTS) ?? [];
}

export function saveWeeklyInsight(insight: WeeklyInsight): void {
  const insights = getWeeklyInsights();
  const existing = insights.findIndex(i => i.weekOf === insight.weekOf);
  if (existing >= 0) {
    insights[existing] = insight;
  } else {
    insights.unshift(insight);
  }
  safeSet(KEYS.WEEKLY_INSIGHTS, insights.slice(0, 52));
}

// ── Daily Quests ──────────────────────────────────────────────────
export function getDailyQuests(date: string): Quest[] {
  const stored = safeGet<{ date: string; quests: Quest[] }>(KEYS.DAILY_QUESTS);
  if (stored?.date === date) return stored.quests;
  return [];
}

export function saveDailyQuests(date: string, quests: Quest[]): void {
  safeSet(KEYS.DAILY_QUESTS, { date, quests });
}

export function completeQuest(questId: string, date: string): Quest[] {
  const quests = getDailyQuests(date);
  const updated = quests.map(q => q.id === questId ? { ...q, completed: true } : q);
  saveDailyQuests(date, updated);
  return updated;
}

// ── Rate Limiting ─────────────────────────────────────────────────
interface RateLimitRecord {
  timestamps: number[];
  provider: string;
}

export function checkRateLimit(provider: 'gemini' | 'groq', maxPerMinute: number = 15): boolean {
  const key = `${KEYS.API_RATE_LIMITS}_${provider}`;
  const record = safeGet<RateLimitRecord>(key) ?? { timestamps: [], provider };
  const now = Date.now();
  const oneMinuteAgo = now - 60_000;
  const recent = record.timestamps.filter(t => t > oneMinuteAgo);
  if (recent.length >= maxPerMinute) return false;
  recent.push(now);
  safeSet(key, { timestamps: recent, provider });
  return true;
}

// ── Streak Management ─────────────────────────────────────────────
export function updateStreak(): { streakDays: number; streakShields: number; streakBroken: boolean } {
  const profile = getUserProfile();
  if (!profile) return { streakDays: 0, streakShields: 0, streakBroken: false };

  const today = new Date().toISOString().split('T')[0];
  const lastCheckIn = profile.lastCheckIn;

  if (lastCheckIn === today) {
    return { streakDays: profile.streakDays, streakShields: profile.streakShields, streakBroken: false };
  }

  const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0];
  let streakDays = profile.streakDays;
  let streakShields = profile.streakShields;
  let streakBroken = false;

  if (lastCheckIn === yesterday) {
    streakDays += 1;
  } else {
    // More than one day missed
    if (streakShields > 0) {
      streakShields -= 1;
    } else {
      streakDays = 1;
      streakBroken = true;
    }
  }

  updateUserProfile({ streakDays, streakShields, lastCheckIn: today });
  return { streakDays, streakShields, streakBroken };
}

// ── Onboarding State ──────────────────────────────────────────────
export function getOnboardingStep(): number {
  return safeGet<number>(KEYS.ONBOARDING_STEP) ?? 0;
}

export function setOnboardingStep(step: number): void {
  safeSet(KEYS.ONBOARDING_STEP, step);
}

export function clearAllData(): void {
  if (typeof window === 'undefined') return;
  Object.values(KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

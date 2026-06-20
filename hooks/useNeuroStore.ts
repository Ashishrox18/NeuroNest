'use client';

import { create } from 'zustand';
import { UserProfile, JournalEntry, ChatMessage, Quest } from '@/types';
import { getUserProfile, saveUserProfile, getJournalEntries, getChatMessages } from '@/lib/storage';

interface NeuroStore {
  // State
  userProfile: UserProfile | null;
  journalEntries: JournalEntry[];
  chatMessages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  lastXPGain: number;
  newBadges: string[];
  leveledUp: boolean;

  // Actions
  loadUserData: () => void;
  setUserProfile: (profile: UserProfile) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addJournalEntry: (entry: JournalEntry) => void;
  updateJournalEntry: (entry: JournalEntry) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setLastXPGain: (xp: number) => void;
  setNewBadges: (badges: string[]) => void;
  setLeveledUp: (leveled: boolean) => void;
  clearNotifications: () => void;
}

export const useNeuroStore = create<NeuroStore>((set, get) => ({
  userProfile: null,
  journalEntries: [],
  chatMessages: [],
  isLoading: false,
  error: null,
  lastXPGain: 0,
  newBadges: [],
  leveledUp: false,

  loadUserData: () => {
    const profile = getUserProfile();
    const entries = getJournalEntries();
    const messages = getChatMessages();
    set({ userProfile: profile, journalEntries: entries, chatMessages: messages });
  },

  setUserProfile: (profile) => {
    saveUserProfile(profile);
    set({ userProfile: profile });
  },

  updateProfile: (updates) => {
    const current = get().userProfile;
    if (!current) return;
    const updated = { ...current, ...updates };
    saveUserProfile(updated);
    set({ userProfile: updated });
  },

  addJournalEntry: (entry) => {
    const { saveJournalEntry } = require('@/lib/storage');
    saveJournalEntry(entry);
    const entries = getJournalEntries();
    set({ journalEntries: entries });
  },

  updateJournalEntry: (entry) => {
    const { saveJournalEntry } = require('@/lib/storage');
    saveJournalEntry(entry);
    const entries = getJournalEntries();
    set({ journalEntries: entries });
  },

  addChatMessage: (message) => {
    const { saveChatMessage } = require('@/lib/storage');
    saveChatMessage(message);
    set(state => ({ chatMessages: [...state.chatMessages, message] }));
  },

  clearChat: () => {
    const { clearChatMessages } = require('@/lib/storage');
    clearChatMessages();
    set({ chatMessages: [] });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setLastXPGain: (xp) => set({ lastXPGain: xp }),
  setNewBadges: (badges) => set({ newBadges: badges }),
  setLeveledUp: (leveled) => set({ leveledUp: leveled }),
  clearNotifications: () => set({ lastXPGain: 0, newBadges: [], leveledUp: false }),
}));

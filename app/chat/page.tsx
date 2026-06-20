'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, Trash2, Wifi } from 'lucide-react';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import Navigation from '@/components/ui/Navigation';
import NeuroBot from '@/components/features/NeuroBot';
import NeuralPulse from '@/components/ui/NeuralPulse';
import { Badge } from '@/components/ui/core';

export default function ChatPage() {
  const router = useRouter();
  const { userProfile, journalEntries, chatMessages, loadUserData, addChatMessage, clearChat } = useNeuroStore();

  useEffect(() => { loadUserData(); }, [loadUserData]);

  useEffect(() => {
    if (!userProfile) { router.replace('/'); return; }
    if (!userProfile.onboardingComplete) { router.replace('/'); return; }
  }, [userProfile, router]);

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <NeuralPulse size={100} />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg)' }}>
      <Navigation />

      <div className="max-w-3xl mx-auto px-4 pt-8 h-[calc(100vh-7rem)] flex flex-col gap-4">
        {/* Chat Header */}
        <div
          className="flex items-center justify-between px-5 py-4 rounded-2xl border border-[#2A2A40]"
          style={{ background: '#14141F' }}
        >
          <div className="flex items-center gap-3">
            {/* Bot Avatar */}
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shadow-lg shrink-0"
              style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
            >
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-[#F1F5F9] font-display">NeuroBot</h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" aria-hidden="true" />
                <span className="text-[10px] text-[#64748B] font-medium">AI Mental Wellness Companion · Online</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="info">
              <Wifi size={8} />
              Groq AI
            </Badge>
            {chatMessages.length > 1 && (
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear your chat history?')) {
                    clearChat();
                  }
                }}
                className="flex items-center gap-1.5 text-xs text-[#64748B] hover:text-[#EF4444] border border-[#2A2A40] hover:border-[#EF4444]/30 px-3 py-2 rounded-xl bg-[#0D0D18] transition-all duration-200"
                aria-label="Clear chat history"
              >
                <Trash2 size={12} />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Chat Container */}
        <div
          className="flex-1 rounded-2xl border border-[#2A2A40] p-5 overflow-hidden flex flex-col"
          style={{ background: '#0D0D18' }}
        >
          <NeuroBot
            userProfile={userProfile}
            recentJournals={journalEntries}
            initialMessages={chatMessages}
            onNewMessage={addChatMessage}
          />
        </div>
      </div>
    </div>
  );
}

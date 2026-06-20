'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Brain, Heart, Target, CheckCircle2 } from 'lucide-react';
import { Quest } from '@/types';
import { completeQuest } from '@/lib/storage';
import { Badge, Button } from '@/components/ui/core';

interface DailyQuestsProps {
  quests: Quest[];
  date: string;
  onComplete?: (questId: string) => void;
}

const QUEST_CONFIG = {
  mind: { icon: <Brain className="w-4 h-4 text-[#A78BFA]" />, color: '#7C3AED', variant: 'primary' as const, label: 'Mind' },
  body: { icon: <Heart className="w-4 h-4 text-[#34D399]" />, color: '#10B981', variant: 'success' as const, label: 'Body' },
  focus: { icon: <Target className="w-4 h-4 text-[#22D3EE]" />, color: '#06B6D4', variant: 'info' as const, label: 'Focus' },
};

export default function DailyQuests({ quests, date, onComplete }: DailyQuestsProps) {
  const [localQuests, setLocalQuests] = useState(quests);
  const [justCompleted, setJustCompleted] = useState<string | null>(null);

  const completedCount = localQuests.filter(q => q.completed).length;
  const totalXP = localQuests.filter(q => q.completed).reduce((s, q) => s + q.xpReward, 0);

  function handleComplete(questId: string) {
    const updated = completeQuest(questId, date);
    setLocalQuests(updated);
    setJustCompleted(questId);
    onComplete?.(questId);
    setTimeout(() => setJustCompleted(null), 2000);
  }

  if (!localQuests.length) {
    return (
      <div className="bg-[#1A1A28] rounded-2xl p-6 border border-[#2A2A40] text-center py-8">
        <p className="text-[#64748B] text-xs leading-relaxed">
          Write in your journal today to generate AI-tailored quests ✨
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-5 flex flex-col gap-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-0.5">
          <h3 className="text-sm font-bold text-[#F1F5F9] font-display">Daily Quests</h3>
          <p className="text-[10px] text-[#94A3B8]">Complete tasks to level up</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#94A3B8] font-bold">
            {completedCount}/{localQuests.length}
          </span>
          {totalXP > 0 && (
            <Badge variant="primary">+{totalXP} XP</Badge>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-2 bg-[#12121A] rounded-full overflow-hidden border border-[#2A2A40]/30">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]"
          animate={{ width: `${(completedCount / localQuests.length) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <div className="flex flex-col gap-3">
        {localQuests.map(quest => {
          const config = QUEST_CONFIG[quest.type];
          return (
            <motion.div
              key={quest.id}
              layout
              className={`rounded-xl p-4 border transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                quest.completed 
                  ? 'bg-[#12121A]/50 border-[#2A2A40] opacity-50' 
                  : 'bg-[#12121A] border-[#2A2A40] hover:border-[#7C3AED]/30'
              }`}
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#1A1A28] border border-[#2A2A40]/80 shrink-0 mt-0.5">
                  {config.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge variant={config.variant}>
                      {config.label}
                    </Badge>
                    <span className="text-[10px] font-bold text-[#64748B] font-mono">+{quest.xpReward} XP</span>
                  </div>
                  <p className={`text-xs font-semibold leading-normal ${quest.completed ? 'line-through text-[#64748B]' : 'text-[#F1F5F9]'}`}>
                    {quest.title}
                  </p>
                  <p className="text-[10px] text-[#94A3B8] mt-0.5 leading-normal">{quest.description}</p>
                </div>
              </div>

              <div className="shrink-0 self-end sm:self-center">
                {!quest.completed ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleComplete(quest.id)}
                    aria-label={`Mark "${quest.title}" as complete`}
                  >
                    Complete
                  </Button>
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-[#10B981] shrink-0" aria-label="Completed" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {justCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center bg-[#10B981]/10 border border-[#10B981]/20 rounded-xl p-2.5 text-xs text-[#10B981] font-semibold"
          >
            Quest complete! XP awarded 🎉
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

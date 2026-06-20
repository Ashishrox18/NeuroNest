'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JournalEntry, JournalAnalysis } from '@/types';
import MoodEmoji from '@/components/ui/MoodEmoji';
import StressRing from '@/components/ui/StressRing';
import BurnoutAlert from '@/components/features/BurnoutAlert';
import PhilosophyCard from '@/components/ui/PhilosophyCard';
import StoryCard from '@/components/ui/StoryCard';
import { getRandomStory } from '@/lib/stories';

interface JournalAnalyzerProps {
  entry: JournalEntry;
  analysis: JournalAnalysis;
  examIds: string[];
  onTalkToBot?: () => void;
}

const TRIGGER_ICONS: Record<string, string> = {
  academic: '📚', performance: '😰', social: '👥', family: '🏠',
  time: '⏰', health: '🏥', financial: '💰', future: '🔮',
};

function getTriggerIcon(trigger: string): string {
  const lower = trigger.toLowerCase();
  if (lower.includes('academic') || lower.includes('study') || lower.includes('syllabus')) return '📚';
  if (lower.includes('performance') || lower.includes('exam') || lower.includes('mock') || lower.includes('score')) return '😰';
  if (lower.includes('social') || lower.includes('friend') || lower.includes('peer')) return '👥';
  if (lower.includes('family') || lower.includes('parent') || lower.includes('home')) return '🏠';
  if (lower.includes('time') || lower.includes('deadline')) return '⏰';
  if (lower.includes('sleep') || lower.includes('health') || lower.includes('tired')) return '😴';
  return '⚡';
}

export default function JournalAnalyzer({ entry, analysis, examIds, onTalkToBot }: JournalAnalyzerProps) {
  const [showDistortions, setShowDistortions] = useState(false);
  const story = getRandomStory(examIds);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col gap-5"
    >
      {/* Burnout alert */}
      {analysis.burnoutRisk >= 70 && (
        <BurnoutAlert burnoutRisk={analysis.burnoutRisk} crisisType={analysis.crisisType} />
      )}

      {/* Mood & Stress scores */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#1A1A28] rounded-2xl p-4 border border-[#2A2A40] flex flex-col items-center gap-2">
          <p className="text-xs text-[#94A3B8]">AI Mood Score</p>
          <StressRing score={analysis.moodScore * 10} label="Mood" />
        </div>
        <div className="bg-[#1A1A28] rounded-2xl p-4 border border-[#2A2A40] flex flex-col items-center gap-2">
          <p className="text-xs text-[#94A3B8]">Stress Level</p>
          <StressRing score={analysis.stressScore} label="Stress" />
        </div>
      </div>

      {/* AI Insight */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[#12121A] rounded-2xl p-5 border border-[#7C3AED]/30 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#7C3AED] to-[#06B6D4] rounded-l-2xl" />
        <p className="text-xs text-[#7C3AED] font-semibold uppercase tracking-wide mb-2 pl-3">NeuroNest Insight</p>
        <p className="text-sm text-[#F1F5F9] leading-relaxed pl-3">{analysis.insight}</p>
      </motion.div>

      {/* Affirmation */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-[#12121A] rounded-2xl p-4 border border-[#10B981]/30 text-center"
      >
        <p className="text-xs text-[#10B981] font-medium mb-2">✨ Today's Affirmation</p>
        <p className="text-[#F1F5F9] italic font-medium">"{analysis.affirmation}"</p>
      </motion.div>

      {/* Triggers */}
      {analysis.triggers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40]"
        >
          <p className="text-sm font-semibold text-[#F1F5F9] mb-3">⚡ Stress Triggers Detected</p>
          <div className="flex flex-wrap gap-2">
            {analysis.triggers.map((trigger, i) => (
              <span
                key={i}
                className="flex items-center gap-1.5 text-xs bg-[#12121A] border border-[#2A2A40] px-3 py-1.5 rounded-full text-[#94A3B8]"
              >
                <span aria-hidden="true">{getTriggerIcon(trigger)}</span>
                {trigger}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Cognitive distortions */}
      {analysis.cognitiveDistortions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40]"
        >
          <button
            onClick={() => setShowDistortions(v => !v)}
            className="w-full flex items-center justify-between text-sm font-semibold text-[#F1F5F9]"
            aria-expanded={showDistortions}
            aria-controls="distortions-panel"
          >
            <span>🧠 Thought Patterns ({analysis.cognitiveDistortions.length} detected)</span>
            <span className="text-[#94A3B8]">{showDistortions ? '▲' : '▼'}</span>
          </button>

          <AnimatePresence>
            {showDistortions && (
              <motion.div
                id="distortions-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mt-3 flex flex-col gap-3"
              >
                {analysis.cognitiveDistortions.map((d, i) => (
                  <div key={i} className="bg-[#12121A] rounded-xl p-4 border border-[#2A2A40]">
                    <p className="text-xs text-[#EF4444] font-medium mb-1">
                      {d.type.replace(/_/g, ' ').toUpperCase()}
                    </p>
                    <p className="text-xs text-[#94A3B8] mb-2 italic">"{d.detected}"</p>
                    <p className="text-xs text-[#10B981]">💚 Reframe: {d.reframe}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Philosophy recommendation */}
      {analysis.philosophyRecommended && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-xs text-[#94A3B8] mb-2">🔮 Recommended Framework for Today</p>
          <PhilosophyCard framework={analysis.philosophyRecommended} active />
        </motion.div>
      )}

      {/* Comeback story when distress */}
      {analysis.burnoutRisk >= 60 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <StoryCard story={story} />
        </motion.div>
      )}

      {/* Suggested activities */}
      {analysis.suggestedActivities.length > 0 && (
        <div className="bg-[#1A1A28] rounded-2xl p-4 border border-[#2A2A40]">
          <p className="text-sm font-semibold text-[#F1F5F9] mb-2">🏃 Suggested Right Now</p>
          <ul className="flex flex-col gap-1">
            {analysis.suggestedActivities.map((act, i) => (
              <li key={i} className="text-sm text-[#94A3B8] flex items-center gap-2">
                <span className="text-[#7C3AED]">→</span> {act}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Talk to NeuroBot */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onTalkToBot}
        className="py-3 rounded-xl font-semibold text-white w-full"
        style={{ background: 'linear-gradient(90deg, #7C3AED, #06B6D4)' }}
        aria-label="Talk to NeuroBot about today's journal"
      >
        💬 Talk to NeuroBot About This →
      </motion.button>
    </motion.div>
  );
}

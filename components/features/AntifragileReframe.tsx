'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getRandomStory } from '@/lib/stories';
import StoryCard from '@/components/ui/StoryCard';

interface AntifragileReframeProps {
  examIds: string[];
  onReframe?: (failure: string, reframe: string) => void;
  loading?: boolean;
}

interface ReframeEntry {
  failure: string;
  whatFailed: string;
  lesson: string;
  upgrade: string;
}

const REFRAME_TEMPLATES = [
  { what: 'Scored poorly on mock test', lesson: 'Identified exactly which chapters need more work', upgrade: 'Targeted revision is now more efficient' },
  { what: 'Couldn\'t focus during study session', lesson: 'Need better environment or timing', upgrade: 'Optimize study space and peak energy hours' },
  { what: 'Forgot concepts during revision', lesson: 'Passive reading isn\'t working', upgrade: 'Switch to active recall and spaced repetition' },
  { what: 'Felt overwhelmed by syllabus', lesson: 'Need smaller, daily targets', upgrade: 'Apply Kaizen — one concept at a time' },
];

export default function AntifragileReframe({ examIds, onReframe, loading }: AntifragileReframeProps) {
  const [failure, setFailure] = useState('');
  const [reframe, setReframe] = useState<ReframeEntry | null>(null);
  const [isReframing, setIsReframing] = useState(false);
  const [failureLog, setFailureLog] = useState<Array<{ failure: string; reframe: ReframeEntry }>>([]);
  const story = getRandomStory(examIds);

  async function handleReframe() {
    if (!failure.trim()) return;
    setIsReframing(true);

    // Use a template if AI not available, or call AI
    await new Promise(r => setTimeout(r, 1500)); // simulate analysis

    const template = REFRAME_TEMPLATES[Math.floor(Math.random() * REFRAME_TEMPLATES.length)];
    const newReframe: ReframeEntry = {
      failure,
      whatFailed: `Specifically: ${failure.split(' ').slice(0, 6).join(' ')}...`,
      lesson: template.lesson,
      upgrade: template.upgrade,
    };

    setReframe(newReframe);
    setFailureLog(prev => [{ failure, reframe: newReframe }, ...prev].slice(0, 5));
    onReframe?.(failure, newReframe.lesson);
    setIsReframing(false);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Principle */}
      <div className="bg-[#12121A] rounded-2xl p-5 border border-[#F59E0B]/20 text-center">
        <p className="text-3xl font-bold text-[#F59E0B]">🔱</p>
        <p className="text-lg font-bold text-[#F1F5F9] mt-2">Antifragile</p>
        <p className="text-sm text-[#94A3B8] mt-1 italic">
          "Some things benefit from shocks; they thrive and grow when exposed to volatility, randomness, disorder." — Nassim Taleb
        </p>
        <p className="text-xs text-[#F59E0B] mt-2">Your failures are data. Data makes you stronger.</p>
      </div>

      {/* Failure input */}
      <div>
        <label htmlFor="failure-input" className="text-sm font-semibold text-[#F1F5F9] mb-2 block">
          📝 Log a Recent Failure or Setback
        </label>
        <textarea
          id="failure-input"
          value={failure}
          onChange={e => setFailure(e.target.value)}
          placeholder="Describe what went wrong. Be specific — vague failures can't be reframed..."
          rows={3}
          className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl p-4 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#F59E0B] resize-none"
        />
        <p className="text-xs text-[#64748B] mt-1">
          Examples: "Failed mock test", "Couldn't sleep before exam", "Blanked out on questions I knew"
        </p>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleReframe}
        disabled={!failure.trim() || isReframing}
        className="py-3 rounded-xl font-semibold text-white disabled:opacity-40"
        style={{ background: 'linear-gradient(90deg, #F59E0B, #EF4444)' }}
        aria-label="Reframe this failure into growth data"
      >
        {isReframing ? '🔄 Reframing...' : '🔱 Reframe This Failure'}
      </motion.button>

      {/* Reframe result */}
      <AnimatePresence>
        {reframe && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#12121A] rounded-2xl p-5 border border-[#F59E0B]/30 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔱</span>
              <p className="font-bold text-[#F59E0B]">Antifragile Reframe</p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="bg-[#EF4444]/10 rounded-xl p-3 border border-[#EF4444]/20">
                <p className="text-xs text-[#EF4444] font-semibold mb-1">❌ What Specifically Failed</p>
                <p className="text-sm text-[#F1F5F9]">{reframe.whatFailed}</p>
              </div>
              <div className="bg-[#F59E0B]/10 rounded-xl p-3 border border-[#F59E0B]/20">
                <p className="text-xs text-[#F59E0B] font-semibold mb-1">📊 What This Data Teaches</p>
                <p className="text-sm text-[#F1F5F9]">{reframe.lesson}</p>
              </div>
              <div className="bg-[#10B981]/10 rounded-xl p-3 border border-[#10B981]/20">
                <p className="text-xs text-[#10B981] font-semibold mb-1">⬆️ Your Upgrade</p>
                <p className="text-sm text-[#F1F5F9]">{reframe.upgrade}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#10B981]">
              <span>+100 XP</span>
              <span>•</span>
              <span>Antifragile badge progress</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comeback story */}
      <StoryCard story={story} examContext={examIds[0]} />

      {/* Failure log */}
      {failureLog.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-[#F1F5F9] mb-3">📚 Your Failure Journal ({failureLog.length} reframed)</p>
          <div className="flex flex-col gap-2">
            {failureLog.map((entry, i) => (
              <div key={i} className="bg-[#12121A] rounded-xl p-3 border border-[#2A2A40] text-xs text-[#94A3B8]">
                <p className="text-[#F1F5F9] font-medium mb-1">"{entry.failure.slice(0, 60)}..."</p>
                <p className="text-[#10B981]">→ {entry.reframe.upgrade}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { getLevelFromXP, getNextLevel, getXPProgress, LEVELS } from '@/lib/gamification';

interface XPBarProps {
  xp: number;
  level: number;
  showLevel?: boolean;
}

export default function XPBar({ xp, level, showLevel = true }: XPBarProps) {
  const currentLevel = getLevelFromXP(xp);
  const progress = getXPProgress(xp);
  const nextLevel = getNextLevel(level);

  return (
    <div className="flex flex-col gap-2 w-full">
      {showLevel && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#7C3AED] bg-[#7C3AED]/20 px-2 py-0.5 rounded-full">
              LVL {currentLevel.level}
            </span>
            <span className="text-sm font-semibold text-[#F1F5F9]">{currentLevel.title}</span>
          </div>
          <span className="text-xs text-[#94A3B8]">
            {progress.current.toLocaleString()} / {progress.next.toLocaleString()} XP
          </span>
        </div>
      )}

      {/* XP Bar */}
      <div
        className="h-2 bg-[#2A2A40] rounded-full overflow-hidden"
        role="progressbar"
        aria-label={`XP Progress: ${progress.percentage}% to level ${level + 1}`}
        aria-valuenow={progress.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className="h-full rounded-full"
          style={{
            background: 'linear-gradient(90deg, #7C3AED, #06B6D4)',
            boxShadow: '0 0 10px rgba(124, 58, 237, 0.5)',
          }}
          initial={{ width: 0 }}
          animate={{ width: `${progress.percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>

      {nextLevel && (
        <p className="text-xs text-[#94A3B8]">
          {(progress.next - progress.current).toLocaleString()} XP to unlock{' '}
          <span className="text-[#7C3AED]">{nextLevel.title}</span>
        </p>
      )}
    </div>
  );
}

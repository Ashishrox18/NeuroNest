'use client';

import { motion } from 'framer-motion';
import { BadgeData } from '@/types';

interface BadgeProps {
  badge: BadgeData;
  earned?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showCondition?: boolean;
}

export default function Badge({ badge, earned = true, size = 'md', showCondition = false }: BadgeProps) {
  const sizeClasses = {
    sm: 'w-10 h-10 text-xl',
    md: 'w-14 h-14 text-3xl',
    lg: 'w-20 h-20 text-5xl',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`flex flex-col items-center gap-1 ${!earned ? 'opacity-30 grayscale' : ''}`}
      title={`${badge.name}: ${badge.condition}`}
    >
      <div
        className={`${sizeClasses[size]} rounded-2xl flex items-center justify-center relative`}
        style={{
          background: earned
            ? 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(6,182,212,0.3))'
            : '#1A1A28',
          border: earned ? '2px solid rgba(124,58,237,0.6)' : '2px solid #2A2A40',
          boxShadow: earned ? '0 0 15px rgba(124,58,237,0.3)' : 'none',
        }}
        role="img"
        aria-label={`Badge: ${badge.name}${earned ? ' (earned)' : ' (locked)'}`}
      >
        <span aria-hidden="true">{badge.emoji}</span>
        {!earned && (
          <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-[#0A0A0F]/50">
            <span className="text-[#94A3B8] text-sm">🔒</span>
          </div>
        )}
      </div>
      <span className="text-xs font-medium text-center text-[#94A3B8] max-w-[80px] leading-tight">
        {badge.name}
      </span>
      {showCondition && (
        <span className="text-xs text-[#64748B] text-center max-w-[100px] leading-tight">
          {badge.condition}
        </span>
      )}
    </motion.div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { PhilosophyFramework } from '@/types';

interface PhilosophyCardProps {
  framework: PhilosophyFramework;
  onClick?: () => void;
  locked?: boolean;
  active?: boolean;
  compact?: boolean;
}

const PHILOSOPHY_DATA = {
  ikigai: {
    emoji: '🌸',
    name: 'Ikigai',
    subtitle: 'Your Reason for Being',
    description: 'When you feel lost or question why you\'re studying — reconnect with your purpose.',
    color: '#06B6D4',
    bg: 'rgba(6,182,212,0.1)',
    border: 'rgba(6,182,212,0.3)',
    crisisFor: 'Meaning collapse, "why bother" feelings',
    unlockLevel: 2,
  },
  stoic: {
    emoji: '⚔️',
    name: 'Stoic Anchor',
    subtitle: 'Control the Controllable',
    description: 'When anxiety about ranks and results spirals — focus only on what you can control today.',
    color: '#7C3AED',
    bg: 'rgba(124,58,237,0.1)',
    border: 'rgba(124,58,237,0.3)',
    crisisFor: 'Performance anxiety, comparison spiral',
    unlockLevel: 3,
  },
  kaizen: {
    emoji: '📈',
    name: 'Kaizen Mode',
    subtitle: '1% Better Every Day',
    description: 'When the syllabus feels endless — focus on tiny, measurable daily improvement.',
    color: '#10B981',
    bg: 'rgba(16,185,129,0.1)',
    border: 'rgba(16,185,129,0.3)',
    crisisFor: 'Overwhelm, "too much to cover"',
    unlockLevel: 4,
  },
  antifragile: {
    emoji: '🔱',
    name: 'Antifragile',
    subtitle: 'Grow Through What You Go Through',
    description: 'When failure feels final — reframe every setback as data that makes you stronger.',
    color: '#F59E0B',
    bg: 'rgba(245,158,11,0.1)',
    border: 'rgba(245,158,11,0.3)',
    crisisFor: 'Repeated failure, giving up',
    unlockLevel: 5,
  },
} as const;

export default function PhilosophyCard({ framework, onClick, locked = false, active = false, compact = false }: PhilosophyCardProps) {
  const data = PHILOSOPHY_DATA[framework];

  return (
    <motion.button
      whileHover={locked ? {} : { scale: 1.02, y: -2 }}
      whileTap={locked ? {} : { scale: 0.98 }}
      onClick={locked ? undefined : onClick}
      className={`w-full text-left rounded-2xl p-4 transition-all relative overflow-hidden ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      style={{
        background: active ? data.bg : '#1A1A28',
        border: `1px solid ${active ? data.border : '#2A2A40'}`,
        boxShadow: active ? `0 0 20px ${data.color}33` : 'none',
      }}
      aria-disabled={locked}
      aria-label={`${data.name}: ${data.subtitle}${locked ? ' (locked)' : ''}`}
    >
      {locked && (
        <div className="absolute top-2 right-2 text-xs bg-[#2A2A40] px-2 py-0.5 rounded-full text-[#94A3B8]">
          Level {data.unlockLevel}
        </div>
      )}

      <div className="flex items-start gap-3">
        <span className="text-3xl" aria-hidden="true">{data.emoji}</span>
        <div className="flex-1">
          <h3 className="font-bold text-[#F1F5F9]" style={{ color: active ? data.color : '#F1F5F9' }}>
            {data.name}
          </h3>
          <p className="text-sm text-[#94A3B8] font-medium">{data.subtitle}</p>
          {!compact && (
            <>
              <p className="text-sm text-[#94A3B8] mt-2">{data.description}</p>
              <p className="text-xs mt-2" style={{ color: data.color }}>
                Best for: {data.crisisFor}
              </p>
            </>
          )}
        </div>
      </div>
    </motion.button>
  );
}

export { PHILOSOPHY_DATA };

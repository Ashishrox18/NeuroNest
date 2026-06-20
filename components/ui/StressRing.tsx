'use client';

import { motion } from 'framer-motion';

interface StressRingProps {
  score: number; // 0-100
  size?: number;
  label?: string;
}

export default function StressRing({ score, size = 120, label = 'Stress' }: StressRingProps) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const color =
    score <= 33 ? '#10B981' :
    score <= 66 ? '#F59E0B' :
    '#EF4444';

  const zoneLabel =
    score <= 33 ? 'Low' :
    score <= 66 ? 'Moderate' :
    'High';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label={`${label}: ${score}/100, ${zoneLabel} zone`}>
          {/* Background ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#2A2A40"
            strokeWidth={8}
          />
          {/* Score ring */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{
              transformOrigin: 'center',
              transform: 'rotate(-90deg)',
              filter: `drop-shadow(0 0 6px ${color})`,
            }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold" style={{ color }}>
            {score}
          </span>
          <span className="text-xs text-[#94A3B8]">{zoneLabel}</span>
        </div>
      </div>
      <span className="text-sm font-medium text-[#94A3B8]">{label}</span>
    </div>
  );
}

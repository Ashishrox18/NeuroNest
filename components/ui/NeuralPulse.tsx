'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface NeuralPulseProps {
  size?: number;
  className?: string;
}

export default function NeuralPulse({ size = 200, className = '' }: NeuralPulseProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const animDuration = prefersReducedMotion ? 0 : 3;
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      {/* Outer glow rings */}
      {[1, 2, 3].map((i) => (
        <motion.div
          key={i}
          aria-hidden="true"
          className="absolute rounded-full"
          style={{
            width: size * (0.4 + i * 0.18),
            height: size * (0.4 + i * 0.18),
            background: `radial-gradient(circle, rgba(124,58,237,${0.15 - i * 0.04}) 0%, transparent 70%)`,
            border: `1px solid rgba(124,58,237,${0.3 - i * 0.08})`,
          }}
          animate={prefersReducedMotion ? {} : {
            scale: [1, 1.08, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: animDuration + i * 0.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.4,
          }}
        />
      ))}

      {/* Neural SVG */}
      <svg
        width={size * 0.65}
        height={size * 0.65}
        viewBox="0 0 130 130"
        aria-label="Neural pulse animation — NeuroNest visual identity"
        role="img"
      >
        <defs>
          <radialGradient id="neuralGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#7C3AED" stopOpacity="0" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Central brain-like shape */}
        <motion.circle
          cx="65" cy="65" r="22"
          fill="url(#neuralGrad)"
          filter="url(#glow)"
          animate={prefersReducedMotion ? {} : { r: [22, 25, 22], opacity: [0.9, 1, 0.9] }}
          transition={{ duration: animDuration, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Neural connections */}
        {[
          { x1: 65, y1: 43, x2: 65, y2: 15 },
          { x1: 83, y1: 52, x2: 108, y2: 30 },
          { x1: 87, y1: 65, x2: 115, y2: 65 },
          { x1: 83, y1: 78, x2: 108, y2: 100 },
          { x1: 65, y1: 87, x2: 65, y2: 115 },
          { x1: 47, y1: 78, x2: 22, y2: 100 },
          { x1: 43, y1: 65, x2: 15, y2: 65 },
          { x1: 47, y1: 52, x2: 22, y2: 30 },
        ].map((line, i) => (
          <motion.line
            key={i}
            x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}
            stroke="#7C3AED"
            strokeWidth="1.5"
            strokeOpacity="0.7"
            filter="url(#glow)"
            animate={prefersReducedMotion ? {} : {
              strokeOpacity: [0.3, 0.9, 0.3],
              strokeWidth: [1, 2, 1],
            }}
            transition={{
              duration: animDuration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.25,
            }}
          />
        ))}

        {/* Synapse nodes */}
        {[
          { cx: 65, cy: 15 }, { cx: 108, cy: 30 }, { cx: 115, cy: 65 },
          { cx: 108, cy: 100 }, { cx: 65, cy: 115 }, { cx: 22, cy: 100 },
          { cx: 15, cy: 65 }, { cx: 22, cy: 30 },
        ].map((node, i) => (
          <motion.circle
            key={i}
            cx={node.cx} cy={node.cy} r={3.5}
            fill="#06B6D4"
            filter="url(#glow)"
            animate={prefersReducedMotion ? {} : {
              r: [3, 5, 3],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: animDuration,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.25,
            }}
          />
        ))}

        {/* Heartbeat pulse line */}
        <motion.path
          d="M 20 65 L 40 65 L 48 45 L 56 85 L 64 55 L 72 75 L 80 65 L 110 65"
          fill="none"
          stroke="url(#neuralGrad)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#glow)"
          animate={prefersReducedMotion ? {} : {
            pathLength: [0, 1, 0],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: animDuration * 1.2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </svg>
    </div>
  );
}

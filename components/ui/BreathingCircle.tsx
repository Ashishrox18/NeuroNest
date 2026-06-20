'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';

type BreathingTechnique = 'box' | '478' | 'physiological';

interface Phase {
  label: string;
  duration: number;
  instruction: string;
}

const TECHNIQUES: Record<BreathingTechnique, { name: string; description: string; phases: Phase[]; science: string }> = {
  box: {
    name: 'Box Breathing',
    description: '4-4-4-4 pattern. Used by Navy SEALs for instant calm.',
    science: 'Activates parasympathetic nervous system in 90 seconds',
    phases: [
      { label: 'Inhale', duration: 4, instruction: 'Breathe in slowly through your nose' },
      { label: 'Hold', duration: 4, instruction: 'Hold your breath gently' },
      { label: 'Exhale', duration: 4, instruction: 'Breathe out slowly through your mouth' },
      { label: 'Hold', duration: 4, instruction: 'Hold and prepare for next inhale' },
    ],
  },
  '478': {
    name: '4-7-8 Breathing',
    description: 'Natural tranquilizer. Perfect before sleep or exams.',
    science: 'Reduces anxiety markers by 44%, promotes sleep onset',
    phases: [
      { label: 'Inhale', duration: 4, instruction: 'Breathe in through your nose' },
      { label: 'Hold', duration: 7, instruction: 'Hold your breath' },
      { label: 'Exhale', duration: 8, instruction: 'Exhale completely through your mouth' },
    ],
  },
  physiological: {
    name: 'Physiological Sigh',
    description: 'Stanford-backed. Fastest way to reduce acute stress.',
    science: 'Fastest real-time stress reduction proven by Stanford (2023)',
    phases: [
      { label: 'Inhale', duration: 2, instruction: 'First inhale through nose' },
      { label: '+ Sniff', duration: 1, instruction: 'Second quick sniff on top' },
      { label: 'Exhale', duration: 6, instruction: 'Long slow exhale through mouth' },
    ],
  },
};

interface BreathingCircleProps {
  technique?: BreathingTechnique;
  onComplete?: () => void;
}

export default function BreathingCircle({ technique = 'box', onComplete }: BreathingCircleProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [selectedTechnique, setSelectedTechnique] = useState<BreathingTechnique>(technique);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const TARGET_CYCLES = 4;

  const tech = TECHNIQUES[selectedTechnique];
  const phase = tech.phases[currentPhase];

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    setCountdown(phase.duration);
    intervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          setCurrentPhase(p => {
            const next = (p + 1) % tech.phases.length;
            if (next === 0) {
              setCycles(c => {
                const newCycles = c + 1;
                if (newCycles >= TARGET_CYCLES) {
                  setIsRunning(false);
                  onComplete?.();
                }
                return newCycles;
              });
            }
            return next;
          });
          return tech.phases[(currentPhase + 1) % tech.phases.length]?.duration ?? phase.duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning, currentPhase, selectedTechnique]);

  const isInhale = phase.label === 'Inhale' || phase.label === '+ Sniff';
  const isExhale = phase.label === 'Exhale';
  const scale = isInhale ? 1.35 : isExhale ? 0.75 : 1;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Technique Selector */}
      {!isRunning && (
        <div className="flex gap-2 flex-wrap justify-center">
          {(Object.keys(TECHNIQUES) as BreathingTechnique[]).map(t => (
            <button
              key={t}
              onClick={() => { setSelectedTechnique(t); setCurrentPhase(0); setCycles(0); }}
              className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                selectedTechnique === t
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#1A1A28] text-[#94A3B8] hover:bg-[#2A2A40]'
              }`}
              aria-pressed={selectedTechnique === t}
            >
              {TECHNIQUES[t].name}
            </button>
          ))}
        </div>
      )}

      {/* Technique Info */}
      {!isRunning && (
        <div className="text-center">
          <p className="text-sm text-[#94A3B8]">{tech.description}</p>
          <p className="text-xs text-[#7C3AED] mt-1">📊 {tech.science}</p>
        </div>
      )}

      {/* Breathing Circle */}
      <div
        className="relative flex items-center justify-center"
        style={{ width: 200, height: 200 }}
        aria-label="Breathing exercise animation"
        aria-live="polite"
      >
        {/* Outer glow */}
        <motion.div
          className="absolute rounded-full"
          style={{ width: 200, height: 200, background: 'rgba(124,58,237,0.1)' }}
          animate={isRunning ? { scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] } : { scale: 1 }}
          transition={{ duration: phase.duration, repeat: isRunning ? Infinity : 0 }}
        />

        {/* Main circle */}
        <motion.div
          className="rounded-full flex flex-col items-center justify-center"
          style={{
            width: 150,
            height: 150,
            background: 'linear-gradient(135deg, #7C3AED, #06B6D4)',
            boxShadow: '0 0 40px rgba(124,58,237,0.4)',
          }}
          animate={{ scale: isRunning ? scale : 1 }}
          transition={{ duration: isRunning ? phase.duration * 0.9 : 0.3, ease: 'easeInOut' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={phase.label}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="text-center"
            >
              <p className="text-white font-bold text-lg">{isRunning ? phase.label : 'Ready'}</p>
              {isRunning && (
                <p className="text-white/80 text-3xl font-bold">{countdown}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Phase instruction */}
      {isRunning && (
        <p className="text-sm text-[#94A3B8] text-center">{phase.instruction}</p>
      )}

      {/* Cycles counter */}
      {isRunning && (
        <div className="flex items-center gap-2">
          {Array.from({ length: TARGET_CYCLES }).map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-all"
              style={{ background: i < cycles ? '#10B981' : '#2A2A40' }}
            />
          ))}
          <span className="text-xs text-[#94A3B8]">{cycles}/{TARGET_CYCLES} cycles</span>
        </div>
      )}

      {/* Controls */}
      <div className="flex gap-3">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (isRunning) {
              setIsRunning(false);
              setCurrentPhase(0);
              setCycles(0);
            } else {
              setCurrentPhase(0);
              setCycles(0);
              setIsRunning(true);
            }
          }}
          className="px-6 py-2.5 rounded-xl font-semibold text-white"
          style={{
            background: isRunning
              ? 'rgba(239,68,68,0.8)'
              : 'linear-gradient(90deg, #7C3AED, #06B6D4)',
          }}
          aria-label={isRunning ? 'Stop breathing exercise' : 'Start breathing exercise'}
        >
          {isRunning ? '⏹ Stop' : '▶ Start Session'}
        </motion.button>
      </div>
    </div>
  );
}

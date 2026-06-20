'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IkigaiAnswers } from '@/types';

interface IkigaiExplorerProps {
  initialAnswers?: Partial<IkigaiAnswers>;
  examNames: string[];
  onComplete: (answers: IkigaiAnswers) => void;
  synthesis?: string;
  loading?: boolean;
}

const QUESTIONS = [
  {
    key: 'love' as keyof IkigaiAnswers,
    circle: 'What You Love',
    color: '#06B6D4',
    emoji: '❤️',
    prompt: 'What made you choose this exam? What excites you about this path?',
    placeholder: 'e.g., I love solving complex problems and the feeling when a tough concept finally clicks...',
  },
  {
    key: 'goodAt' as keyof IkigaiAnswers,
    circle: 'What You Are Good At',
    color: '#7C3AED',
    emoji: '⭐',
    prompt: 'What subject or skill are you genuinely good at? What do others come to you for help with?',
    placeholder: 'e.g., I pick up mathematics quickly and I\'m good at logical reasoning...',
  },
  {
    key: 'worldNeeds' as keyof IkigaiAnswers,
    circle: 'What the World Needs',
    color: '#10B981',
    emoji: '🌍',
    prompt: 'How will your future career help others? What problem will you solve?',
    placeholder: 'e.g., India needs more quality doctors in rural areas. I want to serve communities that lack healthcare...',
  },
  {
    key: 'paidFor' as keyof IkigaiAnswers,
    circle: 'What You Can Be Paid For',
    color: '#F59E0B',
    emoji: '💰',
    prompt: 'What\'s your dream outcome in 5 years? Where do you see yourself?',
    placeholder: 'e.g., A practicing doctor with my own clinic, financially independent and respected in my community...',
  },
];

export default function IkigaiExplorer({ initialAnswers, examNames, onComplete, synthesis, loading }: IkigaiExplorerProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<IkigaiAnswers>>(initialAnswers ?? {});

  const current = QUESTIONS[step];
  const allAnswered = QUESTIONS.every(q => (answers[q.key] ?? '').trim().length > 10);

  function handleNext() {
    if (step < QUESTIONS.length - 1) setStep(s => s + 1);
    else if (allAnswered) {
      onComplete({ ...answers, synthesis: synthesis ?? '' } as IkigaiAnswers);
    }
  }

  // If synthesis is available, show it
  if (synthesis && !loading) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col gap-6"
      >
        {/* Ikigai SVG */}
        <div className="flex justify-center">
          <svg width="220" height="220" viewBox="0 0 220 220" aria-label="Ikigai Venn diagram showing your four circles of purpose" role="img">
            <defs>
              <filter id="ikigaiGlow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {[
              { cx: 95, cy: 80, color: '#06B6D4', label: 'Love', answer: answers.love },
              { cx: 125, cy: 80, color: '#7C3AED', label: 'Good At', answer: answers.goodAt },
              { cx: 95, cy: 140, color: '#10B981', label: 'World Needs', answer: answers.worldNeeds },
              { cx: 125, cy: 140, color: '#F59E0B', label: 'Paid For', answer: answers.paidFor },
            ].map((circle, i) => (
              <motion.circle
                key={i}
                cx={circle.cx} cy={circle.cy} r={55}
                fill={circle.color}
                fillOpacity={0.2}
                stroke={circle.color}
                strokeWidth={1.5}
                strokeOpacity={0.6}
                filter="url(#ikigaiGlow)"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.15, duration: 0.5, ease: 'easeOut' }}
                style={{ transformOrigin: `${circle.cx}px ${circle.cy}px` }}
              />
            ))}
            {/* Center text */}
            <text x="110" y="107" textAnchor="middle" fill="#F1F5F9" fontSize="8" fontWeight="bold">IKIGAI</text>
            <text x="110" y="117" textAnchor="middle" fill="#94A3B8" fontSize="6">Your Purpose</text>
          </svg>
        </div>

        {/* Synthesis */}
        <div className="bg-[#12121A] rounded-2xl p-5 border border-[#7C3AED]/30">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">🌸</span>
            <div>
              <p className="text-xs text-[#7C3AED] font-semibold uppercase tracking-wide">Your Ikigai</p>
              <p className="text-sm font-bold text-[#F1F5F9]">Your Mission Statement</p>
            </div>
          </div>
          <p className="text-[#F1F5F9] leading-relaxed italic">"{synthesis}"</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {QUESTIONS.map(q => (
            <div key={q.key} className="bg-[#12121A] rounded-xl p-3 border border-[#2A2A40]">
              <p className="text-xs font-medium mb-1" style={{ color: q.color }}>{q.emoji} {q.circle}</p>
              <p className="text-xs text-[#94A3B8] line-clamp-3">{answers[q.key]}</p>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 rounded-full border-2 border-[#7C3AED] border-t-transparent"
        />
        <p className="text-[#94A3B8] text-sm">NeuroNest is synthesizing your Ikigai...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Step indicators */}
      <div className="flex gap-2 justify-center">
        {QUESTIONS.map((q, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className="w-3 h-3 rounded-full transition-all"
            style={{ background: i === step ? q.color : i < step ? '#10B981' : '#2A2A40' }}
            aria-label={`Go to step ${i + 1}: ${q.circle}`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex flex-col gap-4"
        >
          <div className="text-center">
            <span className="text-4xl">{current.emoji}</span>
            <h3 className="text-lg font-bold mt-2" style={{ color: current.color }}>{current.circle}</h3>
            <p className="text-sm text-[#94A3B8] mt-1">{current.prompt}</p>
          </div>

          <textarea
            value={answers[current.key] ?? ''}
            onChange={e => setAnswers(prev => ({ ...prev, [current.key]: e.target.value }))}
            placeholder={current.placeholder}
            rows={4}
            className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl p-4 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none resize-none"
            style={{ borderColor: (answers[current.key] ?? '').length > 10 ? current.color : undefined }}
            aria-label={current.circle}
          />

          <div className="flex gap-3">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="flex-1 py-2.5 rounded-xl text-[#94A3B8] bg-[#1A1A28] border border-[#2A2A40]">
                ← Back
              </button>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              disabled={(answers[current.key] ?? '').trim().length < 10}
              className="flex-1 py-2.5 rounded-xl font-semibold text-white disabled:opacity-40"
              style={{ background: current.color }}
              aria-label={step < QUESTIONS.length - 1 ? 'Next question' : 'Generate my Ikigai synthesis'}
            >
              {step < QUESTIONS.length - 1 ? 'Next →' : '✨ Generate My Ikigai'}
            </motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

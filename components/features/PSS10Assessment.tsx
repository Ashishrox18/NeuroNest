'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { PSS_QUESTIONS, PSS_ANSWER_OPTIONS, calculatePssScore, getStressZone, getYerkesDodsonPosition } from '@/lib/stressEngine';

interface PSS10AssessmentProps {
  onComplete: (score: number, answers: Record<number, number>) => void;
}

export default function PSS10Assessment({ onComplete }: PSS10AssessmentProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const question = PSS_QUESTIONS[currentQ];
  const answered = answers[question.id] !== undefined;
  const progress = ((currentQ) / PSS_QUESTIONS.length) * 100;

  function handleAnswer(value: number) {
    const newAnswers = { ...answers, [question.id]: value };
    setAnswers(newAnswers);

    if (currentQ < PSS_QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ(q => q + 1), 400);
    } else {
      setTimeout(() => setShowResult(true), 400);
    }
  }

  if (showResult) {
    const score = calculatePssScore(answers);
    const zone = getStressZone(score);
    const yd = getYerkesDodsonPosition(score);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col gap-6"
      >
        <div className="text-center">
          <div className="text-6xl mb-3">{score <= 13 ? '😊' : score <= 26 ? '😐' : '😰'}</div>
          <h2 className="text-2xl font-bold text-[#F1F5F9]">Your PSS Score: <span style={{ color: zone.color }}>{score}/40</span></h2>
          <p className="text-[#94A3B8] mt-1">{zone.description}</p>
        </div>

        {/* Score visualization */}
        <div className="bg-[#12121A] rounded-2xl p-5 border border-[#2A2A40]">
          <div className="flex justify-between text-xs text-[#64748B] mb-2">
            <span>0 — Low Stress</span>
            <span>40 — High Stress</span>
          </div>
          <div className="h-4 bg-[#2A2A40] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: zone.color, width: `${(score / 40) * 100}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${(score / 40) * 100}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </div>
          <div className="flex justify-between text-xs text-[#64748B] mt-1">
            <span>Low (0-13)</span>
            <span>Moderate (14-26)</span>
            <span>High (27-40)</span>
          </div>
        </div>

        {/* Yerkes-Dodson */}
        <div className="bg-[#12121A] rounded-2xl p-5 border border-[#2A2A40]">
          <p className="text-sm text-[#94A3B8] font-medium mb-1">📈 Yerkes-Dodson Performance Curve</p>
          <p className="text-[#F1F5F9] font-bold" style={{ color: zone.color }}>{yd.label}</p>
          <p className="text-sm text-[#94A3B8] mt-1">
            Your current performance potential: <span className="text-[#F1F5F9] font-semibold">{yd.performancePotential}%</span>
          </p>
        </div>

        <p className="text-xs text-center text-[#64748B]">
          Most NEET/JEE students score 19-28. This baseline will personalize your entire NeuroNest experience.
        </p>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onComplete(score, answers)}
          className="py-3 rounded-xl font-bold text-white"
          style={{ background: 'linear-gradient(90deg, #7C3AED, #06B6D4)' }}
          aria-label="Continue to next step with your stress score"
        >
          Continue — Generate My Stress Fingerprint →
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-[#94A3B8] mb-2">
          <span>Question {currentQ + 1} of {PSS_QUESTIONS.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 bg-[#2A2A40] rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #7C3AED, #06B6D4)' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
          className="bg-[#12121A] rounded-2xl p-6 border border-[#2A2A40]"
        >
          <p className="text-xs text-[#7C3AED] font-medium mb-3 uppercase tracking-wide">
            In the last month...
          </p>
          <p className="text-lg font-medium text-[#F1F5F9] leading-relaxed">
            {question.text}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Answer options */}
      <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label={`Answer for question ${currentQ + 1}`}>
        {PSS_ANSWER_OPTIONS.map(option => (
          <motion.button
            key={option.value}
            whileHover={{ scale: 1.01, x: 4 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => handleAnswer(option.value)}
            className={`py-3 px-5 rounded-xl text-left font-medium transition-all ${
              answers[question.id] === option.value
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[#1A1A28] text-[#94A3B8] hover:bg-[#2A2A40] hover:text-[#F1F5F9]'
            }`}
            role="radio"
            aria-checked={answers[question.id] === option.value}
            aria-label={option.label}
          >
            {option.label}
          </motion.button>
        ))}
      </div>

      {/* Navigation */}
      {currentQ > 0 && (
        <button
          onClick={() => setCurrentQ(q => q - 1)}
          className="text-sm text-[#94A3B8] hover:text-[#F1F5F9] transition-colors"
          aria-label="Go to previous question"
        >
          ← Previous question
        </button>
      )}
    </div>
  );
}

'use client';

import { motion } from 'framer-motion';
import { ExamEntry } from '@/types';
import { getExamPhase } from '@/lib/stressEngine';

interface ExamPhaseBarProps {
  exams: ExamEntry[];
}

export default function ExamPhaseBar({ exams }: ExamPhaseBarProps) {
  if (!exams.length) return null;

  const nearestExam = [...exams].sort(
    (a, b) => new Date(a.examDate).getTime() - new Date(b.examDate).getTime()
  )[0];

  const phase = getExamPhase(nearestExam.examDate);

  const phaseConfig = {
    foundation: { bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)', icon: '🌱', tip: 'Build concepts deep. Speed comes later.' },
    intensity: { bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)', icon: '⚡', tip: 'Full mocks weekly. Identify weak areas now.' },
    crunch: { bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.3)', icon: '🔥', tip: 'Revise, don\'t learn new. Sleep is non-negotiable.' },
    game_week: { bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.3)', icon: '🎯', tip: 'Light revision. Rest. Trust your preparation.' },
  };

  const config = phaseConfig[phase.phase];

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-4 flex items-center gap-4"
      style={{ background: config.bg, border: `1px solid ${config.border}` }}
      role="banner"
      aria-label={`Current exam phase: ${phase.label}`}
    >
      <span className="text-3xl" aria-hidden="true">{config.icon}</span>
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-bold" style={{ color: phase.color }}>{phase.label}</span>
          <span className="text-xs text-[#94A3B8]">for {nearestExam.examName}</span>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: phase.color + '33', color: phase.color }}>
            {phase.daysUntilExam} days left
          </span>
        </div>
        <p className="text-xs text-[#94A3B8] mt-0.5">💡 {config.tip}</p>
      </div>

      {/* Other exams */}
      {exams.length > 1 && (
        <div className="hidden md:flex flex-col gap-1">
          {exams.slice(1, 3).map(e => {
            const p = getExamPhase(e.examDate);
            return (
              <div key={e.examId} className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                <span className="text-[#94A3B8]">{e.examName}</span>
                <span style={{ color: p.color }}>{p.daysUntilExam}d</span>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}

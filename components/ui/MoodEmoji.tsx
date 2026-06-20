'use client';

import { motion } from 'framer-motion';

interface MoodEmojiProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

const MOODS = [
  { score: 1, emoji: '😭', label: 'Terrible' },
  { score: 2, emoji: '😢', label: 'Very Bad' },
  { score: 3, emoji: '😞', label: 'Bad' },
  { score: 4, emoji: '😕', label: 'Low' },
  { score: 5, emoji: '😐', label: 'Neutral' },
  { score: 6, emoji: '🙂', label: 'Okay' },
  { score: 7, emoji: '😊', label: 'Good' },
  { score: 8, emoji: '😄', label: 'Great' },
  { score: 9, emoji: '😁', label: 'Excellent' },
  { score: 10, emoji: '🤩', label: 'Amazing' },
];

export default function MoodEmoji({ value, onChange, label = 'How are you feeling?' }: MoodEmojiProps) {
  const selected = MOODS.find(m => m.score === value) ?? MOODS[4];

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-[#94A3B8]">{label}</label>

      {/* Selected mood display */}
      <motion.div
        key={value}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex items-center gap-3"
      >
        <span className="text-4xl" aria-hidden="true">{selected.emoji}</span>
        <div>
          <p className="text-lg font-bold text-[#F1F5F9]">{selected.label}</p>
          <p className="text-sm text-[#94A3B8]">{value}/10</p>
        </div>
      </motion.div>

      {/* Emoji grid */}
      <div className="flex gap-1 flex-wrap" role="radiogroup" aria-label="Mood selector">
        {MOODS.map((mood) => (
          <motion.button
            key={mood.score}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onChange(mood.score)}
            role="radio"
            aria-checked={value === mood.score}
            aria-label={`Mood: ${mood.label} (${mood.score}/10)`}
            className={`text-xl p-1.5 rounded-lg transition-all ${
              value === mood.score
                ? 'bg-[#7C3AED]/30 ring-2 ring-[#7C3AED]'
                : 'hover:bg-[#1A1A28]'
            }`}
          >
            {mood.emoji}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

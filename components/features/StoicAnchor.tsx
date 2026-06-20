'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

const CONTROL_ITEMS = {
  canControl: [
    'How many hours I study today',
    'Quality of my revision sessions',
    'My sleep schedule tonight',
    'Taking breaks at the right time',
    'The notes I make and revise',
    'My diet and physical activity',
    'How I respond to mock results',
    'Seeking help when stuck',
  ],
  cannotControl: [
    'The exam difficulty level',
    'Other students\' preparation',
    'Question paper format changes',
    'Results and cut-offs',
    'What others think of me',
    'Whether I get my preferred seat',
    'Past mistakes and lost time',
    'Exam centre location',
  ],
};

const MARCUS_QUOTES = [
  '"You have power over your mind — not outside events. Realize this, and you will find strength." — Marcus Aurelius',
  '"The impediment to action advances action. What stands in the way becomes the way." — Marcus Aurelius',
  '"Confine yourself to the present." — Marcus Aurelius',
  '"It is not the man who has too little, but the man who craves more, that is poor." — Seneca',
];

interface StoicAnchorProps {
  examName?: string;
}

export default function StoicAnchor({ examName = 'your exam' }: StoicAnchorProps) {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [todayFocus, setTodayFocus] = useState('');
  const [saved, setSaved] = useState(false);
  const quote = MARCUS_QUOTES[new Date().getDay() % MARCUS_QUOTES.length];

  function toggle(item: string) {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const checkedControlItems = CONTROL_ITEMS.canControl.filter(i => checked.has(i));

  return (
    <div className="flex flex-col gap-6">
      {/* Quote */}
      <div className="bg-[#12121A] rounded-2xl p-5 border border-[#7C3AED]/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-[#7C3AED] rounded-l-2xl" />
        <p className="text-sm text-[#F1F5F9] italic pl-3 leading-relaxed">{quote}</p>
      </div>

      {/* Two-column control audit */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-bold text-[#10B981] mb-3 flex items-center gap-2">
            ✅ In My Control
          </h3>
          <div className="flex flex-col gap-2">
            {CONTROL_ITEMS.canControl.map(item => (
              <label
                key={item}
                className={`flex items-start gap-2 p-2 rounded-lg cursor-pointer transition-all text-xs ${
                  checked.has(item) ? 'bg-[#10B981]/15 border border-[#10B981]/30' : 'bg-[#12121A] border border-[#2A2A40]'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked.has(item)}
                  onChange={() => toggle(item)}
                  className="mt-0.5 accent-[#10B981]"
                  aria-label={item}
                />
                <span className={checked.has(item) ? 'text-[#10B981]' : 'text-[#94A3B8]'}>{item}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#EF4444] mb-3 flex items-center gap-2">
            ❌ Not In My Control
          </h3>
          <div className="flex flex-col gap-2">
            {CONTROL_ITEMS.cannotControl.map(item => (
              <div
                key={item}
                className="flex items-start gap-2 p-2 rounded-lg bg-[#12121A] border border-[#2A2A40] opacity-50 text-xs text-[#94A3B8]"
              >
                <span className="mt-0.5">🚫</span>
                <span className="line-through">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's focus */}
      {checkedControlItems.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3"
        >
          <p className="text-sm font-semibold text-[#F1F5F9]">
            ⚔️ Your Stoic Focus for Today ({checkedControlItems.length} items selected)
          </p>
          <div className="flex flex-wrap gap-2">
            {checkedControlItems.map(item => (
              <span key={item} className="text-xs bg-[#7C3AED]/20 border border-[#7C3AED]/30 text-[#7C3AED] px-2 py-1 rounded-full">
                {item}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Custom focus input */}
      <div>
        <label htmlFor="stoic-focus" className="text-xs text-[#94A3B8] mb-1 block">
          Set your one Stoic intention for today:
        </label>
        <input
          id="stoic-focus"
          type="text"
          value={todayFocus}
          onChange={e => setTodayFocus(e.target.value)}
          placeholder={`e.g., "I will revise 3 chapters of ${examName} material with full focus."`}
          className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#7C3AED]"
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSave}
        className="py-3 rounded-xl font-semibold text-white"
        style={{ background: saved ? '#10B981' : 'linear-gradient(90deg, #7C3AED, #06B6D4)' }}
        aria-label="Save Stoic audit for today"
      >
        {saved ? '⚔️ Stoic Anchor Set! +30 XP' : '⚔️ Anchor My Focus for Today'}
      </motion.button>

      {/* Indian story connection */}
      <div className="bg-[#12121A] rounded-xl p-4 border border-[#2A2A40] text-xs text-[#94A3B8]">
        <p className="font-semibold text-[#F1F5F9] mb-1">🏛️ Stoic in Action: Kalpana Chawla</p>
        <p>She was rejected multiple times before NASA, yet she focused only on what she could control — her preparation, her attitude, and her persistence. She couldn't control the rejections. She controlled her response to them.</p>
      </div>
    </div>
  );
}

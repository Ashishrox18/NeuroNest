'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { ActivityLog as ActivityLogType, ActivityType } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const ACTIVITY_TYPES: { type: ActivityType; emoji: string; label: string }[] = [
  { type: 'walking', emoji: '🚶', label: 'Walking' },
  { type: 'running', emoji: '🏃', label: 'Running' },
  { type: 'yoga', emoji: '🧘', label: 'Yoga' },
  { type: 'stretching', emoji: '🤸', label: 'Stretching' },
  { type: 'breathing', emoji: '💨', label: 'Breathing' },
  { type: 'sports', emoji: '⚽', label: 'Sports' },
  { type: 'dance', emoji: '💃', label: 'Dance' },
  { type: 'other', emoji: '✨', label: 'Other' },
];

interface ActivityLogProps {
  onLog: (activity: ActivityLogType) => void;
}

export default function ActivityLog({ onLog }: ActivityLogProps) {
  const [type, setType] = useState<ActivityType>('walking');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(15);
  const [stressBefore, setStressBefore] = useState(5);
  const [logged, setLogged] = useState(false);

  const handleLog = () => {
    const activity: ActivityLogType = {
      id: uuidv4(),
      date: new Date().toISOString().split('T')[0],
      type,
      name: name || (ACTIVITY_TYPES.find(a => a.type === type)?.label ?? type),
      durationMinutes: duration,
      stressBefore,
    };
    onLog(activity);
    setLogged(true);
    setTimeout(() => setLogged(false), 2000);
  };

  return (
    <div className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40] flex flex-col gap-4">
      <h3 className="font-semibold text-[#F1F5F9]">Log Activity</h3>

      {/* Type selector */}
      <div className="grid grid-cols-4 gap-2">
        {ACTIVITY_TYPES.map(a => (
          <button
            key={a.type}
            onClick={() => setType(a.type)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs transition-all ${
              type === a.type ? 'bg-[#7C3AED]/30 ring-1 ring-[#7C3AED]' : 'bg-[#12121A] hover:bg-[#2A2A40]'
            }`}
            aria-pressed={type === a.type}
            aria-label={a.label}
          >
            <span className="text-xl">{a.emoji}</span>
            <span className="text-[#94A3B8]">{a.label}</span>
          </button>
        ))}
      </div>

      {/* Name input */}
      <div>
        <label htmlFor="activity-name" className="text-xs text-[#94A3B8] mb-1 block">Activity Name (optional)</label>
        <input
          id="activity-name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g., Evening walk in park"
          className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl px-3 py-2 text-sm text-[#F1F5F9] focus:outline-none focus:border-[#7C3AED]"
        />
      </div>

      {/* Duration */}
      <div>
        <label htmlFor="activity-duration" className="text-xs text-[#94A3B8] mb-1 block">
          Duration: <span className="text-[#F1F5F9] font-semibold">{duration} min</span>
        </label>
        <input
          id="activity-duration"
          type="range"
          min={1}
          max={120}
          value={duration}
          onChange={e => setDuration(Number(e.target.value))}
          className="w-full accent-[#7C3AED]"
          aria-label="Activity duration in minutes"
          aria-valuenow={duration}
          aria-valuemin={1}
          aria-valuemax={120}
        />
      </div>

      {/* Stress before */}
      <div>
        <label htmlFor="stress-before" className="text-xs text-[#94A3B8] mb-1 block">
          Stress before activity: <span className="text-[#F1F5F9] font-semibold">{stressBefore}/10</span>
        </label>
        <input
          id="stress-before"
          type="range"
          min={1}
          max={10}
          value={stressBefore}
          onChange={e => setStressBefore(Number(e.target.value))}
          className="w-full accent-[#EF4444]"
          aria-label="Stress level before activity"
          aria-valuenow={stressBefore}
          aria-valuemin={1}
          aria-valuemax={10}
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleLog}
        className="w-full py-2.5 rounded-xl font-semibold text-white"
        style={{ background: logged ? '#10B981' : 'linear-gradient(90deg, #7C3AED, #06B6D4)' }}
        aria-label="Log this activity"
      >
        {logged ? '✓ Activity Logged! +40 XP' : '➕ Log Activity'}
      </motion.button>
    </div>
  );
}

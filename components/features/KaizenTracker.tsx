'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface KaizenTrackerProps {
  examName?: string;
}

export default function KaizenTracker({ examName = 'your exam' }: KaizenTrackerProps) {
  const [skill, setSkill] = useState('');
  const [startLevel, setStartLevel] = useState(50);
  const [days, setDays] = useState(30);
  const [todayGoal, setTodayGoal] = useState('');
  const [goalSet, setGoalSet] = useState(false);

  // Compound growth chart data
  const chartData = Array.from({ length: days + 1 }, (_, i) => ({
    day: i,
    level: Math.min(100, startLevel * Math.pow(1.01, i)),
    flat: startLevel,
  }));

  const finalLevel = Math.min(100, startLevel * Math.pow(1.01, days));
  const improvement = ((finalLevel - startLevel) / startLevel * 100).toFixed(1);

  function handleSetGoal() {
    setGoalSet(true);
    setTimeout(() => setGoalSet(false), 2000);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Kaizen principle */}
      <div className="bg-[#12121A] rounded-2xl p-5 border border-[#10B981]/20">
        <p className="text-2xl font-bold text-center text-[#10B981]">改善</p>
        <p className="text-center text-sm text-[#94A3B8] mt-1">"Change for better" — Kaizen Philosophy</p>
        <p className="text-center text-xs text-[#64748B] mt-2">
          1% improvement every day = {((Math.pow(1.01, 365) - 1) * 100).toFixed(0)}% better in a year
        </p>
      </div>

      {/* Skill input */}
      <div>
        <label htmlFor="kaizen-skill" className="text-xs text-[#94A3B8] mb-1 block">
          Which skill are you tracking?
        </label>
        <input
          id="kaizen-skill"
          type="text"
          value={skill}
          onChange={e => setSkill(e.target.value)}
          placeholder={`e.g., Organic Chemistry for ${examName}`}
          className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#10B981]"
        />
      </div>

      {/* Current level */}
      <div>
        <label htmlFor="start-level" className="text-xs text-[#94A3B8] mb-1 block">
          Current mastery level: <span className="text-[#F1F5F9] font-bold">{startLevel}/100</span>
        </label>
        <input
          id="start-level"
          type="range"
          min={1}
          max={99}
          value={startLevel}
          onChange={e => setStartLevel(Number(e.target.value))}
          className="w-full accent-[#10B981]"
          aria-valuenow={startLevel}
          aria-valuemin={1}
          aria-valuemax={99}
          aria-label="Current skill mastery level"
        />
      </div>

      {/* Days */}
      <div>
        <label htmlFor="kaizen-days" className="text-xs text-[#94A3B8] mb-1 block">
          Track for <span className="text-[#F1F5F9] font-bold">{days} days</span>
        </label>
        <input
          id="kaizen-days"
          type="range"
          min={7}
          max={90}
          value={days}
          onChange={e => setDays(Number(e.target.value))}
          className="w-full accent-[#10B981]"
          aria-valuenow={days}
          aria-valuemin={7}
          aria-valuemax={90}
          aria-label="Number of days to track"
        />
      </div>

      {/* Compound growth chart */}
      <div className="bg-[#12121A] rounded-2xl p-4 border border-[#2A2A40]">
        <p className="text-xs text-[#94A3B8] mb-3">
          📈 Compound Growth Projection: {skill || 'your skill'} in {days} days
        </p>
        <div role="img" aria-label={`Compound growth chart showing improvement from ${startLevel} to ${finalLevel.toFixed(0)} over ${days} days`}>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartData}>
              <XAxis dataKey="day" tick={{ fill: '#64748B', fontSize: 10 }} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: '#1A1A28', border: '1px solid #2A2A40', borderRadius: 8 }}
                labelStyle={{ color: '#94A3B8' }}
                formatter={(v: any) => [`${Number(v || 0).toFixed(1)}`, 'Level']}
              />
              <Line type="monotone" dataKey="level" stroke="#10B981" strokeWidth={2} dot={false} name="1% Daily" />
              <Line type="monotone" dataKey="flat" stroke="#2A2A40" strokeWidth={1} dot={false} strokeDasharray="4 4" name="No growth" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between mt-2 text-xs">
          <span className="text-[#94A3B8]">Start: {startLevel}/100</span>
          <span className="text-[#10B981] font-bold">After {days} days: {finalLevel.toFixed(0)}/100 (+{improvement}%)</span>
        </div>
      </div>

      {/* Today's micro-goal */}
      <div>
        <label htmlFor="micro-goal" className="text-sm font-semibold text-[#F1F5F9] mb-2 block">
          🎯 Today's 1% Micro-Goal
        </label>
        <input
          id="micro-goal"
          type="text"
          value={todayGoal}
          onChange={e => setTodayGoal(e.target.value)}
          placeholder="e.g., Learn ONE named reaction in organic chemistry"
          className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#10B981]"
        />
        <p className="text-xs text-[#64748B] mt-1">
          💡 Keep it tiny. One formula, one concept, one paragraph. That's a 1% win.
        </p>
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleSetGoal}
        disabled={!todayGoal.trim()}
        className="py-3 rounded-xl font-semibold text-white disabled:opacity-40"
        style={{ background: goalSet ? '#10B981' : 'linear-gradient(90deg, #10B981, #06B6D4)' }}
        aria-label="Set your 1% goal for today"
      >
        {goalSet ? '✓ Kaizen Goal Set! +35 XP' : '📈 Lock In Today\'s 1% Goal'}
      </motion.button>

      <div className="bg-[#12121A] rounded-xl p-4 border border-[#2A2A40] text-xs text-[#94A3B8]">
        <p className="font-semibold text-[#F1F5F9] mb-1">💡 The Kaizen Secret</p>
        <p>Japanese car factories used this to beat American manufacturers in 20 years. You don't need to study 16 hours. You need to study 1% better every single day. Small, consistent, compounding.</p>
      </div>
    </div>
  );
}

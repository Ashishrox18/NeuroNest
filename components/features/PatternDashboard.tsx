'use client';

import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { JournalEntry } from '@/types';

interface PatternDashboardProps {
  entries: JournalEntry[];
}

export default function PatternDashboard({ entries }: PatternDashboardProps) {
  const recent = [...entries].slice(0, 30).reverse();

  // 7-day mood + stress chart
  const moodData = recent.slice(-7).map(e => ({
    date: new Date(e.date).toLocaleDateString('en-IN', { weekday: 'short' }),
    mood: e.aiAnalysis?.moodScore ?? e.moodBefore,
    stress: (e.aiAnalysis?.stressScore ?? 50) / 10,
  }));

  // Trigger frequency
  const triggerMap: Record<string, number> = {};
  entries.forEach(e => {
    e.aiAnalysis?.triggers?.forEach(t => {
      triggerMap[t] = (triggerMap[t] ?? 0) + 1;
    });
  });
  const triggerData = Object.entries(triggerMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([trigger, count]) => ({ trigger: trigger.slice(0, 20), count }));

  // Sleep vs stress scatter
  const sleepStressData = entries.slice(0, 20).map(e => ({
    sleep: e.sleepHours,
    stress: e.aiAnalysis?.stressScore ?? 50,
  }));

  // 30-day stress heatmap (simplified as bar chart)
  const stressData = recent.slice(-14).map(e => ({
    date: new Date(e.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    stress: e.aiAnalysis?.stressScore ?? 50,
    mood: e.aiAnalysis?.moodScore ?? e.moodBefore,
  }));

  const customTooltipStyle = {
    contentStyle: { background: '#1A1A28', border: '1px solid #2A2A40', borderRadius: 8, fontSize: 12 },
    labelStyle: { color: '#94A3B8' },
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <span className="text-5xl">📊</span>
        <p className="text-[#94A3B8]">Your patterns will appear here after a few journal entries.</p>
        <p className="text-xs text-[#64748B]">Start by writing your first journal entry today.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 7-day mood & stress */}
      <div className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40]">
        <h3 className="text-sm font-semibold text-[#F1F5F9] mb-4">📈 7-Day Mood & Stress Trend</h3>
        <div role="img" aria-label="7-day mood and stress line chart">
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A40" />
              <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 10]} tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...customTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="mood" stroke="#7C3AED" strokeWidth={2} dot={{ r: 3, fill: '#7C3AED' }} name="Mood" />
              <Line type="monotone" dataKey="stress" stroke="#EF4444" strokeWidth={2} dot={{ r: 3, fill: '#EF4444' }} name="Stress/10" strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Trigger frequency */}
      {triggerData.length > 0 && (
        <div className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40]">
          <h3 className="text-sm font-semibold text-[#F1F5F9] mb-4">⚡ Top Stress Triggers This Week</h3>
          <div role="img" aria-label="Stress trigger frequency bar chart">
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={triggerData} layout="vertical">
                <XAxis type="number" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="trigger" tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} width={120} />
                <Tooltip {...customTooltipStyle} />
                <Bar dataKey="count" fill="#7C3AED" radius={[0, 4, 4, 0]} name="Times mentioned" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 14-day stress heatmap */}
      <div className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40]">
        <h3 className="text-sm font-semibold text-[#F1F5F9] mb-4">🗓️ 14-Day Stress Pattern</h3>
        <div role="img" aria-label="14-day stress and mood bar chart">
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={stressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2A40" />
              <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 9 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...customTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="stress" fill="#EF4444" fillOpacity={0.7} radius={[4, 4, 0, 0]} name="Stress" />
              <Bar dataKey="mood" fill="#7C3AED" fillOpacity={0.7} radius={[4, 4, 0, 0]} name="Mood×10" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sleep vs stress scatter */}
      {sleepStressData.length >= 3 && (
        <div className="bg-[#1A1A28] rounded-2xl p-5 border border-[#2A2A40]">
          <h3 className="text-sm font-semibold text-[#F1F5F9] mb-1">💤 Sleep-Stress Correlation</h3>
          <p className="text-xs text-[#64748B] mb-4">More sleep → less stress? See your personal pattern.</p>
          <div role="img" aria-label="Sleep vs stress scatter plot">
            <ResponsiveContainer width="100%" height={150}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A40" />
                <XAxis dataKey="sleep" name="Sleep (hrs)" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: 'Sleep hrs', position: 'insideBottom', fill: '#64748B', fontSize: 9, offset: -2 }} />
                <YAxis dataKey="stress" name="Stress" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} {...customTooltipStyle} />
                <Scatter data={sleepStressData} fill="#06B6D4" fillOpacity={0.8} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

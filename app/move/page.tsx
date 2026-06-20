'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Dumbbell, Library, Wind, Timer,
  Play, Pause, RotateCcw, Zap, Clock,
  CheckCircle, ChevronRight, BarChart2,
} from 'lucide-react';
import Navigation from '@/components/ui/Navigation';
import BreathingCircle from '@/components/ui/BreathingCircle';
import ActivityLogUI from '@/components/ui/ActivityLog';
import { ACTIVITIES } from '@/lib/activities';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { awardXP } from '@/lib/gamification';
import { ActivityLog } from '@/types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardContent, Button, Badge, Alert } from '@/components/ui/core';

const TABS = [
  { label: 'Log Activity', icon: Dumbbell },
  { label: 'Activity Library', icon: Library },
  { label: 'Breathing Studio', icon: Wind },
  { label: 'Pomodoro', icon: Timer },
];

const ACTIVITY_TYPE_ICONS: Record<string, string> = {
  breathing: '💨', yoga: '🧘', walking: '🚶', running: '🏃', dance: '💃',
};

const TIME_FILTERS = [2, 5, 10, 20];

export default function MovePage() {
  const router = useRouter();
  const { userProfile, loadUserData } = useNeuroStore();
  const [tab, setTab] = useState(0);
  const [timeFilter, setTimeFilter] = useState<number | null>(null);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);
  const [pomodoroTime, setPomodoroTime] = useState(25 * 60);
  const [isBreak, setIsBreak] = useState(false);
  const [loggedActivities, setLoggedActivities] = useState<ActivityLog[]>([]);
  const [breathingComplete, setBreathingComplete] = useState(false);

  useEffect(() => { loadUserData(); }, [loadUserData]);
  useEffect(() => { if (!userProfile) router.replace('/'); }, [userProfile]);

  useEffect(() => {
    if (!pomodoroRunning) return;
    const interval = setInterval(() => {
      setPomodoroTime(t => {
        if (t <= 1) {
          setPomodoroRunning(false);
          setIsBreak(b => !b);
          return isBreak ? 25 * 60 : 5 * 60;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [pomodoroRunning, isBreak]);

  function formatTime(s: number) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function handleLogActivity(activity: ActivityLog) {
    setLoggedActivities(prev => [activity, ...prev]);
    awardXP('activity_logged');
  }

  function handleBreathingComplete() {
    setBreathingComplete(true);
    awardXP('breathing_session');
    setTimeout(() => setBreathingComplete(false), 3000);
  }

  const filteredActivities = timeFilter ? ACTIVITIES.filter(a => a.durationMinutes <= timeFilter) : ACTIVITIES;
  const activityImpactData = loggedActivities.slice(0, 6).map(a => ({
    name: a.name.slice(0, 12),
    before: a.stressBefore,
    after: a.stressAfter ?? a.stressBefore,
  }));

  // Pomodoro ring
  const totalDuration = isBreak ? 5 * 60 : 25 * 60;
  const progress = pomodoroTime / totalDuration;
  const RADIUS = 56;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  if (!userProfile) return null;

  return (
    <div className="min-h-screen pb-28" style={{ background: 'var(--bg)' }}>
      <Navigation />
      <div className="max-w-screen-lg mx-auto px-4 pt-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#F1F5F9] font-display">Move & Breathe</h1>
          <p className="text-sm text-[#64748B] mt-1">Physical activity cuts cortisol — science says 10 minutes is enough.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 mb-8 p-1.5 bg-[#12121A] border border-[#2A2A40] rounded-2xl overflow-x-auto" role="tablist" aria-label="Move page sections">
          {TABS.map((t, i) => {
            const Icon = t.icon;
            return (
              <button
                key={t.label}
                onClick={() => setTab(i)}
                role="tab"
                aria-selected={tab === i}
                aria-controls={`tab-panel-${i}`}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 flex-1 justify-center ${
                  tab === i
                    ? 'bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] text-white shadow-lg'
                    : 'text-[#64748B] hover:text-[#94A3B8] hover:bg-[#1A1A28]'
                }`}
              >
                <Icon size={14} />
                <span className="hidden sm:inline">{t.label}</span>
                <span className="sm:hidden">{t.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            id={`tab-panel-${tab}`}
            role="tabpanel"
            aria-label={TABS[tab].label}
          >
            {/* ── TAB 0: Log Activity ── */}
            {tab === 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ActivityLogUI onLog={handleLogActivity} />
                {activityImpactData.length > 0 && (
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <BarChart2 size={15} className="text-[#94A3B8]" />
                        <h2 className="text-sm font-bold text-[#F1F5F9]">Your Activity Impact</h2>
                      </div>
                      <Badge variant="success">{loggedActivities.length} logged</Badge>
                    </CardHeader>
                    <CardContent>
                      <div role="img" aria-label="Stress before and after activity chart">
                        <ResponsiveContainer width="100%" height={200}>
                          <BarChart data={activityImpactData} barCategoryGap="30%">
                            <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 10]} tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip
                              contentStyle={{ background: '#1A1A28', border: '1px solid #2A2A40', borderRadius: 12, fontSize: 12 }}
                              labelStyle={{ color: '#F1F5F9' }}
                            />
                            <Bar dataKey="before" fill="#EF4444" fillOpacity={0.7} name="Stress Before" radius={[5, 5, 0, 0]} />
                            <Bar dataKey="after" fill="#10B981" fillOpacity={0.8} name="Stress After" radius={[5, 5, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" /><span className="text-[10px] text-[#64748B]">Before</span></div>
                        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /><span className="text-[10px] text-[#64748B]">After</span></div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* ── TAB 1: Activity Library ── */}
            {tab === 1 && (
              <div className="flex flex-col gap-5">
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => setTimeFilter(null)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${!timeFilter ? 'bg-[#7C3AED] text-white' : 'bg-[#1A1A28] text-[#64748B] hover:text-[#94A3B8]'}`}
                    aria-pressed={!timeFilter}
                  >
                    All
                  </button>
                  {TIME_FILTERS.map(t => (
                    <button
                      key={t}
                      onClick={() => setTimeFilter(timeFilter === t ? null : t)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${timeFilter === t ? 'bg-[#7C3AED] text-white' : 'bg-[#1A1A28] text-[#64748B] hover:text-[#94A3B8]'}`}
                      aria-pressed={timeFilter === t}
                    >
                      <Zap size={12} />
                      {t} min
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredActivities.map(activity => (
                    <motion.div
                      key={activity.id}
                      whileHover={{ y: -2 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Card className="flex flex-col gap-0 overflow-hidden h-full">
                        <CardHeader>
                          <div className="flex items-start gap-3 flex-1">
                            <div className="w-10 h-10 rounded-xl bg-[#12121A] border border-[#2A2A40] flex items-center justify-center text-xl shrink-0">
                              {ACTIVITY_TYPE_ICONS[activity.type] ?? '⚡'}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-[#F1F5F9]">{activity.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-[10px] text-[#7C3AED] font-semibold flex items-center gap-0.5">
                                  <Clock size={9} /> {activity.durationMinutes} min
                                </span>
                                <span className="text-[10px] text-[#F59E0B] font-semibold">+{activity.xpReward} XP</span>
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-3 pt-3">
                          <p className="text-xs text-[#94A3B8] leading-relaxed">{activity.description}</p>
                          <div className="bg-[#0D0D18] border border-[#2A2A40]/60 rounded-xl p-2.5 text-xs text-[#7C3AED] leading-snug">
                            📊 {activity.scienceStat}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleLogActivity({
                              id: `${activity.id}-${Date.now()}`,
                              date: new Date().toISOString().split('T')[0],
                              type: activity.type,
                              name: activity.name,
                              durationMinutes: activity.durationMinutes,
                              stressBefore: 6,
                            })}
                            className="w-full mt-auto"
                            leftIcon={<Play size={11} />}
                            aria-label={`Start ${activity.name}`}
                          >
                            Start + Log
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ── TAB 2: Breathing Studio ── */}
            {tab === 2 && (
              <div className="flex flex-col items-center gap-6 py-4">
                <AnimatePresence>
                  {breathingComplete && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="w-full max-w-md"
                    >
                      <Alert variant="success" title="Session complete!">
                        +25 XP earned. Your nervous system thanks you 🌿
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>
                <Card className="w-full max-w-md">
                  <div className="h-1 bg-gradient-to-r from-[#06B6D4] to-[#10B981]" />
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Wind size={16} className="text-[#22D3EE]" />
                      <h2 className="text-sm font-bold text-[#F1F5F9]">Breathing Studio</h2>
                    </div>
                    <Badge variant="info">Box Breathing</Badge>
                  </CardHeader>
                  <CardContent>
                    <BreathingCircle onComplete={handleBreathingComplete} />
                  </CardContent>
                </Card>
              </div>
            )}

            {/* ── TAB 3: Pomodoro ── */}
            {tab === 3 && (
              <div className="flex flex-col items-center gap-6">
                <Card className="w-full max-w-sm">
                  <div className={`h-1 ${isBreak ? 'bg-gradient-to-r from-[#10B981] to-[#06B6D4]' : 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]'}`} />
                  <CardContent className="flex flex-col items-center gap-6 py-8">
                    {/* Status Label */}
                    <div className="text-center">
                      <Badge variant={isBreak ? 'success' : 'primary'}>
                        {isBreak ? '☕ Break Time' : '📚 Focus Session'}
                      </Badge>
                    </div>

                    {/* Ring Timer */}
                    <div className="relative w-44 h-44 flex items-center justify-center">
                      <svg width="176" height="176" className="absolute">
                        <circle cx="88" cy="88" r={RADIUS + 16} fill="none" stroke="#1A1A28" strokeWidth="12" />
                        <motion.circle
                          cx="88" cy="88" r={RADIUS + 16}
                          fill="none"
                          stroke={isBreak ? '#10B981' : '#7C3AED'}
                          strokeWidth="12"
                          strokeLinecap="round"
                          strokeDasharray={CIRCUMFERENCE * 1.286}
                          strokeDashoffset={CIRCUMFERENCE * 1.286 * (1 - progress)}
                          style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }}
                          transition={{ duration: 0.8, ease: 'easeInOut' }}
                        />
                      </svg>
                      <div className="text-center z-10">
                        <p
                          className="text-5xl font-bold font-display tabular-nums"
                          style={{ color: isBreak ? '#10B981' : '#F1F5F9' }}
                        >
                          {formatTime(pomodoroTime)}
                        </p>
                        <p className="text-[10px] text-[#64748B] mt-1">
                          {isBreak ? 'recharge' : 'deep work'}
                        </p>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex gap-3">
                      <Button
                        onClick={() => setPomodoroRunning(r => !r)}
                        variant={pomodoroRunning ? 'danger' : 'primary'}
                        size="lg"
                        leftIcon={pomodoroRunning ? <Pause size={16} /> : <Play size={16} />}
                        aria-label={pomodoroRunning ? 'Pause Pomodoro timer' : 'Start Pomodoro timer'}
                      >
                        {pomodoroRunning ? 'Pause' : 'Start'}
                      </Button>
                      <button
                        onClick={() => { setPomodoroRunning(false); setPomodoroTime(25 * 60); setIsBreak(false); }}
                        className="p-3 rounded-xl bg-[#1A1A28] border border-[#2A2A40] text-[#64748B] hover:text-[#94A3B8] hover:bg-[#2A2A40] transition-all"
                        aria-label="Reset Pomodoro timer"
                      >
                        <RotateCcw size={16} />
                      </button>
                    </div>

                    <p className="text-xs text-center text-[#64748B] max-w-xs">
                      25 min deep focus → 5 min break. Science-backed for maximum productivity and cortisol management.
                    </p>
                  </CardContent>
                </Card>

                <AnimatePresence>
                  {isBreak && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="w-full max-w-sm"
                    >
                      <Card>
                        <CardContent className="text-center py-5">
                          <CheckCircle size={22} className="text-[#10B981] mx-auto mb-2" />
                          <p className="text-sm font-bold text-[#10B981]">Break time!</p>
                          <p className="text-xs text-[#94A3B8] mt-1">Try 5-minute desk yoga or neck rolls to reset your body</p>
                          <button onClick={() => setTab(1)} className="text-xs text-[#7C3AED] mt-3 hover:underline flex items-center gap-1 mx-auto">
                            Browse 2-min activities <ChevronRight size={11} />
                          </button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

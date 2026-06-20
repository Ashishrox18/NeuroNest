'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  RefreshCw,
  AlertTriangle,
  BarChart2,
  Target,
  Calendar,
  Zap,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import Navigation from '@/components/ui/Navigation';
import NeuralPulse from '@/components/ui/NeuralPulse';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { useGamification } from '@/hooks/useGamification';
import { getWeeklyInsights, saveWeeklyInsight } from '@/lib/storage';
import { routeWeeklyReport } from '@/lib/aiRouter';
import { WeeklyInsight } from '@/types';
import { Card, CardHeader, CardContent, Button, Badge, Alert, Skeleton, EmptyState } from '@/components/ui/core';

export default function InsightsPage() {
  const router = useRouter();
  const { userProfile, journalEntries, loadUserData } = useNeuroStore();
  const { earnXP } = useGamification();
  const [insights, setInsights] = useState<WeeklyInsight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { loadUserData(); }, [loadUserData]);

  useEffect(() => {
    if (!userProfile) { router.replace('/'); return; }
    if (!userProfile.onboardingComplete) { router.replace('/'); return; }
    setInsights(getWeeklyInsights());
  }, [userProfile, router]);

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <NeuralPulse size={100} />
      </div>
    );
  }

  const hasEnoughEntries = journalEntries.length >= 3;

  async function handleGenerateReport() {
    if (!userProfile) return;
    setLoading(true);
    setError(null);
    try {
      const { data: report } = await routeWeeklyReport(journalEntries, userProfile);
      const todayStr = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      const newInsight: WeeklyInsight = { ...report, weekOf: report.weekOf ?? todayStr };
      saveWeeklyInsight(newInsight);
      setInsights(prev => [newInsight, ...prev]);
      earnXP('weekly_insight_viewed');
    } catch (err: any) {
      setError(err.message || 'Failed to generate weekly report.');
    } finally {
      setLoading(false);
    }
  }

  const latestInsight = insights[0];

  return (
    <div className="min-h-screen pb-28" style={{ background: 'var(--bg)' }}>
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 pt-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#F1F5F9] font-display">AI Insights</h1>
            <p className="text-sm text-[#64748B] mt-1">Comprehensive emotional trend reports powered by Groq AI.</p>
          </div>
          <Button
            onClick={handleGenerateReport}
            disabled={loading || !hasEnoughEntries}
            isLoading={loading}
            leftIcon={<RefreshCw size={14} />}
            size="md"
          >
            {loading ? 'Analyzing...' : 'Generate Report'}
          </Button>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
              <Alert variant="error" title="Generation failed">{error}</Alert>
            </motion.div>
          )}
        </AnimatePresence>

        {!hasEnoughEntries && !latestInsight && (
          <div className="mb-6">
            <Alert variant="warning" title="More entries needed">
              You need at least 3 journal entries to generate a weekly report. Keep writing daily to unlock this feature!
            </Alert>
          </div>
        )}

        {latestInsight ? (
          <div className="flex flex-col gap-6">
            {/* Main Report Card */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="overflow-hidden">
                {/* Gradient top border */}
                <div className="h-1 bg-gradient-to-r from-[#7C3AED] via-[#06B6D4] to-[#10B981]" />
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#7C3AED]/15 flex items-center justify-center">
                      <TrendingUp size={16} className="text-[#A78BFA]" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#F1F5F9] font-display">AI Mental Health Report</h2>
                      <p className="text-[10px] text-[#64748B]">Generated from your journal patterns</p>
                    </div>
                  </div>
                  <Badge variant="primary">
                    <Calendar size={9} />
                    Week of {latestInsight.weekOf}
                  </Badge>
                </CardHeader>
                <CardContent>
                  {/* KPI Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    {[
                      {
                        label: 'Avg Mood',
                        value: `${latestInsight.avgMood}/10`,
                        icon: <ArrowUp size={12} />,
                        color: '#10B981',
                        bg: 'bg-[#10B981]/10',
                      },
                      {
                        label: 'Avg Stress',
                        value: `${latestInsight.avgStress}%`,
                        icon: <AlertTriangle size={12} />,
                        color: '#EF4444',
                        bg: 'bg-[#EF4444]/10',
                      },
                      {
                        label: 'Best Activity',
                        value: latestInsight.bestActivity,
                        icon: <Zap size={12} />,
                        color: '#06B6D4',
                        bg: 'bg-[#06B6D4]/10',
                        small: true,
                      },
                      {
                        label: 'Streak',
                        value: latestInsight.streakHighlight,
                        icon: <BarChart2 size={12} />,
                        color: '#F59E0B',
                        bg: 'bg-[#F59E0B]/10',
                        small: true,
                      },
                    ].map(kpi => (
                      <div
                        key={kpi.label}
                        className="bg-[#12121A] border border-[#2A2A40] rounded-xl p-4 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-[#64748B] font-semibold uppercase tracking-wider">{kpi.label}</span>
                          <span className={`w-5 h-5 rounded-md ${kpi.bg} flex items-center justify-center`} style={{ color: kpi.color }}>
                            {kpi.icon}
                          </span>
                        </div>
                        <p className={`font-bold leading-tight ${kpi.small ? 'text-xs' : 'text-2xl'}`} style={{ color: kpi.color }}>
                          {kpi.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Weekly Synthesis */}
                  <div className="mb-5">
                    <p className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">Weekly Synthesis</p>
                    <div
                      className="relative bg-[#0D0D18] border border-[#2A2A40]/60 rounded-xl p-5"
                    >
                      <div className="absolute left-0 top-3 bottom-3 w-0.5 bg-gradient-to-b from-[#7C3AED] to-[#06B6D4] rounded-full ml-px" />
                      <p className="text-sm text-[#F1F5F9] leading-relaxed pl-4">{latestInsight.narrativeReport}</p>
                    </div>
                  </div>

                  {/* Focus & Triggers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <Target size={12} className="text-[#94A3B8]" />
                        <p className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Next Week's Focus</p>
                      </div>
                      <div className="bg-[#0D0D18] border border-[#2A2A40]/60 rounded-xl p-4 text-sm text-[#F1F5F9] leading-relaxed">
                        {latestInsight.nextWeekFocus}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <AlertTriangle size={12} className="text-[#94A3B8]" />
                        <p className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Top Triggers</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {latestInsight.topTriggers.length > 0 ? (
                          latestInsight.topTriggers.map((t, idx) => (
                            <Badge key={idx} variant="danger">⚠ {t}</Badge>
                          ))
                        ) : (
                          <span className="text-xs text-[#64748B]">No triggers detected. Keep journaling!</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* History */}
            {insights.length > 1 && (
              <Card>
                <CardHeader>
                  <h3 className="text-sm font-bold text-[#F1F5F9]">Report History</h3>
                  <Badge variant="muted">{insights.length - 1} past reports</Badge>
                </CardHeader>
                <CardContent className="flex flex-col gap-2 p-3">
                  {insights.slice(1).map((insight, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-[#12121A] border border-[#2A2A40] rounded-xl">
                      <div>
                        <span className="text-sm font-semibold text-[#F1F5F9]">Insight Report</span>
                        <span className="text-xs text-[#64748B] ml-2">({insight.weekOf})</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1 text-[#10B981] font-semibold">
                          <ArrowUp size={10} /> Mood: {insight.avgMood}
                        </span>
                        <span className="flex items-center gap-1 text-[#EF4444] font-semibold">
                          <ArrowDown size={10} /> Stress: {insight.avgStress}%
                        </span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <EmptyState
            icon="🔮"
            title="No Weekly Reports Yet"
            description="Weekly AI reports analyze your emotional patterns, top stress triggers, and activity habits across multiple journal entries."
            action={
              hasEnoughEntries ? (
                <Button onClick={handleGenerateReport} isLoading={loading} leftIcon={<RefreshCw size={14} />}>
                  Generate My First Report
                </Button>
              ) : (
                <p className="text-xs text-[#64748B]">Write at least 3 journal entries to unlock this feature.</p>
              )
            }
          />
        )}
      </div>
    </div>
  );
}

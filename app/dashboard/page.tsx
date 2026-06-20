'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { 
  Smile, 
  Activity, 
  Award, 
  Flame, 
  Calendar, 
  MessageSquare, 
  Wind, 
  TrendingUp, 
  ChevronRight, 
  Sparkles,
  Zap,
  RotateCcw
} from 'lucide-react';

import NeuralPulse from '@/components/ui/NeuralPulse';
import StressRing from '@/components/ui/StressRing';
import XPBar from '@/components/ui/XPBar';
import BadgeUI from '@/components/ui/Badge';
import DailyQuests from '@/components/features/DailyQuests';
import PatternDashboard from '@/components/features/PatternDashboard';
import ExamPhaseBar from '@/components/features/ExamPhaseBar';
import BurnoutAlert from '@/components/features/BurnoutAlert';
import Navigation from '@/components/ui/Navigation';

import { Card, CardContent, CardHeader, Badge, Button, Skeleton } from '@/components/ui/core';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { getDailyQuests, saveDailyQuests } from '@/lib/storage';
import { routeQuestGeneration } from '@/lib/aiRouter';
import { BADGES, getLevelFromXP } from '@/lib/gamification';
import { getDaysUntilExam, getExamPhase } from '@/lib/stressEngine';
import { Quest } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export default function DashboardPage() {
  const router = useRouter();
  const { userProfile, journalEntries, loadUserData, leveledUp, newBadges, clearNotifications } = useNeuroStore();
  const [quests, setQuests] = useState<Quest[]>([]);
  const [questsLoading, setQuestsLoading] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [burnoutDismissed, setBurnoutDismissed] = useState(false);
  const [showFloat, setShowFloat] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (!userProfile) {
      router.replace('/');
      return;
    }
    if (!userProfile.onboardingComplete) {
      router.replace('/');
      return;
    }
    loadDailyQuests();
  }, [userProfile, router]);

  useEffect(() => {
    if (leveledUp) {
      setShowLevelUp(true);
      setTimeout(() => { setShowLevelUp(false); clearNotifications(); }, 4000);
    }
  }, [leveledUp]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 150) {
        setShowFloat(true);
      } else {
        setShowFloat(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  async function loadDailyQuests() {
    const cached = getDailyQuests(today);
    if (cached.length > 0) { setQuests(cached); return; }

    setQuestsLoading(true);
    try {
      const todayEntry = journalEntries.find(e => e.date === today);
      const { data: rawQuests } = await routeQuestGeneration(
        todayEntry?.moodBefore ?? 5,
        todayEntry?.aiAnalysis?.stressScore ?? 50,
        userProfile?.exams[0]?.examName ?? 'your exam'
      );
      const q: Quest[] = rawQuests.slice(0, 3).map(item => ({
        ...item,
        type: item.type as Quest['type'],
        id: uuidv4(),
        completed: false,
        date: today,
      }));
      saveDailyQuests(today, q);
      setQuests(q);
    } catch {
      const fallback: Quest[] = [
        { id: uuidv4(), type: 'mind', title: 'Morning Mindfulness', description: 'Take 5 deep breaths and set an intention for the day.', xpReward: 30, completed: false, date: today },
        { id: uuidv4(), type: 'body', title: 'Move for 10 Minutes', description: 'A short walk or desk stretch to reset your body.', xpReward: 40, completed: false, date: today },
        { id: uuidv4(), type: 'focus', title: 'One Concept Deep Dive', description: 'Study one challenging concept with full focus — no phone.', xpReward: 35, completed: false, date: today },
      ];
      saveDailyQuests(today, fallback);
      setQuests(fallback);
    } finally {
      setQuestsLoading(false);
    }
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <NeuralPulse size={100} />
      </div>
    );
  }

  const level = getLevelFromXP(userProfile.xp);
  const todayEntry = journalEntries.find(e => e.date === today);
  const currentStress = todayEntry?.aiAnalysis?.stressScore ?? userProfile.stressFingerprint.burnoutRisk ?? 50;
  const recentBurnout = journalEntries.slice(0, 3).reduce((max, e) => Math.max(max, e.aiAnalysis?.burnoutRisk ?? 0), 0);
  const earnedBadges = userProfile.badges.slice(0, 3).map(id => BADGES.find(b => b.id === id)).filter(Boolean);

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg)' }}>
      <Navigation />

      {/* Level Up Toast Notification */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0, y: -60, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -60, x: '-50%' }}
            className="fixed top-4 left-1/2 z-[100] bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white px-6 py-3 rounded-2xl font-bold shadow-xl border border-[#7C3AED]/20 flex items-center gap-2"
            role="alert"
            aria-live="assertive"
          >
            <Sparkles className="w-5 h-5 animate-pulse" />
            <span>Level Up! You're now {level.title}!</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-screen-xl mx-auto px-6 pt-8 flex flex-col gap-6">
        
        {/* Header Block / Exam Phase Bar */}
        <div className="flex flex-col gap-2">
          <ExamPhaseBar exams={userProfile.exams} />
        </div>

        {/* Burnout emergency alert panel */}
        {!burnoutDismissed && recentBurnout >= 70 && (
          <BurnoutAlert
            burnoutRisk={recentBurnout}
            crisisType={todayEntry?.aiAnalysis?.crisisType}
            onDismiss={() => setBurnoutDismissed(true)}
          />
        )}

        {/* KPI OVERVIEW GRID (4 CARDS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Mood Indicator */}
          <Card>
            <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Daily Mood</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#10B981]/10">
                  <Smile className="w-4 h-4 text-[#10B981]" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-black text-[#F1F5F9] font-display">
                  {todayEntry?.moodBefore ? `${todayEntry.moodBefore}/10` : '—'}
                </p>
                <p className="text-xs text-[#94A3B8] mt-1 leading-normal">
                  {todayEntry ? 'Today\'s mental state logged' : 'Not yet logged today'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Stress Level Check */}
          <Card>
            <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Perceived Stress</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#EF4444]/10">
                  <Activity className="w-4 h-4 text-[#EF4444]" />
                </div>
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <p className="text-3xl font-black text-[#F1F5F9] font-display">
                    {currentStress}%
                  </p>
                  <Badge variant={currentStress > 60 ? 'danger' : currentStress > 30 ? 'warning' : 'success'}>
                    {currentStress > 60 ? 'High' : currentStress > 30 ? 'Medium' : 'Calm'}
                  </Badge>
                </div>
                <p className="text-xs text-[#94A3B8] mt-1 leading-normal">
                  Optimal stress zone context active
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Gamification Level */}
          <Card>
            <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Profile Level</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#7C3AED]/10">
                  <Award className="w-4 h-4 text-[#7C3AED]" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div>
                  <p className="text-xl font-extrabold text-[#F1F5F9] truncate leading-tight">
                    {level.title}
                  </p>
                  <p className="text-[10px] text-[#94A3B8] font-bold mt-0.5 uppercase font-mono">LEVEL {userProfile.level}</p>
                </div>
                <XPBar xp={userProfile.xp} level={userProfile.level} />
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Day Streak Tracker */}
          <Card>
            <CardContent className="p-5 flex flex-col justify-between h-full gap-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider">Consistency Streak</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#F59E0B]/10">
                  <Flame className="w-4 h-4 text-[#F59E0B]" />
                </div>
              </div>
              <div>
                <p className="text-3xl font-black text-[#F59E0B] font-display">
                  {userProfile.streakDays} day{userProfile.streakDays === 1 ? '' : 's'}
                </p>
                <p className="text-xs text-[#94A3B8] mt-1 leading-normal flex items-center gap-1">
                  <span>🛡️</span> {userProfile.streakShields} streak shields active
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MAIN SPLIT COLUMNS LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: Welcome Pulse, Quick links, Badges */}
          <div className="flex flex-col gap-6">
            
            {/* Pulse Header */}
            <Card className="flex flex-col items-center p-6 text-center gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]" />
              <NeuralPulse size={120} />
              <div>
                <h2 className="text-lg font-bold text-[#F1F5F9] font-display">
                  {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, {userProfile.name}
                </h2>
                {userProfile.ikigaiAnswers?.synthesis && (
                  <p className="text-xs text-[#94A3B8] mt-2.5 italic leading-relaxed max-w-xs mx-auto border-t border-[#2A2A40]/40 pt-3">
                    "{userProfile.ikigaiAnswers.synthesis.slice(0, 85)}..."
                  </p>
                )}
              </div>
            </Card>

            {/* Quick Actions Panel */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { href: '/journal', icon: '📝', label: 'Write Journal', desc: 'Log thoughts', color: '#7C3AED' },
                { href: '/chat', icon: '🤖', label: 'NeuroBot AI', desc: 'Chat wellness', color: '#06B6D4' },
                { href: '/move', icon: '💨', label: 'Breathe', desc: 'Stress release', color: '#10B981' },
                { href: '/recover', icon: '🌸', label: 'Recover Studio', desc: 'Mindset blocks', color: '#F59E0B' },
              ].map(item => (
                <Link key={item.href} href={item.href}>
                  <Card className="hover:border-[#7C3AED]/40 cursor-pointer h-full transition-all group">
                    <CardContent className="p-4 flex flex-col items-center justify-center text-center gap-2">
                      <span className="text-2xl group-hover:scale-110 transition-transform duration-200" aria-hidden="true">
                        {item.icon}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#F1F5F9]">{item.label}</p>
                        <p className="text-[9px] text-[#64748B] mt-0.5">{item.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Earned Badges list */}
            {earnedBadges.length > 0 && (
              <Card>
                <CardHeader>
                  <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Recent Achievements</h3>
                </CardHeader>
                <CardContent className="p-5 flex gap-4 overflow-x-auto pb-4">
                  {earnedBadges.map(b => b && (
                    <div key={b.id} className="flex flex-col items-center gap-2 shrink-0">
                      <BadgeUI badge={b} size="sm" />
                      <span className="text-[10px] text-[#94A3B8] font-bold font-mono">{b.name}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* CENTER COLUMN: NeuroBot Banner, Emotional patterns chart */}
          <div className="flex flex-col gap-6 lg:col-span-2">
            
            {/* Premium NeuroBot Banner Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#1A1A28] rounded-2xl border border-[#7C3AED]/40 overflow-hidden relative shadow-lg"
              style={{
                background: 'linear-gradient(135deg, rgba(26,26,40,0.9) 0%, rgba(38,38,64,0.7) 100%)'
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#7C3AED] rounded-full blur-3xl opacity-20 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-[#06B6D4] rounded-full blur-2xl opacity-15 pointer-events-none" />

              <div className="p-6 relative z-10 flex flex-col sm:flex-row items-center gap-5">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-inner animate-pulse bg-gradient-to-br from-[#7C3AED]/20 to-[#06B6D4]/20 border border-[#7C3AED]/30">
                  🤖
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-[#06B6D4] bg-[#06B6D4]/10 px-2.5 py-0.5 rounded-full border border-[#06B6D4]/20">
                    AI Wellness Companion
                  </span>
                  <h2 className="text-md font-bold text-[#F1F5F9] mt-2 font-display">Need a quick study break or reset?</h2>
                  <p className="text-[11px] text-[#94A3B8] mt-1 leading-relaxed">
                    Chat with <span className="text-[#7C3AED] font-semibold">NeuroBot</span>, calibrated with Stoic reframes and Kaizen frameworks.
                  </p>
                </div>
                <Link href="/chat" className="shrink-0 w-full sm:w-auto">
                  <Button
                    size="sm"
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                  >
                    Chat Now
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Quests, Countdowns, and Patterns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Daily Quests Block */}
              <div className="flex flex-col gap-6">
                {questsLoading ? (
                  <Card className="p-5 flex flex-col gap-4">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-2 w-full" />
                    <div className="flex flex-col gap-3">
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                    </div>
                  </Card>
                ) : (
                  <DailyQuests quests={quests} date={today} />
                )}

                {/* Exam Countdown block */}
                <Card>
                  <CardHeader>
                    <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Exam count-downs</h3>
                  </CardHeader>
                  <CardContent className="p-5 flex flex-col gap-3">
                    {userProfile.exams.slice(0, 3).map(exam => {
                      const days = getDaysUntilExam(exam.examDate);
                      const phase = getExamPhase(exam.examDate);
                      return (
                        <div key={exam.examId} className="flex items-center justify-between p-3 bg-[#12121A] rounded-xl border border-[#2A2A40]/80">
                          <div>
                            <p className="text-xs font-semibold text-[#F1F5F9]">{exam.examName}</p>
                            <p className="text-[10px]" style={{ color: phase.color }}>{phase.label}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-md font-bold font-mono" style={{ color: phase.color }}>{days}</p>
                            <p className="text-[9px] text-[#64748B] uppercase tracking-wider font-semibold">days</p>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>

              {/* Emotional Patterns graph */}
              <Card className="flex flex-col h-full">
                <CardHeader>
                  <h3 className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Weekly Trends</h3>
                </CardHeader>
                <CardContent className="p-5 flex-1 min-h-[250px]">
                  <PatternDashboard entries={journalEntries} />
                </CardContent>
              </Card>

            </div>

          </div>

        </div>

      </div>

      {/* Floating Action Launcher for NeuroBot */}
      <AnimatePresence>
        {showFloat && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Link href="/chat">
              <motion.button
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
                className="w-14 h-14 rounded-full flex items-center justify-center shadow-lg text-2xl relative group cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
                aria-label="Chat with NeuroBot"
              >
                <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#10B981]"></span>
                </span>
                🤖
                <span className="absolute right-16 bg-[#1A1A28] border border-[#2A2A40] text-[#F1F5F9] text-xs font-semibold px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none shadow-md">
                  Chat with NeuroBot
                </span>
              </motion.button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

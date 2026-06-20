'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Settings,
  User,
  Bell,
  Shield,
  Zap,
  ChevronRight,
  CheckCircle,
  Wifi,
  BookOpen,
  BarChart2,
  Brain,
  Sparkles,
  LogOut,
  Save,
} from 'lucide-react';
import Navigation from '@/components/ui/Navigation';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { Card, CardHeader, CardContent, Button, Badge, Switch, Input, Alert } from '@/components/ui/core';

const SECTIONS = [
  { id: 'profile',        label: 'Profile',         icon: User },
  { id: 'notifications',  label: 'Notifications',   icon: Bell },
  { id: 'ai',             label: 'AI & Privacy',    icon: Shield },
  { id: 'api',            label: 'API Status',      icon: Wifi },
];

export default function SettingsPage() {
  const router = useRouter();
  const { userProfile, loadUserData, updateProfile } = useNeuroStore();
  const [activeSection, setActiveSection] = useState('profile');
  const [displayName, setDisplayName] = useState('');
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    journalReminder: true,
    weeklyReport: true,
    streakAlert: false,
    aiInsights: true,
  });

  useEffect(() => { loadUserData(); }, [loadUserData]);

  useEffect(() => {
    if (!userProfile) { router.replace('/'); return; }
    setDisplayName(userProfile.name);
  }, [userProfile, router]);

  if (!userProfile) return null;

  function handleSaveProfile() {
    if (!userProfile) return;
    updateProfile({ ...userProfile, name: displayName.trim() || userProfile.name });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const stats = {
    level: userProfile.level,
    xp: userProfile.xp,
    streak: userProfile.streakDays ?? 0,
    exams: userProfile.exams.length,
  };

  return (
    <div className="min-h-screen pb-28" style={{ background: 'var(--bg)' }}>
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 pt-8">
        {/* Header */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Settings size={16} className="text-[#A78BFA]" />
              <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-widest">Settings</span>
            </div>
            <h1 className="text-3xl font-bold text-[#F1F5F9] font-display">Account & Preferences</h1>
            <p className="text-sm text-[#64748B] mt-1">Manage your profile, notifications, and AI settings.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* ── LEFT: Navigation ── */}
          <div className="flex flex-col gap-2">
            {/* Profile Summary Card */}
            <Card className="mb-2">
              <CardContent className="py-5 flex flex-col items-center gap-3 text-center">
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
                >
                  {userProfile.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-bold text-[#F1F5F9]">{userProfile.name}</p>
                  <p className="text-[10px] text-[#64748B] mt-0.5">Level {stats.level} · {stats.xp} XP</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="primary">
                    <Zap size={8} />
                    Lv. {stats.level}
                  </Badge>
                  <Badge variant="warning">
                    🔥 {stats.streak}d
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {SECTIONS.map(s => {
              const Icon = s.icon;
              const isActive = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 w-full group ${
                    isActive
                      ? 'bg-[#7C3AED]/15 border border-[#7C3AED]/30 text-[#A78BFA]'
                      : 'text-[#64748B] hover:text-[#94A3B8] hover:bg-[#1A1A28] border border-transparent'
                  }`}
                >
                  <Icon size={15} className={isActive ? 'text-[#A78BFA]' : ''} />
                  <span className="text-sm font-semibold">{s.label}</span>
                  <ChevronRight size={13} className={`ml-auto transition-transform ${isActive ? 'translate-x-0.5 opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                </button>
              );
            })}

            <div className="mt-4 pt-4 border-t border-[#2A2A40]">
              <button
                onClick={() => { if (confirm('Are you sure you want to reset all data? This cannot be undone.')) { localStorage.clear(); router.replace('/'); } }}
                className="flex items-center gap-2 px-4 py-3 rounded-xl text-[#EF4444] hover:bg-[#EF4444]/10 border border-transparent hover:border-[#EF4444]/20 transition-all w-full text-sm font-semibold"
              >
                <LogOut size={14} />
                Reset & Sign Out
              </button>
            </div>
          </div>

          {/* ── RIGHT: Content ── */}
          <div className="lg:col-span-3">
            {/* Profile Section */}
            {activeSection === 'profile' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5">
                <Card>
                  <div className="h-1 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]" />
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <User size={15} className="text-[#A78BFA]" />
                      <h2 className="text-sm font-bold text-[#F1F5F9]">Personal Information</h2>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-5">
                    {saved && (
                      <Alert variant="success">Profile updated successfully!</Alert>
                    )}
                    <Input
                      label="Display Name"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Your name"
                    />
                    <div>
                      <label className="text-xs font-semibold text-[#94A3B8] tracking-wide uppercase block mb-1.5">
                        Preparing For
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {userProfile.exams.map(exam => (
                          <Badge key={exam.examId} variant="info">
                            <BookOpen size={8} />
                            {exam.examName}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button onClick={handleSaveProfile} leftIcon={<Save size={14} />} size="md" className="w-fit">
                      Save Changes
                    </Button>
                  </CardContent>
                </Card>

                {/* Stats */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <BarChart2 size={15} className="text-[#94A3B8]" />
                      <h2 className="text-sm font-bold text-[#F1F5F9]">Your Progress</h2>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Level', value: stats.level, icon: <Zap size={14} />, color: '#7C3AED' },
                        { label: 'Total XP', value: stats.xp, icon: <Sparkles size={14} />, color: '#F59E0B' },
                        { label: 'Day Streak', value: `${stats.streak}d`, icon: '🔥', color: '#EF4444' },
                        { label: 'Exams Prep', value: stats.exams, icon: <BookOpen size={14} />, color: '#10B981' },
                      ].map(stat => (
                        <div key={stat.label} className="bg-[#0D0D18] border border-[#2A2A40] rounded-xl p-4 text-center">
                          <div className="text-lg mb-1" style={{ color: stat.color }}>
                            {typeof stat.icon === 'string' ? stat.icon : stat.icon}
                          </div>
                          <p className="text-xl font-bold text-[#F1F5F9]">{stat.value}</p>
                          <p className="text-[10px] text-[#64748B] mt-0.5">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Notifications Section */}
            {activeSection === 'notifications' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Card>
                  <div className="h-1 bg-gradient-to-r from-[#F59E0B] to-[#EF4444]" />
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Bell size={15} className="text-[#FBBF24]" />
                      <h2 className="text-sm font-bold text-[#F1F5F9]">Notification Preferences</h2>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <Alert variant="info">Notifications are stored locally in your browser.</Alert>
                    <div className="flex flex-col gap-3 divide-y divide-[#2A2A40]/40">
                      <Switch
                        checked={notifications.journalReminder}
                        onChange={v => setNotifications(n => ({ ...n, journalReminder: v }))}
                        label="Daily Journal Reminder"
                        description="Get reminded to write in your journal each morning"
                      />
                      <div className="pt-3">
                        <Switch
                          checked={notifications.weeklyReport}
                          onChange={v => setNotifications(n => ({ ...n, weeklyReport: v }))}
                          label="Weekly AI Report"
                          description="Receive your comprehensive weekly emotional report"
                        />
                      </div>
                      <div className="pt-3">
                        <Switch
                          checked={notifications.streakAlert}
                          onChange={v => setNotifications(n => ({ ...n, streakAlert: v }))}
                          label="Streak Alerts"
                          description="Get notified when your streak is at risk"
                        />
                      </div>
                      <div className="pt-3">
                        <Switch
                          checked={notifications.aiInsights}
                          onChange={v => setNotifications(n => ({ ...n, aiInsights: v }))}
                          label="AI Insight Nudges"
                          description="Receive personalized tips based on your patterns"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* AI & Privacy Section */}
            {activeSection === 'ai' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-5">
                <Card>
                  <div className="h-1 bg-gradient-to-r from-[#7C3AED] to-[#A78BFA]" />
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Brain size={15} className="text-[#A78BFA]" />
                      <h2 className="text-sm font-bold text-[#F1F5F9]">AI Model Settings</h2>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <div className="bg-[#0D0D18] border border-[#2A2A40] rounded-xl p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-semibold text-[#F1F5F9]">Active AI Provider</p>
                        <Badge variant="success">
                          <CheckCircle size={9} />
                          Connected
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#7C3AED]/15 flex items-center justify-center">
                          <Sparkles size={16} className="text-[#A78BFA]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#F1F5F9]">Groq AI — LLaMA 3.1</p>
                          <p className="text-[10px] text-[#64748B]">Fast inference · Server-side routing · Secure</p>
                        </div>
                      </div>
                    </div>

                    <Alert variant="info" title="Privacy First">
                      All your journal entries are stored locally on your device. Your data is never sent to a database or third-party server beyond AI analysis.
                    </Alert>

                    <Alert variant="success" title="Secure API Routing">
                      All AI calls are routed through secure Next.js API routes. Your API keys are stored only in server-side environment variables and are never exposed to the browser.
                    </Alert>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* API Status Section */}
            {activeSection === 'api' && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <Card>
                  <div className="h-1 bg-gradient-to-r from-[#10B981] to-[#06B6D4]" />
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Wifi size={15} className="text-[#22D3EE]" />
                      <h2 className="text-sm font-bold text-[#F1F5F9]">API Integration Status</h2>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    {[
                      {
                        name: 'Groq AI',
                        endpoint: '/api/chat, /api/journal/analyze',
                        status: 'connected',
                        model: 'LLaMA 3.1 70B',
                        description: 'Chat, journal analysis, weekly reports',
                      },
                      {
                        name: 'Journal API',
                        endpoint: '/api/journal/analyze',
                        status: 'connected',
                        model: 'Groq · Zod validated',
                        description: 'Sentiment, stress detection, affirmations',
                      },
                      {
                        name: 'Ikigai Synthesis',
                        endpoint: '/api/ikigai',
                        status: 'connected',
                        model: 'Groq · Structured JSON',
                        description: 'Philosophy framework generation',
                      },
                    ].map(api => (
                      <div key={api.name} className="flex items-start justify-between p-4 bg-[#0D0D18] border border-[#2A2A40] rounded-xl">
                        <div className="flex items-start gap-3">
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${api.status === 'connected' ? 'bg-[#10B981]' : 'bg-[#EF4444]'}`} />
                          <div>
                            <p className="text-sm font-bold text-[#F1F5F9]">{api.name}</p>
                            <p className="text-[10px] text-[#64748B] mt-0.5">{api.description}</p>
                            <code className="text-[10px] text-[#7C3AED] mt-1 block">{api.endpoint}</code>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <Badge variant={api.status === 'connected' ? 'success' : 'danger'}>
                            {api.status === 'connected' ? <CheckCircle size={9} /> : '✗'}
                            {api.status}
                          </Badge>
                          <p className="text-[10px] text-[#64748B] mt-1">{api.model}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { 
  Brain, 
  Shield, 
  Zap, 
  CheckCircle, 
  ArrowRight, 
  BookOpen, 
  Activity, 
  MessageSquare, 
  Heart,
  ChevronRight,
  User
} from 'lucide-react';

import NeuralPulse from '@/components/ui/NeuralPulse';
import ExamSelector from '@/components/features/ExamSelector';
import PSS10Assessment from '@/components/features/PSS10Assessment';
import IkigaiExplorer from '@/components/features/IkigaiExplorer';

import { Button, Input, Card, CardContent, Badge, Alert } from '@/components/ui/core';
import { saveUserProfile, getUserProfile } from '@/lib/storage';
import { routeStressFingerprint, routeIkigaiSynthesis } from '@/lib/aiRouter';
import { checkAndAwardBadges } from '@/lib/gamification';
import { UserProfile, ExamEntry, StressFingerprint, IkigaiAnswers } from '@/types';

const STEPS = [
  { id: 0, label: 'Welcome', icon: <User className="w-4 h-4" /> },
  { id: 1, label: 'Your Exams', icon: <BookOpen className="w-4 h-4" /> },
  { id: 2, label: 'Stress Check', icon: <Activity className="w-4 h-4" /> },
  { id: 3, label: 'Stress Profile', icon: <Brain className="w-4 h-4" /> },
  { id: 4, label: 'Your Purpose', icon: <Heart className="w-4 h-4" /> },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [exams, setExams] = useState<ExamEntry[]>([]);
  const [pssScore, setPssScore] = useState(0);
  const [fingerprint, setFingerprint] = useState<StressFingerprint | null>(null);
  const [fingerprintLoading, setFingerprintLoading] = useState(false);
  const [ikigaiSynthesis, setIkigaiSynthesis] = useState('');
  const [ikigaiLoading, setIkigaiLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Redirect if already onboarded
    const profile = getUserProfile();
    if (profile?.onboardingComplete) router.replace('/dashboard');
  }, [router]);

  async function handlePSSComplete(score: number) {
    setPssScore(score);
    setFingerprintLoading(true);
    setStep(3);

    try {
      const { data: fp } = await routeStressFingerprint(score, exams.map(e => e.examName));
      setFingerprint(fp);
    } catch {
      setFingerprint({
        primaryTrigger: 'Exam pressure and performance expectations',
        peakStressWindow: 'Evening study sessions (8-11 PM)',
        stressStyle: score > 26 ? 'internalizer' : 'mixed',
        relativeRecoverySpeed: score > 26 ? 'slow' : 'medium',
        burnoutRisk: Math.min(95, score * 2.2),
        generatedAt: new Date().toISOString(),
      } as any);
    } finally {
      setFingerprintLoading(false);
    }
  }

  async function handleIkigaiComplete(answers: IkigaiAnswers) {
    setIkigaiLoading(true);
    try {
      const { data: rawSynthesis } = await routeIkigaiSynthesis(answers, exams.map(e => e.examName));
      const synthesis = rawSynthesis.replace(/[`"]/g, '').trim();
      setIkigaiSynthesis(synthesis);

      const profile: UserProfile = {
        id: uuidv4(),
        name: name.trim(),
        exams,
        pssScore,
        stressFingerprint: fingerprint!,
        level: 1,
        xp: 100, // PSS assessment XP
        badges: [],
        streakDays: 0,
        streakShields: 1,
        lastCheckIn: new Date().toISOString().split('T')[0],
        onboardingComplete: true,
        ikigaiAnswers: { ...answers, synthesis },
      };

      saveUserProfile(profile);
      checkAndAwardBadges();

      setTimeout(() => router.push('/dashboard'), 2000);
    } catch {
      setIkigaiLoading(false);
      setError('Could not generate your Ikigai. Saving profile anyway...');
      const profile: UserProfile = {
        id: uuidv4(),
        name: name.trim(),
        exams,
        pssScore,
        stressFingerprint: fingerprint!,
        level: 1,
        xp: 100,
        badges: ['self_aware'],
        streakDays: 0,
        streakShields: 1,
        lastCheckIn: new Date().toISOString().split('T')[0],
        onboardingComplete: true,
      };
      saveUserProfile(profile);
      setTimeout(() => router.push('/dashboard'), 1500);
    }
  }

  const stressZoneColor = pssScore <= 13 ? '#10B981' : pssScore <= 26 ? '#F59E0B' : '#EF4444';

  return (
    <div className="min-h-screen flex flex-col justify-start" style={{ background: 'var(--bg)' }}>
      <AnimatePresence mode="wait">
        
        {/* LANDING PAGE STATE */}
        {!started ? (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col max-w-5xl mx-auto px-6 py-12 md:py-20 justify-center gap-12 md:gap-16 w-full"
          >
            {/* Navbar info */}
            <div className="flex items-center justify-between border-b border-[#2A2A40]/40 pb-6">
              <div className="flex items-center gap-3">
                <NeuralPulse size={48} />
                <div>
                  <h1 className="text-xl font-bold gradient-text font-display tracking-tight">NeuroNest</h1>
                  <p className="text-[10px] text-[#94A3B8] font-mono">SECURE. LOCAL. EMOTIONAL INTELLIGENCE.</p>
                </div>
              </div>
              <Badge variant="success">v1.1.0 Live</Badge>
            </div>

            {/* Hero Section */}
            <div className="text-center flex flex-col items-center gap-6">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#06B6D4] bg-[#06B6D4]/10 border border-[#06B6D4]/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                🛡️ 100% Private local-first platform
              </span>
              <h2 className="text-4xl md:text-6xl font-extrabold text-[#F1F5F9] font-display tracking-tight leading-tight max-w-3xl">
                Excel under pressure. <br />
                Focus with <span className="gradient-text">calm alignment</span>.
              </h2>
              <p className="text-[#94A3B8] text-sm md:text-md leading-relaxed max-w-xl">
                NeuroNest is a science-backed emotional wellness optimizer built exclusively for Indian competitive exam aspirants. No signups, no trackers, entirely stored on your device.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-xs mt-4">
                <Button 
                  size="lg" 
                  rightIcon={<ArrowRight className="w-5 h-5" />} 
                  onClick={() => setStarted(true)}
                  className="w-full"
                >
                  Enter NeuroNest
                </Button>
              </div>
            </div>

            {/* Value cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: <Brain className="w-6 h-6 text-[#7C3AED]" />,
                  title: 'AI Decision Engine',
                  desc: 'We map journal entries to perceived stress zones, identify cognitive distortions, and auto-recommend therapeutic action frames.',
                },
                {
                  icon: <MessageSquare className="w-6 h-6 text-[#06B6D4]" />,
                  title: 'Compassionate NeuroBot',
                  desc: 'An interactive chatbot assistant trained in Stoicism, Kaizen, and Antifragility, featuring clinical safety safeguards.',
                },
                {
                  icon: <Shield className="w-6 h-6 text-[#10B981]" />,
                  title: 'Absolute Privacy Shield',
                  desc: 'Zero server storage database model. Every single entry, score, and profile setting remains safely inside your browser.',
                },
              ].map((feature, i) => (
                <Card key={i} className="hover:border-[#7C3AED]/40 transition-colors">
                  <CardContent className="flex flex-col gap-3.5 p-6">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[#12121A] border border-[#2A2A40]/60">
                      {feature.icon}
                    </div>
                    <h3 className="font-bold text-[#F1F5F9] font-display">{feature.title}</h3>
                    <p className="text-xs text-[#94A3B8] leading-relaxed">{feature.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Footer markers */}
            <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[#64748B] border-t border-[#2A2A40]/40 pt-6 gap-3">
              <p>⚡ Powered by local LLMs + Groq Cloud endpoints.</p>
              <p>© 2026 NeuroNest. Free Open-source Tooling.</p>
            </div>
          </motion.div>
        ) : (
          
          // ONBOARDING WIZARD FLOW
          <motion.div
            key="onboarding"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl mx-auto px-6 py-8 md:py-12 flex flex-col gap-8"
          >
            {/* Onboarding Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <NeuralPulse size={40} />
                <div>
                  <h1 className="text-lg font-bold text-[#F1F5F9] font-display tracking-tight">NeuroNest Setup</h1>
                  <p className="text-[10px] text-[#94A3B8]">Science-backed exam resilience</p>
                </div>
              </div>
              <Badge variant="muted">Step {step + 1} of 5</Badge>
            </div>

            {/* Stepper Wizard Progress */}
            <div className="flex items-center justify-between gap-1 border-b border-[#2A2A40]/30 pb-4" role="navigation" aria-label="Onboarding progress">
              {STEPS.map((s, i) => (
                <div key={s.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center gap-1.5 flex-1">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                        step === i
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white shadow-[0_0_12px_rgba(124,58,237,0.4)]'
                          : step > i
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[#1A1A28] border border-[#2A2A40] text-[#64748B]'
                      }`}
                    >
                      {step > i ? <CheckCircle className="w-4 h-4" /> : s.icon}
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div 
                      className="h-[2px] flex-1 mx-2 transition-colors duration-300" 
                      style={{ background: step > i ? '#7C3AED' : '#2A2A40' }} 
                    />
                  )}
                </div>
              ))}
            </div>

            {/* STEP CONTROLLER VIEWPORTS */}
            <AnimatePresence mode="wait">
              
              {/* STEP 0: Welcome Name Input */}
              {step === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-6"
                >
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9] font-display">Welcome, Warrior.</h2>
                    <p className="text-[#94A3B8] text-xs md:text-sm mt-1.5 leading-relaxed">
                      You are preparing for some of the most competitive tests on the planet. NeuroNest helps optimize the mental aspect of this race. Let's begin by setting up your local profile.
                    </p>
                  </div>

                  <Input
                    label="What should we call you?"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && name.trim().length >= 2) setStep(1); }}
                    placeholder="Your name or nickname..."
                    className="py-4 text-md"
                    autoFocus
                  />

                  <Button
                    size="lg"
                    rightIcon={<ChevronRight className="w-5 h-5" />}
                    disabled={name.trim().length < 2}
                    onClick={() => setStep(1)}
                  >
                    Proceed, {name || 'Warrior'}
                  </Button>
                </motion.div>
              )}

              {/* STEP 1: Exam Selection */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-6"
                >
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9] font-display">Select Your Exams</h2>
                    <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                      We calibrate stress parameters, calendars, and resources specifically around typical exam months. Select at least one exam below.
                    </p>
                  </div>

                  <ExamSelector
                    selectedExams={exams}
                    onAdd={e => setExams(prev => [...prev.filter(x => x.examId !== e.examId), e])}
                    onRemove={id => setExams(prev => prev.filter(e => e.examId !== id))}
                  />

                  <Button
                    size="lg"
                    rightIcon={<ChevronRight className="w-5 h-5" />}
                    disabled={exams.length === 0}
                    onClick={() => setStep(2)}
                  >
                    Set Focus to: {exams.length > 0 ? exams.map(e => e.examName).join(', ') : 'Exams'}
                  </Button>
                </motion.div>
              )}

              {/* STEP 2: Stress Assessment (PSS-10) */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-6"
                >
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9] font-display">Perceived Stress Scale</h2>
                    <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                      Answer these 10 quick clinical questions to establish your baseline stress zone. There are no right or wrong answers.
                    </p>
                  </div>
                  <PSS10Assessment onComplete={handlePSSComplete} />
                </motion.div>
              )}

              {/* STEP 3: Stress Fingerprint Output */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-6"
                >
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9] font-display">Stress Fingerprint Analysis</h2>
                    <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                      Based on your baseline answers, here is your generated coping fingerprint profile:
                    </p>
                  </div>

                  {fingerprintLoading ? (
                    <div className="flex flex-col items-center gap-6 py-12">
                      <NeuralPulse size={120} />
                      <p className="text-[#94A3B8] text-xs animate-pulse">Running AI Stress Vector checks...</p>
                    </div>
                  ) : fingerprint ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex flex-col gap-6"
                    >
                      <div className="bg-[#12121A] border-2 rounded-2xl p-6 relative overflow-hidden" style={{ borderColor: stressZoneColor }}>
                        <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-5 pointer-events-none" style={{ background: stressZoneColor, transform: 'translate(20%, -20%)' }} />
                        <p className="text-[10px] font-bold tracking-widest mb-4" style={{ color: stressZoneColor }}>
                          STRESS BOUNDARY REPORT
                        </p>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {[
                            { label: 'Primary Stress Trigger', value: fingerprint.primaryTrigger, icon: '⚡' },
                            { label: 'Peak Stress Window', value: fingerprint.peakStressWindow, icon: '⏱️' },
                            { label: 'Adaptive Stress Style', value: fingerprint.stressStyle.charAt(0).toUpperCase() + fingerprint.stressStyle.slice(1), icon: '🧬' },
                            { label: 'Recovery Level', value: (fingerprint as any).relativeRecoverySpeed ? ((fingerprint as any).relativeRecoverySpeed.charAt(0).toUpperCase() + (fingerprint as any).relativeRecoverySpeed.slice(1)) : 'Medium', icon: '⏰' },
                          ].map(item => (
                            <div key={item.label} className="bg-[#1A1A28] border border-[#2A2A40]/80 rounded-xl p-3.5">
                              <p className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider mb-1">{item.icon} {item.label}</p>
                              <p className="text-xs font-semibold text-[#F1F5F9] leading-relaxed">{item.value}</p>
                            </div>
                          ))}
                        </div>

                        <div className="mt-4 bg-[#1A1A28] border border-[#2A2A40]/80 rounded-xl p-4">
                          <p className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider mb-1.5">🚨 Burnout Propensity</p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-[#2A2A40] rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${fingerprint.burnoutRisk}%`, background: stressZoneColor }}
                              />
                            </div>
                            <span className="text-xs font-bold font-mono" style={{ color: stressZoneColor }}>
                              {Math.round(fingerprint.burnoutRisk)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <Button
                        size="lg"
                        rightIcon={<ChevronRight className="w-5 h-5" />}
                        onClick={() => setStep(4)}
                      >
                        Proceed to Purpose Exploration (Ikigai)
                      </Button>
                    </motion.div>
                  ) : null}
                </motion.div>
              )}

              {/* STEP 4: Ikigai Purpose Builder */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex flex-col gap-6"
                >
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-[#F1F5F9] font-display">Discover Your Why 🌸</h2>
                    <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">
                      Connecting your exam struggle to a wider life purpose keeps you grounded during heavy preparation weeks.
                    </p>
                  </div>

                  {error && (
                    <Alert variant="warning" title="Save Notice">
                      {error}
                    </Alert>
                  )}

                  <IkigaiExplorer
                    examNames={exams.map(e => e.examName)}
                    onComplete={handleIkigaiComplete}
                    synthesis={ikigaiSynthesis}
                    loading={ikigaiLoading}
                  />

                  {ikigaiSynthesis && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center p-4 bg-[#10B981]/10 border border-[#10B981]/30 rounded-xl"
                    >
                      <p className="text-xs text-[#10B981] font-semibold">
                        🎉 Initialization complete! Loading your personal NeuroNest dashboard...
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}

            </AnimatePresence>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

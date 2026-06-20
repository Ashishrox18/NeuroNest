'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Sparkles,
  Save,
  Brain,
  ChevronRight,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  Smile,
  Zap,
  Moon,
} from 'lucide-react';
import Navigation from '@/components/ui/Navigation';
import MoodEmoji from '@/components/ui/MoodEmoji';
import JournalAnalyzer from '@/components/features/JournalAnalyzer';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { useJournal } from '@/hooks/useJournal';
import { Card, CardHeader, CardContent, Button, Badge, Skeleton } from '@/components/ui/core';
import { JournalEntry } from '@/types';

export default function JournalPage() {
  const router = useRouter();
  const { userProfile, loadUserData } = useNeuroStore();
  const { journalEntries, analyzing, analysisError, createEntry, analyzeEntry } = useJournal();

  const [text, setText] = useState('');
  const [mood, setMood] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [sleep, setSleep] = useState(7);
  const [currentEntry, setCurrentEntry] = useState<JournalEntry | null>(null);
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<JournalEntry | null>(null);
  const [saved, setSaved] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const todayEntry = journalEntries.find(e => e.date === today);
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  const progressPct = Math.min((wordCount / 20) * 100, 100);
  const canAnalyze = wordCount >= 20;

  useEffect(() => { loadUserData(); }, [loadUserData]);

  useEffect(() => {
    if (!userProfile) { router.replace('/'); return; }
    if (todayEntry) {
      setCurrentEntry(todayEntry);
      setText(todayEntry.text);
      setMood(todayEntry.moodBefore);
      setEnergy(todayEntry.energyLevel);
      setSleep(todayEntry.sleepHours);
    }
  }, [userProfile, todayEntry]);

  async function handleSaveAndAnalyze() {
    let entry = currentEntry;
    if (!entry || entry.text !== text) {
      entry = createEntry({ text, moodBefore: mood, energyLevel: energy, sleepHours: sleep });
      setCurrentEntry(entry);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    if (canAnalyze) {
      const updated = await analyzeEntry(entry);
      if (updated) setCurrentEntry(updated);
    }
  }

  const displayEntry = selectedHistoryEntry ?? currentEntry;
  const hasAnalysis = displayEntry?.aiAnalysis != null;

  if (!userProfile) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="flex flex-col items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-2xl" />
        <Skeleton className="w-32 h-3 rounded-full" />
      </div>
    </div>
  );

  const dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen pb-28" style={{ background: 'var(--bg)' }}>
      <Navigation />

      <div className="max-w-screen-xl mx-auto px-4 pt-8">
        {/* ── Page Header ── */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-widest">{dateStr}</span>
            </div>
            <h1 className="text-3xl font-bold text-[#F1F5F9] font-display">Daily Journal</h1>
            <p className="text-sm text-[#64748B] mt-1">Write freely — NeuroNest AI will find patterns you might miss.</p>
          </div>
          {todayEntry && (
            <Badge variant="success">
              <CheckCircle size={10} />
              Today logged
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ── LEFT: Entry Form ── */}
          <div className="flex flex-col gap-5">

            {/* Well-being Metrics */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#7C3AED]/15 flex items-center justify-center">
                    <Sparkles size={14} className="text-[#A78BFA]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#F1F5F9]">How are you right now?</h2>
                    <p className="text-[10px] text-[#64748B]">Check in with your body and mind</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                {/* Mood */}
                <div>
                  <div className="flex items-center gap-1.5 mb-3">
                    <Smile size={12} className="text-[#94A3B8]" />
                    <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">Mood</span>
                  </div>
                  <MoodEmoji value={mood} onChange={setMood} label="Mood" />
                </div>

                {/* Energy */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Zap size={12} className="text-[#94A3B8]" />
                      <label htmlFor="energy-slider" className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">
                        Energy Level
                      </label>
                    </div>
                    <span className="text-sm font-bold text-[#F1F5F9]">{energy}/10</span>
                  </div>
                  <div className="relative">
                    <input
                      id="energy-slider"
                      type="range" min={1} max={10} value={energy}
                      onChange={e => setEnergy(Number(e.target.value))}
                      className="w-full h-2 appearance-none rounded-full outline-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #7C3AED ${(energy - 1) / 9 * 100}%, #2A2A40 ${(energy - 1) / 9 * 100}%)`
                      }}
                      aria-label="Energy level" aria-valuenow={energy} aria-valuemin={1} aria-valuemax={10}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-[#64748B] mt-1">
                    <span>Exhausted</span><span>Energized</span>
                  </div>
                </div>

                {/* Sleep */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Moon size={12} className="text-[#94A3B8]" />
                      <label htmlFor="sleep-slider" className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wide">
                        Sleep Last Night
                      </label>
                    </div>
                    <span className="text-sm font-bold text-[#F1F5F9]">{sleep} hrs</span>
                  </div>
                  <input
                    id="sleep-slider"
                    type="range" min={0} max={12} step={0.5} value={sleep}
                    onChange={e => setSleep(Number(e.target.value))}
                    className="w-full h-2 appearance-none rounded-full outline-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, #06B6D4 ${sleep / 12 * 100}%, #2A2A40 ${sleep / 12 * 100}%)`
                    }}
                    aria-label="Sleep hours" aria-valuenow={sleep} aria-valuemin={0} aria-valuemax={12}
                  />
                  <div className="flex justify-between text-[10px] text-[#64748B] mt-1">
                    <span>None</span><span>12 hrs</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Journal Text */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#06B6D4]/15 flex items-center justify-center">
                    <BookOpen size={14} className="text-[#22D3EE]" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-[#F1F5F9]">Write freely</h2>
                    <p className="text-[10px] text-[#64748B]">No filter needed — just pour it out</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold tabular-nums transition-colors ${canAnalyze ? 'text-[#10B981]' : 'text-[#64748B]'}`}>
                    {wordCount} words
                  </span>
                  {!canAnalyze && (
                    <span className="text-[10px] text-[#64748B]">({20 - wordCount} more for AI)</span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {/* Word count progress bar */}
                {!canAnalyze && wordCount > 0 && (
                  <div className="h-1 rounded-full bg-[#2A2A40] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]"
                      initial={{ width: 0 }}
                      animate={{ width: `${progressPct}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                )}

                <textarea
                  id="journal-text"
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="How did today go? What's weighing on you? What went well? Don't filter — just write..."
                  rows={9}
                  className="w-full bg-[#0D0D18] border border-[#2A2A40] rounded-xl p-4 text-sm text-[#F1F5F9] placeholder-[#3A3A55] focus:outline-none focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED]/30 resize-none leading-relaxed transition-all"
                  aria-label="Journal entry text"
                  aria-multiline="true"
                  aria-required="true"
                />

                <AnimatePresence>
                  {analysisError && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      role="alert"
                      className="flex items-start gap-2 bg-[#EF4444]/10 border border-[#EF4444]/25 rounded-xl p-3 text-sm text-[#F87171]"
                    >
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      {analysisError}
                    </motion.div>
                  )}
                  {saved && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="flex items-center gap-2 bg-[#10B981]/10 border border-[#10B981]/25 rounded-xl p-3 text-sm text-[#34D399]"
                    >
                      <CheckCircle size={14} />
                      Entry saved!
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button
                  onClick={handleSaveAndAnalyze}
                  disabled={!text.trim() || analyzing}
                  isLoading={analyzing}
                  size="lg"
                  className="w-full"
                  aria-label="Save and analyze journal entry"
                  aria-busy={analyzing}
                  leftIcon={canAnalyze ? <Brain size={16} /> : <Save size={16} />}
                >
                  {analyzing
                    ? 'Analyzing with AI...'
                    : canAnalyze
                    ? 'Analyze with NeuroNest AI'
                    : 'Save Journal'}
                </Button>
              </CardContent>
            </Card>

            {/* History */}
            {journalEntries.length > 1 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Calendar size={15} className="text-[#94A3B8]" />
                    <h2 className="text-sm font-bold text-[#F1F5F9]">Recent Entries</h2>
                  </div>
                  <Badge variant="muted">{journalEntries.length}</Badge>
                </CardHeader>
                <CardContent className="p-3 flex flex-col gap-1.5">
                  {journalEntries.slice(0, 7).map(e => (
                    <button
                      key={e.id}
                      onClick={() => setSelectedHistoryEntry(selectedHistoryEntry?.id === e.id ? null : e)}
                      className={`flex items-center justify-between p-3 rounded-xl text-left transition-all group w-full ${
                        selectedHistoryEntry?.id === e.id
                          ? 'bg-[#7C3AED]/15 border border-[#7C3AED]/30'
                          : 'hover:bg-[#1F1F30] border border-transparent'
                      }`}
                      aria-pressed={selectedHistoryEntry?.id === e.id}
                      aria-label={`Journal entry from ${e.date}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#12121A] border border-[#2A2A40] flex items-center justify-center text-sm shrink-0">
                          {e.moodBefore >= 7 ? '😊' : e.moodBefore >= 5 ? '😐' : '😔'}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#F1F5F9]">
                            {new Date(e.date).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                          </p>
                          <p className="text-[10px] text-[#64748B] mt-0.5 line-clamp-1 max-w-[180px]">{e.text.slice(0, 55)}...</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {e.aiAnalysis && (
                          <Badge variant="primary">
                            <Brain size={8} />
                            AI
                          </Badge>
                        )}
                        <ChevronRight size={13} className={`text-[#64748B] transition-transform ${selectedHistoryEntry?.id === e.id ? 'rotate-90' : ''}`} />
                      </div>
                    </button>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* ── RIGHT: Analysis Panel ── */}
          <div className="lg:sticky lg:top-6 lg:self-start">
            <AnimatePresence mode="wait">
              {analyzing && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-[#1A1A28] rounded-2xl p-10 border border-[#7C3AED]/30 flex flex-col items-center gap-5 text-center"
                >
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-2 border-[#7C3AED]/20" />
                    <motion.div
                      className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#7C3AED]"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Brain size={22} className="text-[#7C3AED]" />
                    </div>
                  </div>
                  <div>
                    <p className="text-[#F1F5F9] font-semibold">Reading between the lines...</p>
                    <p className="text-xs text-[#64748B] mt-1">NeuroNest AI is analyzing your patterns</p>
                  </div>
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3].map(i => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-[#7C3AED]"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {!analyzing && hasAnalysis && displayEntry?.aiAnalysis && (
                <motion.div key="analysis" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                  <JournalAnalyzer
                    entry={displayEntry}
                    analysis={displayEntry.aiAnalysis}
                    examIds={userProfile.exams.map(e => e.examId)}
                    onTalkToBot={() => router.push('/chat')}
                  />
                </motion.div>
              )}

              {!analyzing && !hasAnalysis && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#1A1A28] rounded-2xl border border-[#2A2A40] overflow-hidden"
                >
                  {/* Decorative top bar */}
                  <div className="h-1 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]" />
                  <div className="p-10 flex flex-col items-center gap-6 text-center">
                    <div className="w-20 h-20 rounded-2xl bg-[#12121A] border border-[#2A2A40] flex items-center justify-center">
                      <Brain size={36} className="text-[#7C3AED]/50" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#F1F5F9]">AI Analysis Ready</h3>
                      <p className="text-sm text-[#64748B] mt-2 leading-relaxed max-w-xs mx-auto">
                        Write at least <span className="text-[#A78BFA] font-semibold">20 words</span> in your journal, then click <em>Analyze</em> to unlock deep insights.
                      </p>
                    </div>

                    {/* Feature hints */}
                    <div className="w-full max-w-xs flex flex-col gap-2 text-left">
                      {[
                        { icon: '🧠', label: 'Cognitive distortion detection' },
                        { icon: '😰', label: 'Stress trigger identification' },
                        { icon: '✨', label: 'Personalized affirmations' },
                        { icon: '🔮', label: 'Philosophy framework match' },
                      ].map(f => (
                        <div key={f.label} className="flex items-center gap-3 py-2 border-b border-[#2A2A40]/40 last:border-0">
                          <span className="text-base">{f.icon}</span>
                          <span className="text-xs text-[#94A3B8]">{f.label}</span>
                          <div className="ml-auto w-5 h-5 rounded-full bg-[#2A2A40] flex items-center justify-center">
                            <Clock size={10} className="text-[#64748B]" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <style jsx>{`
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          border: 3px solid #7C3AED;
          cursor: pointer;
          box-shadow: 0 0 0 4px rgba(124,58,237,0.15);
          transition: box-shadow 0.2s;
        }
        input[type='range']::-webkit-slider-thumb:hover {
          box-shadow: 0 0 0 6px rgba(124,58,237,0.25);
        }
        input[type='range']::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: white;
          border: 3px solid #7C3AED;
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}

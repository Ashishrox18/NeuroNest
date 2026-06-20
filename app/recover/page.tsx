'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HeartHandshake, Sparkles, ChevronRight, Lock,
  BookOpen, Flame, Target, TrendingUp,
} from 'lucide-react';
import Navigation from '@/components/ui/Navigation';
import PhilosophyCard from '@/components/ui/PhilosophyCard';
import IkigaiExplorer from '@/components/features/IkigaiExplorer';
import StoicAnchor from '@/components/features/StoicAnchor';
import KaizenTracker from '@/components/features/KaizenTracker';
import AntifragileReframe from '@/components/features/AntifragileReframe';
import { INDIAN_STORIES } from '@/lib/stories';
import StoryCard from '@/components/ui/StoryCard';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { routeIkigaiSynthesis } from '@/lib/aiRouter';
import { saveUserProfile } from '@/lib/storage';
import { isFeatureUnlocked } from '@/lib/gamification';
import { PhilosophyFramework, IkigaiAnswers } from '@/types';
import { Card, CardHeader, CardContent, Button, Badge } from '@/components/ui/core';

const FRAMEWORKS: { id: PhilosophyFramework; label: string; emoji: string; color: string; description: string }[] = [
  { id: 'ikigai',      label: 'Ikigai',          emoji: '🌸', color: '#06B6D4', description: 'Find your reason to exist' },
  { id: 'stoic',       label: 'Stoic Anchor',     emoji: '⚔️', color: '#7C3AED', description: 'Control what you can control' },
  { id: 'kaizen',      label: 'Kaizen Mode',      emoji: '📈', color: '#10B981', description: '1% better every day' },
  { id: 'antifragile', label: 'Antifragile',      emoji: '🔱', color: '#F59E0B', description: 'Grow through adversity' },
];

const EXAM_CATEGORIES = ['all', 'engineering', 'medical', 'management', 'civil_services', 'central'];

export default function RecoverPage() {
  const router = useRouter();
  const { userProfile, loadUserData, updateProfile } = useNeuroStore();
  const [activeFramework, setActiveFramework] = useState<PhilosophyFramework | null>(null);
  const [storyFilter, setStoryFilter] = useState('all');
  const [ikigaiLoading, setIkigaiLoading] = useState(false);
  const [ikigaiSynthesis, setIkigaiSynthesis] = useState(userProfile?.ikigaiAnswers?.synthesis ?? '');

  useEffect(() => { loadUserData(); }, [loadUserData]);
  useEffect(() => {
    if (!userProfile) { router.replace('/'); return; }
    setIkigaiSynthesis(userProfile.ikigaiAnswers?.synthesis ?? '');
  }, [userProfile]);

  async function handleIkigaiComplete(answers: IkigaiAnswers) {
    setIkigaiLoading(true);
    try {
      const { data: rawSynthesis } = await routeIkigaiSynthesis(answers, userProfile?.exams.map(e => e.examName) ?? []);
      const synthesis = rawSynthesis.replace(/[`"]/g, '').trim();
      setIkigaiSynthesis(synthesis);
      const updated = { ...userProfile!, ikigaiAnswers: { ...answers, synthesis } };
      saveUserProfile(updated);
      updateProfile(updated);
    } catch {
      setIkigaiSynthesis(ikigaiSynthesis || 'Your journey is unique and full of purpose.');
    } finally {
      setIkigaiLoading(false);
    }
  }

  const filteredStories = storyFilter === 'all'
    ? INDIAN_STORIES
    : INDIAN_STORIES.filter(s => s.examCategory === storyFilter);

  if (!userProfile) return null;
  const level = userProfile.level;

  return (
    <div className="min-h-screen pb-28" style={{ background: 'var(--bg)' }}>
      <Navigation />
      <div className="max-w-screen-xl mx-auto px-4 pt-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <HeartHandshake size={18} className="text-[#A78BFA]" />
            <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-widest">Recovery Studio</span>
          </div>
          <h1 className="text-3xl font-bold text-[#F1F5F9] font-display">Back on Track</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Philosophy tools for the hardest days. More unlock as you level up.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── LEFT: Framework Selector ── */}
          <div className="flex flex-col gap-3">
            <p className="text-[10px] font-bold text-[#64748B] uppercase tracking-widest px-1">Choose Framework</p>

            {FRAMEWORKS.map(f => {
              const locked = !isFeatureUnlocked(f.id, level);
              const isActive = activeFramework === f.id;
              return (
                <motion.button
                  key={f.id}
                  onClick={() => !locked && setActiveFramework(isActive ? null : f.id)}
                  whileHover={locked ? {} : { x: 2 }}
                  disabled={locked}
                  className={`relative flex items-center gap-3 p-4 rounded-2xl border text-left transition-all duration-200 w-full ${
                    isActive
                      ? 'border-current shadow-lg'
                      : locked
                      ? 'border-[#2A2A40] opacity-50 cursor-not-allowed'
                      : 'border-[#2A2A40] hover:border-current bg-[#1A1A28] hover:bg-[#1F1F30]'
                  }`}
                  style={isActive ? {
                    background: `${f.color}12`,
                    borderColor: `${f.color}40`,
                    color: f.color,
                  } : {}}
                  aria-pressed={isActive}
                  aria-label={`${f.label} philosophy framework${locked ? ' (locked)' : ''}`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                    style={{ background: isActive ? `${f.color}20` : '#12121A', border: '1px solid #2A2A40' }}
                  >
                    {locked ? <Lock size={14} className="text-[#64748B]" /> : f.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold ${isActive ? '' : 'text-[#F1F5F9]'}`}>{f.label}</p>
                    <p className="text-[10px] text-[#64748B] mt-0.5 truncate">{f.description}</p>
                  </div>
                  {isActive && <ChevronRight size={14} />}
                </motion.button>
              );
            })}

            {level < 6 && (
              <div className="bg-[#0D0D18] rounded-xl p-3 border border-[#2A2A40] text-[10px] text-[#64748B] leading-relaxed">
                <TrendingUp size={11} className="inline mr-1 mb-0.5" />
                More frameworks unlock as you level up. Keep journaling to earn XP!
              </div>
            )}

            {/* Ikigai Mission preview */}
            {userProfile.ikigaiAnswers?.synthesis && (
              <div className="bg-[#0D0D18] rounded-xl p-4 border border-[#06B6D4]/20 mt-1">
                <div className="flex items-center gap-1.5 mb-2">
                  <Sparkles size={11} className="text-[#06B6D4]" />
                  <p className="text-[10px] font-bold text-[#06B6D4] uppercase tracking-wider">Your Ikigai Mission</p>
                </div>
                <p className="text-xs text-[#F1F5F9] italic leading-relaxed">"{userProfile.ikigaiAnswers.synthesis}"</p>
              </div>
            )}
          </div>

          {/* ── CENTER: Active Framework Content ── */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <AnimatePresence mode="wait">
              {!activeFramework && (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Card className="overflow-hidden">
                    <div className="h-1 bg-gradient-to-r from-[#7C3AED] via-[#06B6D4] to-[#10B981]" />
                    <CardContent className="flex flex-col items-center gap-6 py-12 text-center">
                      <div className="w-20 h-20 rounded-2xl bg-[#12121A] border border-[#2A2A40] flex items-center justify-center text-4xl">
                        🌸
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-[#F1F5F9]">Choose a Framework</h2>
                        <p className="text-sm text-[#64748B] mt-1 max-w-xs mx-auto leading-relaxed">
                          Select a philosophy tool from the left to get started on your recovery journey.
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {FRAMEWORKS.map(f => (
                          <span
                            key={f.id}
                            className="text-xs px-3 py-1.5 rounded-full border"
                            style={{ background: `${f.color}10`, borderColor: `${f.color}25`, color: f.color }}
                          >
                            {f.emoji} {f.label}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {activeFramework && (
                <motion.div key={activeFramework} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                  <Card className="overflow-hidden">
                    {(() => {
                      const f = FRAMEWORKS.find(x => x.id === activeFramework)!;
                      return <div className="h-1" style={{ background: `linear-gradient(to right, ${f.color}, ${f.color}88)` }} />;
                    })()}
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{FRAMEWORKS.find(f => f.id === activeFramework)?.emoji}</span>
                        <div>
                          <h2 className="text-base font-bold text-[#F1F5F9] font-display">
                            {FRAMEWORKS.find(f => f.id === activeFramework)?.label}
                          </h2>
                          <p className="text-[10px] text-[#64748B]">
                            {FRAMEWORKS.find(f => f.id === activeFramework)?.description}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveFramework(null)}
                        className="text-[10px] text-[#64748B] hover:text-[#94A3B8] border border-[#2A2A40] px-2.5 py-1.5 rounded-lg hover:bg-[#1A1A28] transition-all"
                      >
                        ✕ Close
                      </button>
                    </CardHeader>
                    <CardContent>
                      {activeFramework === 'ikigai' && (
                        <IkigaiExplorer
                          initialAnswers={userProfile.ikigaiAnswers}
                          examNames={userProfile.exams.map(e => e.examName)}
                          onComplete={handleIkigaiComplete}
                          synthesis={ikigaiSynthesis}
                          loading={ikigaiLoading}
                        />
                      )}
                      {activeFramework === 'stoic' && (
                        <StoicAnchor examName={userProfile.exams[0]?.examName} />
                      )}
                      {activeFramework === 'kaizen' && (
                        <KaizenTracker examName={userProfile.exams[0]?.examName} />
                      )}
                      {activeFramework === 'antifragile' && (
                        <AntifragileReframe examIds={userProfile.exams.map(e => e.examId)} />
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Comeback Stories */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BookOpen size={15} className="text-[#94A3B8]" />
                  <h2 className="text-sm font-bold text-[#F1F5F9]">Indian Comeback Stories</h2>
                </div>
                <Badge variant="warning">
                  <Flame size={9} />
                  {filteredStories.length} stories
                </Badge>
              </CardHeader>
              <CardContent className="pt-1">
                {/* Category filters */}
                <div className="flex gap-2 flex-wrap mb-4 -mx-1">
                  {EXAM_CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setStoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold capitalize transition-all ${
                        storyFilter === cat
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[#12121A] border border-[#2A2A40] text-[#64748B] hover:text-[#94A3B8] hover:border-[#3A3A50]'
                      }`}
                      aria-pressed={storyFilter === cat}
                    >
                      {cat === 'civil_services' ? 'UPSC' : cat}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-4 max-h-96 overflow-y-auto pr-1">
                  {filteredStories.map(story => (
                    <StoryCard key={story.id} story={story} />
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

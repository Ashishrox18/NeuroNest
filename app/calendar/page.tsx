'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navigation from '@/components/ui/Navigation';
import CalendarGrid from '@/components/ui/CalendarGrid';
import ExamSelector from '@/components/features/ExamSelector';
import ExamPhaseBar from '@/components/features/ExamPhaseBar';
import NeuralPulse from '@/components/ui/NeuralPulse';
import { useNeuroStore } from '@/hooks/useNeuroStore';
import { useCalendar } from '@/hooks/useCalendar';
import { getDaysUntilExam, getExamPhase } from '@/lib/stressEngine';
import { EXAMS } from '@/lib/exams';

export default function CalendarPage() {
  const router = useRouter();
  const { userProfile, updateProfile, loadUserData } = useNeuroStore();
  const { calendarData, getMoodColor, monthlyConsistency } = useCalendar();
  const [activeTab, setActiveTab] = useState<'view' | 'manage'>('view');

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
  }, [userProfile, router]);

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
        <NeuralPulse size={100} />
      </div>
    );
  }

  // Get all exam dates
  const examDates = userProfile.exams.map(e => e.examDate);

  // Add exam handler
  function handleAddExam(newExam: any) {
    if (!userProfile) return;
    const updatedExams = [...userProfile.exams, newExam];
    updateProfile({ exams: updatedExams });
  }

  // Remove exam handler
  function handleRemoveExam(examId: string) {
    if (!userProfile) return;
    const updatedExams = userProfile.exams.filter(e => e.examId !== examId);
    updateProfile({ exams: updatedExams });
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--bg)' }}>
      <Navigation />

      <div className="max-w-screen-xl mx-auto px-4 pt-6">
        {/* Exam Phase Bar */}
        <ExamPhaseBar exams={userProfile.exams} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
          {/* Left / Main Calendar Grid Panel */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* View / Manage Tabs */}
            <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-2 flex gap-1">
              <button
                onClick={() => setActiveTab('view')}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  activeTab === 'view' ? 'bg-[#7C3AED] text-white shadow-lg' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                📅 Calendar & Progress
              </button>
              <button
                onClick={() => setActiveTab('manage')}
                className={`flex-1 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  activeTab === 'manage' ? 'bg-[#7C3AED] text-white shadow-lg' : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                ⚙️ Manage Exams
              </button>
            </div>

            {activeTab === 'view' ? (
              <div className="flex flex-col gap-5">
                {/* Calendar Card */}
                <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-lg font-bold text-[#F1F5F9] font-display">Study & Mood Calendar</h2>
                      <p className="text-xs text-[#94A3B8]">Track your wellness consistency and schedule</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-[#10B981]">{monthlyConsistency}%</p>
                      <p className="text-[10px] text-[#94A3B8] uppercase tracking-wide">Monthly Consistency</p>
                    </div>
                  </div>
                  <CalendarGrid
                    calendarData={calendarData}
                    examDates={examDates}
                    getMoodColor={getMoodColor}
                  />
                </div>

                {/* Exam List Details */}
                <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-5">
                  <h3 className="font-bold text-[#F1F5F9] mb-3">Exam Details & Deadlines</h3>
                  {userProfile.exams.length === 0 ? (
                    <p className="text-sm text-[#94A3B8]">No exams registered. Switch to 'Manage Exams' to add one.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {userProfile.exams.map(se => {
                        const days = getDaysUntilExam(se.examDate);
                        const phase = getExamPhase(se.examDate);
                        const examMeta = EXAMS.find(e => e.id === se.examId);
                        
                        return (
                          <div key={se.examId} className="bg-[#12121A] border border-[#2A2A40] rounded-xl p-4 flex flex-col gap-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-bold text-sm text-[#F1F5F9]">{se.examName}</h4>
                                <p className="text-[10px] text-[#64748B] uppercase font-semibold">{examMeta?.fullName || se.examName}</p>
                              </div>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: phase.color + '22', color: phase.color }}>
                                {days}d left
                              </span>
                            </div>
                            <div className="border-t border-[#2A2A40]/50 my-1"></div>
                            <div className="flex flex-col gap-1 text-xs text-[#94A3B8]">
                              <div className="flex justify-between">
                                <span>📅 Date:</span>
                                <span className="font-medium text-[#F1F5F9]">{se.examDate}</span>
                              </div>
                              {examMeta?.typicalMonth && (
                                <div className="flex justify-between">
                                  <span>🕒 Scheduled:</span>
                                  <span className="font-medium text-[#F1F5F9]">{examMeta.typicalMonth}</span>
                                </div>
                              )}
                              {examMeta?.stressProfile && (
                                <div className="flex justify-between">
                                  <span>🔥 Stress Profile:</span>
                                  <span className="font-medium text-red-400 capitalize">{examMeta.stressProfile}</span>
                                </div>
                              )}
                              {examMeta?.website && (
                                <div className="flex justify-between mt-2 pt-2 border-t border-[#2A2A40]/30">
                                  <span>Official Web:</span>
                                  <a href={examMeta.website} target="_blank" rel="noopener noreferrer" className="text-[#06B6D4] hover:underline">
                                    Visit site ↗
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-5">
                <h2 className="text-lg font-bold text-[#F1F5F9] mb-1 font-display">Manage Exam Settings</h2>
                <p className="text-xs text-[#94A3B8] mb-4">Add competitive Indian exams to your schedule and track deadlines</p>
                <ExamSelector
                  selectedExams={userProfile.exams}
                  onAdd={handleAddExam}
                  onRemove={handleRemoveExam}
                />
              </div>
            )}
          </div>

          {/* Right Column - Stats / Streak info */}
          <div className="flex flex-col gap-5">
            {/* Streak card */}
            <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-5 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl" style={{ background: 'rgba(245,158,11,0.15)' }}>
                  🔥
                </div>
                <div>
                  <h3 className="text-3xl font-extrabold text-[#F59E0B] font-display">{userProfile.streakDays}</h3>
                  <p className="text-xs text-[#94A3B8] font-medium">Day Check-In Streak</p>
                </div>
              </div>

              <div className="border-t border-[#2A2A40] my-1"></div>

              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>🛡️ Streak Shields:</span>
                <span className="font-semibold text-[#F1F5F9]">{userProfile.streakShields} active</span>
              </div>

              <p className="text-xs text-[#64748B] leading-relaxed">
                Check in every day by writing a journal or logging an activity to keep your streak alive. Use Shields to prevent losing your streak on busy days!
              </p>
            </div>

            {/* Level & XP progression */}
            <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-5">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-[#F1F5F9] text-sm">Level Progress</h3>
                <span className="text-xs text-[#7C3AED] font-semibold">LVL {userProfile.level}</span>
              </div>
              <div className="w-full bg-[#12121A] rounded-full h-3 border border-[#2A2A40] overflow-hidden mb-2">
                <div
                  className="bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, (userProfile.xp % 1000) / 10)}%` }}
                />
              </div>
              <p className="text-xs text-[#94A3B8] text-right">{userProfile.xp % 1000} / 1000 XP to next level</p>
            </div>

            {/* Helpline quick card */}
            <div className="bg-gradient-to-br from-[#7C3AED]/10 to-[#06B6D4]/5 border border-[#7C3AED]/20 rounded-2xl p-5 flex flex-col gap-2">
              <h3 className="font-bold text-xs text-[#F1F5F9] uppercase tracking-wide">Exam Support Helplines</h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                If the stress feels overwhelming, remember that reaching out is a strength. Free, professional guidance is just a call away.
              </p>
              <div className="flex flex-col gap-1.5 mt-2">
                <div className="flex justify-between text-xs border-b border-[#2A2A40]/30 pb-1">
                  <span className="text-[#94A3B8]">Kiran Helpline:</span>
                  <a href="tel:18005990019" className="text-[#06B6D4] font-semibold">1800-599-0019</a>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#94A3B8]">iCall (TISS):</span>
                  <a href="tel:9152987821" className="text-[#06B6D4] font-semibold">9152987821</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

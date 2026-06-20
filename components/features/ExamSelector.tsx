'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EXAMS, EXAM_CATEGORIES } from '@/lib/exams';
import { ExamEntry, ExamCategory } from '@/types';
import { getDaysUntilExam } from '@/lib/stressEngine';

interface ExamSelectorProps {
  selectedExams: ExamEntry[];
  onAdd: (exam: ExamEntry) => void;
  onRemove: (examId: string) => void;
}

export default function ExamSelector({ selectedExams, onAdd, onRemove }: ExamSelectorProps) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ExamCategory | 'all'>('all');
  const [showPicker, setShowPicker] = useState<string | null>(null);
  const [examDate, setExamDate] = useState('');

  const filtered = EXAMS.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.fullName.toLowerCase().includes(search.toLowerCase()) ||
      e.syllabusTags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = activeCategory === 'all' || e.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const isSelected = (id: string) => selectedExams.some(e => e.examId === id);

  function getRecommendedDate(typicalMonth: string): string {
    const monthsMap: Record<string, number> = {
      january: 0, jan: 0,
      february: 1, feb: 1,
      march: 2, mar: 2,
      april: 3, apr: 3,
      may: 4,
      june: 5, jun: 5,
      july: 6, jul: 6,
      august: 7, aug: 7,
      september: 8, sep: 8, sept: 8,
      october: 9, oct: 9,
      november: 10, nov: 10,
      december: 11, dec: 11
    };

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth(); // 0-11

    const firstWord = typicalMonth.toLowerCase().split(/[^a-z]/)[0];
    let targetMonth = monthsMap[firstWord];

    if (targetMonth === undefined) {
      const futureDate = new Date();
      futureDate.setMonth(futureDate.getMonth() + 6);
      return futureDate.toISOString().split('T')[0];
    }

    let year = currentYear;
    if (targetMonth <= currentMonth) {
      year = currentYear + 1;
    }

    const recommended = new Date(year, targetMonth, 1);
    return recommended.toISOString().split('T')[0];
  }

  function handleAdd(examId: string) {
    if (!examDate || examDate < minDateStr) return;
    const exam = EXAMS.find(e => e.id === examId);
    if (!exam) return;
    const entry: ExamEntry = {
      examId: exam.id,
      examName: exam.name,
      examDate,
      category: exam.category,
    };
    onAdd(entry);
    setShowPicker(null);
    setExamDate('');
  }

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  return (
    <div className="flex flex-col gap-4">
      {/* Selected exams */}
      {selectedExams.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-[#94A3B8] uppercase tracking-wide">Your Exams</p>
          {selectedExams.map(se => {
            const days = getDaysUntilExam(se.examDate);
            return (
              <motion.div
                key={se.examId}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between bg-[#12121A] rounded-xl px-4 py-3 border border-[#7C3AED]/30"
              >
                <div>
                  <p className="font-semibold text-[#F1F5F9] text-sm">{se.examName}</p>
                  <p className="text-xs text-[#94A3B8]">
                    {se.examDate} · <span className="text-[#7C3AED]">{days} days away</span>
                  </p>
                </div>
                <button
                  onClick={() => onRemove(se.examId)}
                  aria-label={`Remove ${se.examName}`}
                  className="text-[#64748B] hover:text-[#EF4444] transition-colors text-lg"
                >
                  ×
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          id="exam-search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search exams... (NEET, JEE, CAT, UPSC...)"
          className="w-full bg-[#12121A] border border-[#2A2A40] rounded-xl px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#7C3AED] pr-10"
          aria-label="Search for your exam"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]">🔍</span>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${activeCategory === 'all' ? 'bg-[#7C3AED] text-white' : 'bg-[#1A1A28] text-[#94A3B8]'}`}
          aria-pressed={activeCategory === 'all'}
        >
          All
        </button>
        {EXAM_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id as ExamCategory)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${activeCategory === cat.id ? 'text-white' : 'bg-[#1A1A28] text-[#94A3B8]'}`}
            style={activeCategory === cat.id ? { background: cat.color } : {}}
            aria-pressed={activeCategory === cat.id}
          >
            {cat.emoji} {cat.label}
          </button>
        ))}
      </div>

      {/* Exam list */}
      <div className="max-h-64 overflow-y-auto flex flex-col gap-2 pr-1">
        {filtered.slice(0, 20).map(exam => (
          <div key={exam.id}>
            <motion.button
              whileHover={{ x: 2 }}
              onClick={() => {
                if (isSelected(exam.id)) {
                  onRemove(exam.id);
                } else {
                  const nextShow = showPicker === exam.id ? null : exam.id;
                  setShowPicker(nextShow);
                  if (nextShow) {
                    setExamDate(getRecommendedDate(exam.typicalMonth));
                  } else {
                    setExamDate('');
                  }
                }
              }}
              className={`w-full text-left flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                isSelected(exam.id)
                  ? 'bg-[#7C3AED]/20 border border-[#7C3AED]/50'
                  : 'bg-[#12121A] border border-[#2A2A40] hover:border-[#2A2A40]'
              }`}
              aria-pressed={isSelected(exam.id)}
              aria-label={`${exam.name} — ${exam.fullName}. ${isSelected(exam.id) ? 'Selected, click to remove' : 'Click to add'}`}
            >
              <div className="flex-1">
                <p className="font-medium text-[#F1F5F9] text-sm">{exam.name}</p>
                <p className="text-xs text-[#64748B]">{exam.conductedBy} · {exam.typicalMonth}</p>
                <div className="flex gap-1 mt-1">
                  {exam.syllabusTags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-xs bg-[#2A2A40] px-1.5 py-0.5 rounded text-[#94A3B8]">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="ml-2">
                {isSelected(exam.id) ? (
                  <span className="text-[#10B981] text-xl">✓</span>
                ) : (
                  <span className="text-[#64748B] text-xl">+</span>
                )}
              </div>
            </motion.button>

            {/* Date picker */}
            <AnimatePresence>
              {showPicker === exam.id && !isSelected(exam.id) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-1 bg-[#1A1A28] border border-[#7C3AED]/30 rounded-xl p-3 flex gap-2"
                >
                  <div className="flex-1">
                    <label htmlFor={`date-${exam.id}`} className="text-xs text-[#94A3B8] mb-1 block flex justify-between items-center">
                      <span>Your {exam.name} date</span>
                      <span className="text-[#10B981] text-[10px] bg-[#10B981]/10 px-1.5 py-0.5 rounded font-mono">Auto-recommended</span>
                    </label>
                    <input
                      id={`date-${exam.id}`}
                      type="date"
                      min={minDateStr}
                      value={examDate}
                      onChange={e => setExamDate(e.target.value)}
                      className={`w-full bg-[#12121A] border rounded-lg px-3 py-2 text-sm text-[#F1F5F9] focus:outline-none transition-all ${
                        examDate && examDate < minDateStr
                          ? 'border-[#EF4444] focus:border-[#EF4444]'
                          : 'border-[#2A2A40] focus:border-[#7C3AED]'
                      }`}
                    />
                    {examDate && examDate < minDateStr && (
                      <p className="text-xs text-[#EF4444] mt-1 flex items-center gap-1">
                        <span>⚠️</span> Date must be in the future
                      </p>
                    )}
                    <p className="text-xs text-[#64748B] mt-1">💡 {exam.helplineNote}</p>
                  </div>
                  <button
                    onClick={() => handleAdd(exam.id)}
                    disabled={!examDate || examDate < minDateStr}
                    className="self-end px-4 py-2 rounded-lg font-semibold text-sm text-white disabled:opacity-40 transition-all"
                    style={{ background: (examDate && examDate >= minDateStr) ? '#7C3AED' : '#2A2A40' }}
                    aria-label={`Add ${exam.name} with selected date`}
                  >
                    Add
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-[#64748B] py-4 text-sm">No exams found for "{search}"</p>
        )}
      </div>
    </div>
  );
}

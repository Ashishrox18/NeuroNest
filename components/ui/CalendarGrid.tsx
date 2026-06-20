'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface CalendarGridProps {
  calendarData: Record<string, { hasMood: boolean; hasActivity: boolean; hasJournal: boolean; moodScore: number }>;
  examDates: string[];
  getMoodColor: (score: number) => string;
  month?: Date;
}

const DAYS_OF_WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function CalendarGrid({ calendarData, examDates, getMoodColor, month = new Date() }: CalendarGridProps) {
  const [currentMonth, setCurrentMonth] = useState(month);
  const today = new Date().toISOString().split('T')[0];

  const year = currentMonth.getFullYear();
  const m = currentMonth.getMonth();
  const firstDay = new Date(year, m, 1).getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();

  const monthName = currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  function dateStr(day: number): string {
    return `${year}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  function prevMonth() {
    setCurrentMonth(new Date(year, m - 1, 1));
  }
  function nextMonth() {
    setCurrentMonth(new Date(year, m + 1, 1));
  }

  return (
    <div className="bg-[#1A1A28] rounded-2xl p-4 border border-[#2A2A40]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} aria-label="Previous month" className="p-1 hover:bg-[#2A2A40] rounded-lg text-[#94A3B8]">
          ‹
        </button>
        <h3 className="font-semibold text-[#F1F5F9]">{monthName}</h3>
        <button onClick={nextMonth} aria-label="Next month" className="p-1 hover:bg-[#2A2A40] rounded-lg text-[#94A3B8]">
          ›
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS_OF_WEEK.map((d, i) => (
          <div key={i} className="text-center text-xs text-[#64748B] font-medium py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1" role="grid" aria-label={`Calendar for ${monthName}`}>
        {/* Empty cells for first week */}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
          const ds = dateStr(day);
          const data = calendarData[ds];
          const isToday = ds === today;
          const isExam = examDates.includes(ds);
          const isPast = ds < today;
          const isFuture = ds > today;

          return (
            <motion.div
              key={day}
              whileHover={{ scale: 1.1 }}
              className={`aspect-square rounded-lg flex flex-col items-center justify-center relative text-xs font-medium cursor-default ${
                isToday ? 'ring-2 ring-[#7C3AED]' : ''
              }`}
              style={{
                background: isExam
                  ? 'rgba(239,68,68,0.3)'
                  : data
                  ? getMoodColor(data.moodScore) + '33'
                  : isFuture
                  ? '#12121A'
                  : '#1A1A28',
                border: isToday
                  ? '1px solid #7C3AED'
                  : isExam
                  ? '1px solid #EF4444'
                  : '1px solid transparent',
              }}
              role="gridcell"
              aria-label={`${monthName}, day ${day}${data ? ', journal logged' : ''}${isExam ? ', exam day' : ''}`}
            >
              <span className={isToday ? 'text-[#7C3AED]' : isExam ? 'text-[#EF4444]' : 'text-[#94A3B8]'}>
                {day}
              </span>

              {/* Indicator dots */}
              {(data || isExam) && (
                <div className="flex gap-0.5 mt-0.5">
                  {data?.hasJournal && <div className="w-1 h-1 rounded-full bg-[#7C3AED]" />}
                  {data?.hasActivity && <div className="w-1 h-1 rounded-full bg-[#10B981]" />}
                  {isExam && <div className="w-1 h-1 rounded-full bg-[#EF4444]" />}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex gap-3 mt-3 flex-wrap">
        <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
          <div className="w-2 h-2 rounded-full bg-[#7C3AED]" />Journal
        </div>
        <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
          <div className="w-2 h-2 rounded-full bg-[#10B981]" />Activity
        </div>
        <div className="flex items-center gap-1 text-xs text-[#94A3B8]">
          <div className="w-2 h-2 rounded-full bg-[#EF4444]" />Exam
        </div>
      </div>
    </div>
  );
}

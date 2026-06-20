'use client';

import { motion } from 'framer-motion';
import { IndianStory } from '@/types';

interface StoryCardProps {
  story: IndianStory;
  examContext?: string;
}

export default function StoryCard({ story, examContext }: StoryCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-5 relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.1))',
        border: '1px solid rgba(124,58,237,0.3)',
      }}
    >
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-1 h-full rounded-l-2xl bg-gradient-to-b from-[#7C3AED] to-[#06B6D4]" />

      <div className="pl-3">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-2xl">💪</span>
          <div>
            <h3 className="font-bold text-[#F1F5F9]">{story.name}</h3>
            <p className="text-xs text-[#7C3AED]">{story.exam} Journey</p>
          </div>
        </div>

        <p className="text-sm text-[#94A3B8] mb-2">
          <span className="text-[#F59E0B] font-medium">Background: </span>
          {story.background}
        </p>

        <p className="text-sm text-[#94A3B8] mb-2">
          <span className="text-[#EF4444] font-medium">Challenge: </span>
          {story.challenge}
        </p>

        <p className="text-sm text-[#94A3B8] mb-3">
          <span className="text-[#10B981] font-medium">Achievement: </span>
          {story.achievement}
        </p>

        <div className="bg-[#0A0A0F]/50 rounded-xl p-3">
          <p className="text-sm font-semibold text-[#F1F5F9]">
            💡 Key Lesson
          </p>
          <p className="text-sm text-[#94A3B8] mt-1">{story.keyLesson}</p>
        </div>

        {examContext && (
          <p className="text-xs text-[#7C3AED] mt-3 font-medium">
            ✨ This could be your story too.
          </p>
        )}
      </div>
    </motion.div>
  );
}

'use client';

import { motion } from 'framer-motion';

interface BurnoutAlertProps {
  burnoutRisk: number;
  crisisType?: string | null;
  onDismiss?: () => void;
}

const CRISIS_MESSAGES: Record<string, string> = {
  meaning_collapse: 'You seem to be questioning why you\'re on this journey. That\'s valid — and we have tools to help you reconnect with your purpose.',
  performance_anxiety: 'Anxiety about results is very common for exam students. Let\'s work on focusing on what\'s in your control.',
  overwhelm: 'When everything feels too much, breaking it into tiny steps is the way forward. You don\'t need to do everything today.',
  failure_spiral: 'One setback doesn\'t define your journey. Some of India\'s most successful people failed their exams multiple times.',
  low_energy: 'Low energy is often a sign your body and mind need rest, not more effort. Rest is part of preparation.',
};

export default function BurnoutAlert({ burnoutRisk, crisisType, onDismiss }: BurnoutAlertProps) {
  if (burnoutRisk < 70 && !crisisType) return null;

  const isCritical = burnoutRisk >= 85;
  const message = crisisType ? CRISIS_MESSAGES[crisisType] : 'Your wellbeing matters more than any exam. Please take a moment for yourself.';

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-5 relative"
      style={{
        background: isCritical ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
        border: `1px solid ${isCritical ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)'}`,
      }}
      role="alert"
      aria-live="polite"
      aria-label={`Burnout risk alert: ${burnoutRisk}%`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden="true">{isCritical ? '🚨' : '⚠️'}</span>
        <div className="flex-1">
          <p className="font-bold text-[#F1F5F9]">
            {isCritical ? 'High Burnout Risk Detected' : 'Elevated Stress Alert'}
          </p>
          <p className="text-sm text-[#94A3B8] mt-1">{message}</p>

          {isCritical && (
            <div className="mt-3 bg-[#0A0A0F]/50 rounded-xl p-3">
              <p className="text-sm font-semibold text-[#F1F5F9]">🆘 Free Mental Health Support (India)</p>
              <div className="flex flex-col gap-1 mt-2">
                <a href="tel:9152987821" className="text-sm text-[#06B6D4] hover:underline">
                  📞 iCall: 9152987821
                </a>
                <a href="tel:18602662345" className="text-sm text-[#06B6D4] hover:underline">
                  📞 Vandrevala Foundation: 1860-2662-345
                </a>
                <a href="https://icallhelpline.org" target="_blank" rel="noopener noreferrer" className="text-sm text-[#06B6D4] hover:underline">
                  🌐 iCall Online Chat: icallhelpline.org
                </a>
              </div>
            </div>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            aria-label="Dismiss burnout alert"
            className="text-[#94A3B8] hover:text-[#F1F5F9] text-xl leading-none"
          >
            ×
          </button>
        )}
      </div>
    </motion.div>
  );
}

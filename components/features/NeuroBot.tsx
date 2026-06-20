'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, RefreshCw, Mic, Sparkles } from 'lucide-react';
import { ChatMessage, UserProfile, JournalEntry, PhilosophyFramework } from '@/types';
import { routeChatResponse } from '@/lib/aiRouter';
import PhilosophyCard from '@/components/ui/PhilosophyCard';
import BreathingCircle from '@/components/ui/BreathingCircle';
import { v4 as uuidv4 } from 'uuid';

interface NeuroBotProps {
  userProfile: UserProfile;
  recentJournals: JournalEntry[];
  initialMessages?: ChatMessage[];
  onNewMessage?: (msg: ChatMessage) => void;
}

const SUGGESTIONS = [
  "I'm feeling overwhelmed by the syllabus",
  "I failed my mock test today",
  "I can't focus, help me",
  "I don't know why I'm even doing this",
  "I'm anxious about tomorrow",
];

const FRAMEWORK_CONFIG: Record<PhilosophyFramework, { emoji: string; color: string; label: string }> = {
  ikigai:      { emoji: '🌸', color: '#06B6D4', label: 'Ikigai Mode' },
  stoic:       { emoji: '⚔️', color: '#7C3AED', label: 'Stoic Mode' },
  kaizen:      { emoji: '📈', color: '#10B981', label: 'Kaizen Mode' },
  antifragile: { emoji: '🔱', color: '#F59E0B', label: 'Antifragile Mode' },
};

export default function NeuroBot({ userProfile, recentJournals, initialMessages = [], onNewMessage }: NeuroBotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeFramework, setActiveFramework] = useState<PhilosophyFramework | null>(null);
  const [showBreathing, setShowBreathing] = useState(false);
  const [consecutiveDistress, setConsecutiveDistress] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcome: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: `Hey ${userProfile.name}! 👋 I'm NeuroBot, your personal wellness companion. I'm here for the tough days, the confused days, and everything in between. What's on your mind right now?`,
        timestamp: new Date().toISOString(),
      };
      setMessages([welcome]);
    }
  }, []);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const distressKeywords = ['hopeless', 'give up', 'useless', 'hate myself', "can't do this", 'not worth it', 'end it'];
    const hasDistress = distressKeywords.some(k => text.toLowerCase().includes(k));
    if (hasDistress) setConsecutiveDistress(prev => prev + 1);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const { data } = await routeChatResponse(text, userProfile, recentJournals, history);

      let framework: PhilosophyFramework | undefined;
      if (data.toLowerCase().includes('ikigai')) framework = 'ikigai';
      else if (data.toLowerCase().includes('stoic')) framework = 'stoic';
      else if (data.toLowerCase().includes('kaizen') || data.toLowerCase().includes('1%')) framework = 'kaizen';
      else if (data.toLowerCase().includes('antifragile')) framework = 'antifragile';

      if (framework) setActiveFramework(framework);
      if (data.toLowerCase().includes('breath') || data.toLowerCase().includes('breathing')) {
        setShowBreathing(true);
      }

      const botMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: data,
        timestamp: new Date().toISOString(),
        frameworkUsed: framework,
      };

      setMessages(prev => [...prev, botMsg]);
      onNewMessage?.(botMsg);
    } catch {
      const errMsg: ChatMessage = {
        id: uuidv4(),
        role: 'assistant',
        content: "I'm having a small tech hiccup. Give me a moment and try again. You're not alone in this 💙",
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Crisis Banner */}
      <AnimatePresence>
        {consecutiveDistress >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#EF4444]/10 border border-[#EF4444]/25 rounded-xl p-4 mb-3 overflow-hidden"
            role="alert"
            aria-live="assertive"
          >
            <p className="font-bold text-[#F1F5F9] text-sm">💙 You matter more than any exam.</p>
            <p className="text-[#94A3B8] text-xs mt-1">
              Free support:{' '}
              <a href="tel:9152987821" className="text-[#06B6D4] underline font-medium">iCall: 9152987821</a>
              {' · '}
              <a href="tel:18602662345" className="text-[#06B6D4] underline font-medium">Vandrevala: 1860-2662-345</a>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Framework Indicator */}
      <AnimatePresence>
        {activeFramework && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-3"
          >
            <span
              className="inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border"
              style={{
                background: `${FRAMEWORK_CONFIG[activeFramework].color}15`,
                borderColor: `${FRAMEWORK_CONFIG[activeFramework].color}30`,
                color: FRAMEWORK_CONFIG[activeFramework].color,
              }}
            >
              <span>{FRAMEWORK_CONFIG[activeFramework].emoji}</span>
              {FRAMEWORK_CONFIG[activeFramework].label}
              <Sparkles size={10} />
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto flex flex-col gap-3 pb-4 min-h-0 scrollbar-thin"
        aria-live="polite"
        aria-label="Chat messages"
        role="log"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
              className={`flex items-end gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {/* Bot Avatar */}
              {msg.role === 'assistant' && (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mb-1 shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
                  aria-hidden="true"
                >
                  <Bot size={15} className="text-white" />
                </div>
              )}

              <div className="flex flex-col gap-1 max-w-[78%]">
                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'text-white rounded-br-sm'
                      : 'text-[#F1F5F9] rounded-bl-sm'
                  }`}
                  style={{
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #7C3AED, #6D28D9)'
                      : '#1E1E2E',
                    border: msg.role === 'assistant' ? '1px solid #2A2A45' : 'none',
                    boxShadow: msg.role === 'user'
                      ? '0 4px 15px rgba(124,58,237,0.25)'
                      : '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  {msg.content}
                </div>
                <p className={`text-[9px] font-medium text-[#64748B] ${msg.role === 'user' ? 'text-right pr-1' : 'pl-1'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              {/* User avatar */}
              {msg.role === 'user' && (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mb-5 text-sm font-bold text-white"
                  style={{ background: 'linear-gradient(135deg, #4C1D95, #7C3AED)' }}
                  aria-hidden="true"
                >
                  {userProfile.name.charAt(0).toUpperCase()}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex items-end gap-2.5"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
              >
                <Bot size={15} className="text-white" />
              </div>
              <div
                className="rounded-2xl rounded-bl-sm px-4 py-3.5 border border-[#2A2A45]"
                style={{ background: '#1E1E2E' }}
              >
                <div className="flex gap-1 items-center">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full"
                      style={{ background: '#7C3AED' }}
                      animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Inline Breathing */}
        <AnimatePresence>
          {showBreathing && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#1E1E2E] border border-[#7C3AED]/25 rounded-2xl p-5 mx-1"
            >
              <p className="text-xs text-[#94A3B8] mb-4 flex items-center gap-1.5">
                💨 NeuroBot suggests a quick breathing break:
              </p>
              <BreathingCircle technique="box" onComplete={() => setShowBreathing(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Pills */}
      <AnimatePresence>
        {messages.length <= 1 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex gap-2 flex-wrap mb-3"
          >
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                onClick={() => sendMessage(s)}
                className="text-xs px-3 py-2 bg-[#1E1E2E] border border-[#2A2A45] rounded-full text-[#94A3B8] hover:border-[#7C3AED]/50 hover:text-[#F1F5F9] hover:bg-[#2A2A45] transition-all duration-200"
                aria-label={`Send: ${s}`}
              >
                {s}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Bar */}
      <div className="flex gap-2 mt-1">
        <div className="flex-1 flex items-center gap-2 bg-[#1E1E2E] border border-[#2A2A45] rounded-2xl px-4 py-1 focus-within:border-[#7C3AED]/60 focus-within:ring-1 focus-within:ring-[#7C3AED]/20 transition-all duration-200">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Type here... NeuroBot is listening"
            className="flex-1 bg-transparent py-2.5 text-sm text-[#F1F5F9] placeholder-[#3A3A55] focus:outline-none"
            aria-label="Message to NeuroBot"
            disabled={loading}
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || loading}
          className="w-11 h-11 rounded-2xl flex items-center justify-center text-white disabled:opacity-40 shrink-0 shadow-lg"
          style={{ background: 'linear-gradient(135deg, #7C3AED, #06B6D4)' }}
          aria-label="Send message to NeuroBot"
        >
          <Send size={15} />
        </motion.button>
      </div>
    </div>
  );
}

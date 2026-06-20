'use client';

import { useState, useCallback } from 'react';

interface UseAIOptions {
  onSuccess?: (data: string) => void;
  onError?: (error: string) => void;
}

export function useAI(options?: UseAIOptions) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<string | null>(null);

  const call = useCallback(
    async (fn: () => Promise<string>) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn();
        setData(result);
        options?.onSuccess?.(result);
        return result;
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        const userMessage = msg.includes('RATE_LIMITED')
          ? 'AI is a little busy right now. Please wait 60 seconds and try again.'
          : msg.includes('API key')
          ? 'AI features require API keys. Please check your .env.local file.'
          : msg;
        setError(userMessage);
        options?.onError?.(userMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setData(null);
  }, []);

  return { loading, error, data, call, reset };
}

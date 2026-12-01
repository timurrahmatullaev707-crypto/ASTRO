import { z } from 'zod';
import { localAnswer } from '@/systems/astronomy/knowledgeBase';
import type { ChatMessage, GuideFallbackReason } from '@/types';

const replySchema = z.object({ reply: z.string().min(1), source: z.literal('ai').optional() });

const endpoint = import.meta.env.VITE_ASTROGUIDE_ENDPOINT as string | undefined;

export interface GuideResponse {
  text: string;
  source: 'ai' | 'local';
  /** Why the local knowledge base answered instead of the configured AI endpoint. */
  fallbackReason?: GuideFallbackReason;
}

/** Server-side AI is optional; without configuration we honestly use the local knowledge base. */
export async function askAstroGuide(question: string, history: ChatMessage[]): Promise<GuideResponse> {
  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          messages: history.slice(-8).map(({ role, text }) => ({ role, content: text })),
        }),
      });
      if (!response.ok) throw new Error(`AI endpoint: ${response.status}`);
      const parsed = replySchema.parse(await response.json());
      return { text: parsed.reply, source: 'ai' };
    } catch (error) {
      console.warn('ASTROGUIDE server unavailable, using local knowledge base:', error);
    }
  }
  const local = localAnswer(question);
  return {
    text: local.text,
    source: 'local',
    fallbackReason: endpoint ? 'endpoint_error' : 'not_configured',
  };
}

export const isAiConfigured = Boolean(endpoint);

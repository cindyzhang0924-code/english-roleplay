import type { VercelRequest, VercelResponse } from '@vercel/node';
import { chatWithClaude } from './lib/claude';
import { parseJsonBody } from './lib/parse-body';

interface ChatBody {
  systemPrompt: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { systemPrompt, messages } = parseJsonBody<ChatBody>(req);

    if (!systemPrompt || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const reply = await chatWithClaude({ systemPrompt, messages });

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('[api/chat]', err);
    const message =
      err instanceof Error ? err.message : 'Internal server error';
    return res.status(500).json({ error: message });
  }
}

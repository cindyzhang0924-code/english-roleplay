import type { VercelRequest, VercelResponse } from '@vercel/node';
import { chatWithClaude } from './lib/claude';
import { parseJsonBody } from './lib/parse-body';

interface ChatBody {
  systemPrompt: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
}

/** Vercel Serverless Function: POST /api/chat */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  console.log('[api/chat] invoked, method:', req.method);

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const hasKey = Boolean(process.env.ANTHROPIC_API_KEY?.trim());
    console.log('[api/chat] ANTHROPIC_API_KEY configured:', hasKey);

    const body = parseJsonBody<ChatBody>(req);
    const { systemPrompt, messages } = body;

    console.log('[api/chat] systemPrompt length:', systemPrompt?.length ?? 0);
    console.log('[api/chat] messages count:', messages?.length ?? 0);
    console.log(
      '[api/chat] message roles:',
      Array.isArray(messages) ? messages.map((m) => m.role).join(', ') : 'not-array',
    );

    if (!systemPrompt || !Array.isArray(messages) || messages.length === 0) {
      console.log('[api/chat] validation failed: invalid body shape');
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const reply = await chatWithClaude({ systemPrompt, messages });

    console.log('[api/chat] success, reply length:', reply.length);
    res.status(200).json({ reply });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Internal server error';
    const stack = err instanceof Error ? err.stack : String(err);

    console.error('[api/chat] ERROR:', message);
    console.error('[api/chat] stack:', stack);

    res.status(500).json({ error: message });
  }
}

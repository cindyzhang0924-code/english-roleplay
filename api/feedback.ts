import type { VercelRequest, VercelResponse } from '@vercel/node';

const CLAUDE_MODEL = 'claude-sonnet-4-20250514';
const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

interface FeedbackBody {
  feedbackPrompt: string;
  scenarioTitle: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
}

function parseJsonBody<T>(req: VercelRequest): T {
  const raw = req.body;
  if (raw === undefined || raw === null || raw === '') throw new Error('Empty request body');
  if (typeof raw === 'string') return JSON.parse(raw) as T;
  if (Buffer.isBuffer(raw)) return JSON.parse(raw.toString('utf8')) as T;
  return raw as T;
}

function getApiKey(): string {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set on Vercel');
  return key;
}

async function callClaude(userPrompt: string): Promise<string> {
  const response = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': getApiKey(),
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 1024,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  const rawText = await response.text();
  const data = JSON.parse(rawText) as {
    content?: { type: string; text?: string }[];
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(data.error?.message ?? `Anthropic error ${response.status}`);
  }

  const text = data.content?.find((b) => b.type === 'text')?.text?.trim();
  if (!text) throw new Error('Empty Claude response');
  return text;
}

/** Vercel Serverless: POST /api/feedback（单文件，无相对路径 import） */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  console.log('[api/feedback] handler start');

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { feedbackPrompt, scenarioTitle, messages } = parseJsonBody<FeedbackBody>(req);

    if (!feedbackPrompt || !scenarioTitle || !Array.isArray(messages)) {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const transcript = messages
      .map((m) => `${m.role === 'assistant' ? 'AI' : 'User'}: ${m.content}`)
      .join('\n\n');

    const prompt = `${feedbackPrompt}\n\n---\nScenario: ${scenarioTitle}\n\nConversation transcript:\n\n${transcript}`;
    const report = await callClaude(prompt);

    res.status(200).json({ report });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[api/feedback] ERROR:', message);
    res.status(500).json({ error: message });
  }
}

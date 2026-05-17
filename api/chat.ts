import type { VercelRequest, VercelResponse } from '@vercel/node';

const CLAUDE_MODEL = 'claude-sonnet-4-20250514';
const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

interface ChatBody {
  systemPrompt: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function parseJsonBody<T>(req: VercelRequest): T {
  const raw = req.body;
  console.log('[api/chat] body type:', typeof raw);

  if (raw === undefined || raw === null || raw === '') {
    throw new Error('Empty request body');
  }
  if (typeof raw === 'string') return JSON.parse(raw) as T;
  if (Buffer.isBuffer(raw)) return JSON.parse(raw.toString('utf8')) as T;
  if (typeof raw === 'object') return raw as T;
  throw new Error(`Unsupported body type: ${typeof raw}`);
}

function getApiKey(): string {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) {
    throw new Error('ANTHROPIC_API_KEY is not set on Vercel');
  }
  return key;
}

function normalizeMessages(systemPrompt: string, messages: ChatMessage[]) {
  const systemParts = [systemPrompt];
  let rest = [...messages];

  while (rest.length > 0 && rest[0].role === 'assistant') {
    systemParts.push(`[You already said]: ${rest[0].content}`);
    rest = rest.slice(1);
  }
  if (rest.length === 0) throw new Error('No user message');

  const normalized: ChatMessage[] = [];
  for (const msg of rest) {
    const last = normalized[normalized.length - 1];
    if (last && last.role === msg.role) {
      last.content += `\n${msg.content}`;
    } else {
      normalized.push({ ...msg });
    }
  }
  return { system: systemParts.join('\n\n'), messages: normalized };
}

async function callClaude(payload: Record<string, unknown>): Promise<string> {
  const apiKey = getApiKey();
  console.log('[api/chat] calling Anthropic, key length:', apiKey.length);

  const response = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify(payload),
  });

  const rawText = await response.text();
  console.log('[api/chat] Anthropic status:', response.status);

  const data = JSON.parse(rawText) as {
    content?: { type: string; text?: string }[];
    error?: { message?: string };
    message?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.error?.message ?? data.message ?? `Anthropic error ${response.status}`,
    );
  }

  const text = data.content?.find((b) => b.type === 'text')?.text?.trim();
  if (!text) throw new Error('Empty Claude response');
  return text;
}

/** Vercel Serverless: POST /api/chat（单文件，无相对路径 import） */
export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  console.log('[api/chat] handler start, method:', req.method);

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const { systemPrompt, messages } = parseJsonBody<ChatBody>(req);
    console.log('[api/chat] roles:', messages.map((m) => m.role).join(', '));

    if (!systemPrompt || !messages?.length) {
      res.status(400).json({ error: 'Invalid request body' });
      return;
    }

    const { system, messages: normalized } = normalizeMessages(systemPrompt, messages);
    const reply = await callClaude({
      model: CLAUDE_MODEL,
      max_tokens: 512,
      system,
      messages: normalized,
    });

    console.log('[api/chat] success');
    res.status(200).json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    console.error('[api/chat] ERROR:', message);
    if (err instanceof Error) console.error('[api/chat] stack:', err.stack);
    res.status(500).json({ error: message });
  }
}

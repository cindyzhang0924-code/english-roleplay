import type { VercelRequest } from '@vercel/node';

// --- env ---

export function getAnthropicApiKey(): string {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey || apiKey === 'sk-ant-...') {
    throw new Error(
      'ANTHROPIC_API_KEY 未配置。请在 Vercel → Settings → Environment Variables 添加后 Redeploy',
    );
  }
  return apiKey;
}

// --- parse body ---

export function parseJsonBody<T>(req: VercelRequest): T {
  const raw = req.body;
  console.log('[parseJsonBody] typeof body:', typeof raw, 'isBuffer:', Buffer.isBuffer(raw));

  if (raw === undefined || raw === null || raw === '') {
    throw new Error('Empty request body');
  }
  if (typeof raw === 'string') {
    return JSON.parse(raw) as T;
  }
  if (Buffer.isBuffer(raw)) {
    return JSON.parse(raw.toString('utf8')) as T;
  }
  if (typeof raw === 'object') {
    if (Object.keys(raw as object).length === 0) {
      throw new Error('Request body is an empty object');
    }
    return raw as T;
  }
  throw new Error(`Unsupported body type: ${typeof raw}`);
}

// --- messages ---

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export function normalizeMessagesForAnthropic(
  systemPrompt: string,
  messages: ChatMessage[],
): { system: string; messages: ChatMessage[] } {
  const systemParts = [systemPrompt];
  let rest = [...messages];

  while (rest.length > 0 && rest[0].role === 'assistant') {
    systemParts.push(
      `[You already opened the conversation with]: ${rest[0].content}`,
    );
    rest = rest.slice(1);
  }

  if (rest.length === 0) {
    throw new Error('At least one user message is required');
  }

  const normalized: ChatMessage[] = [];
  for (const msg of rest) {
    const last = normalized[normalized.length - 1];
    if (last && last.role === msg.role) {
      last.content += `\n${msg.content}`;
    } else {
      normalized.push({ ...msg });
    }
  }

  if (normalized[0].role !== 'user') {
    throw new Error('Messages must start with a user turn after normalization');
  }

  return { system: systemParts.join('\n\n'), messages: normalized };
}

// --- Claude API (fetch, Vercel-safe) ---

const CLAUDE_MODEL = 'claude-sonnet-4-20250514';
const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

interface ClaudeResponse {
  content?: { type: string; text?: string }[];
  error?: { type: string; message: string };
  message?: string;
}

async function callClaude(payload: Record<string, unknown>): Promise<string> {
  const apiKey = getAnthropicApiKey();
  console.log('[claude] model:', payload.model, 'key length:', apiKey.length);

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
  console.log('[claude] status:', response.status, 'preview:', rawText.slice(0, 200));

  let data: ClaudeResponse;
  try {
    data = JSON.parse(rawText) as ClaudeResponse;
  } catch {
    throw new Error(`Anthropic non-JSON (${response.status}): ${rawText.slice(0, 120)}`);
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message ?? data.message ?? `Anthropic error (${response.status})`,
    );
  }

  const text = data.content?.find((b) => b.type === 'text')?.text?.trim();
  if (!text) throw new Error('Empty response from Claude');
  return text;
}

export async function chatWithClaude(options: {
  systemPrompt: string;
  messages: ChatMessage[];
  maxTokens?: number;
}): Promise<string> {
  const { system, messages } = normalizeMessagesForAnthropic(
    options.systemPrompt,
    options.messages,
  );
  console.log('[claude] normalized count:', messages.length, 'first:', messages[0]?.role);

  return callClaude({
    model: CLAUDE_MODEL,
    max_tokens: options.maxTokens ?? 512,
    system,
    messages,
  });
}

export async function feedbackFromClaude(prompt: string): Promise<string> {
  return callClaude({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });
}

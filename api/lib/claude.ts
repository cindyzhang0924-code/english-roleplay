import { getAnthropicApiKey } from './env';
import type { ChatMessage } from './messages';
import { normalizeMessagesForAnthropic } from './messages';

export const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

interface ClaudeResponse {
  content?: { type: string; text?: string }[];
  error?: { type: string; message: string };
  type?: string;
  message?: string;
}

function getApiKey(): string {
  return getAnthropicApiKey();
}

async function callClaude(payload: Record<string, unknown>): Promise<string> {
  const apiKey = getApiKey();
  console.log('[claude] calling API, model:', payload.model, 'key length:', apiKey.length);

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
  console.log('[claude] status:', response.status, 'body preview:', rawText.slice(0, 200));

  let data: ClaudeResponse;
  try {
    data = JSON.parse(rawText) as ClaudeResponse;
  } catch {
    throw new Error(`Anthropic returned non-JSON (${response.status}): ${rawText.slice(0, 120)}`);
  }

  if (!response.ok) {
    const msg =
      data.error?.message ??
      data.message ??
      `Anthropic API error (${response.status})`;
    throw new Error(msg);
  }

  const text = data.content?.find((b) => b.type === 'text')?.text?.trim();
  if (!text) {
    throw new Error('Empty response from Claude');
  }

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

  console.log('[claude] normalized message count:', messages.length);
  console.log('[claude] first role:', messages[0]?.role);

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

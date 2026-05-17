import { getAnthropicApiKey } from './env';
import { getDevApiKeyOverride } from './env-dev';

function resolveApiKey(): string {
  return getDevApiKeyOverride() ?? getAnthropicApiKey();
}

export const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ClaudeResponse {
  content?: { type: string; text?: string }[];
  error?: { type: string; message: string };
}

async function callClaude(payload: Record<string, unknown>): Promise<string> {
  const response = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': resolveApiKey(),
      'anthropic-version': ANTHROPIC_VERSION,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as ClaudeResponse;

  if (!response.ok) {
    const msg = data.error?.message ?? `Anthropic API error (${response.status})`;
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
  messages: ClaudeMessage[];
  maxTokens?: number;
}): Promise<string> {
  return callClaude({
    model: CLAUDE_MODEL,
    max_tokens: options.maxTokens ?? 512,
    system: options.systemPrompt,
    messages: options.messages,
  });
}

export async function feedbackFromClaude(prompt: string): Promise<string> {
  return callClaude({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });
}

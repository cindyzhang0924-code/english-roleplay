import Anthropic from '@anthropic-ai/sdk';
import { getAnthropicApiKey } from './env';

export const CLAUDE_MODEL = 'claude-sonnet-4-20250514';

export function getAnthropicClient(): Anthropic {
  return new Anthropic({ apiKey: getAnthropicApiKey() });
}

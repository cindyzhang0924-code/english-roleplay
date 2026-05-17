export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Anthropic messages API 要求：
 * 1. 第一条必须是 user
 * 2. user / assistant 严格交替
 */
export function normalizeMessagesForAnthropic(
  systemPrompt: string,
  messages: ChatMessage[],
): { system: string; messages: ChatMessage[] } {
  const systemParts = [systemPrompt];
  let rest = [...messages];

  // 开头的 assistant（如场景开场白）并入 system，不放进 messages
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
      // 合并连续同角色（防御性处理）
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

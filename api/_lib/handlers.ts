import { CLAUDE_MODEL, getAnthropicClient } from './anthropic';

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
  ) {
    super(message);
  }
}

interface ChatBody {
  systemPrompt: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
}

interface FeedbackBody {
  feedbackPrompt: string;
  scenarioTitle: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
}

function formatTranscript(
  messages: { role: string; content: string }[],
): string {
  return messages
    .map((m) => `${m.role === 'assistant' ? 'AI' : 'User'}: ${m.content}`)
    .join('\n\n');
}

export async function handleChat(body: ChatBody): Promise<{ reply: string }> {
  const { systemPrompt, messages } = body;

  if (!systemPrompt || !Array.isArray(messages) || messages.length === 0) {
    throw new ApiError('Invalid request body', 400);
  }

  const client = getAnthropicClient();

  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 512,
    system: systemPrompt,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  const reply = textBlock?.type === 'text' ? textBlock.text.trim() : '';

  if (!reply) {
    throw new ApiError('Empty response from Claude', 502);
  }

  return { reply };
}

export async function handleFeedback(
  body: FeedbackBody,
): Promise<{ report: string }> {
  const { feedbackPrompt, scenarioTitle, messages } = body;

  if (!feedbackPrompt || !scenarioTitle || !Array.isArray(messages)) {
    throw new ApiError('Invalid request body', 400);
  }

  const client = getAnthropicClient();
  const transcript = formatTranscript(messages);

  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 1024,
    messages: [
      {
        role: 'user',
        content: `${feedbackPrompt}\n\n---\nScenario: ${scenarioTitle}\n\nConversation transcript:\n\n${transcript}`,
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === 'text');
  const report = textBlock?.type === 'text' ? textBlock.text.trim() : '';

  if (!report) {
    throw new ApiError('Empty feedback from Claude', 502);
  }

  return { report };
}

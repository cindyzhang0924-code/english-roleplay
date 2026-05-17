import type { VercelRequest, VercelResponse } from '@vercel/node';
import { feedbackFromClaude } from './lib/claude';
import { parseJsonBody } from './lib/parse-body';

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { feedbackPrompt, scenarioTitle, messages } =
      parseJsonBody<FeedbackBody>(req);

    if (!feedbackPrompt || !scenarioTitle || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Invalid request body' });
    }

    const transcript = formatTranscript(messages);
    const prompt = `${feedbackPrompt}\n\n---\nScenario: ${scenarioTitle}\n\nConversation transcript:\n\n${transcript}`;

    const report = await feedbackFromClaude(prompt);

    return res.status(200).json({ report });
  } catch (err) {
    console.error('[api/feedback]', err);
    const message =
      err instanceof Error ? err.message : 'Internal server error';
    return res.status(500).json({ error: message });
  }
}

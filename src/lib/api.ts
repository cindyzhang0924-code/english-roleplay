import type { Message } from '../types';

interface ChatRequest {
  systemPrompt: string;
  messages: Pick<Message, 'role' | 'content'>[];
}

interface ChatResponse {
  reply: string;
}

interface FeedbackRequest {
  feedbackPrompt: string;
  scenarioTitle: string;
  messages: Pick<Message, 'role' | 'content'>[];
}

interface FeedbackResponse {
  report: string;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(
      (err as { error?: string }).error ?? `Request failed (${res.status})`,
    );
  }

  return res.json() as Promise<T>;
}

export function sendChatMessage(req: ChatRequest): Promise<ChatResponse> {
  return postJson<ChatResponse>('/api/chat', req);
}

export function requestFeedback(req: FeedbackRequest): Promise<FeedbackResponse> {
  return postJson<FeedbackResponse>('/api/feedback', req);
}

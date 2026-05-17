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

  const text = await res.text();

  let data: { error?: string } & Partial<T>;
  try {
    data = text ? (JSON.parse(text) as typeof data) : {};
  } catch {
    throw new Error(
      `服务器返回异常 (${res.status})，API 可能未部署。请在浏览器打开 /api/health 检查`,
    );
  }

  if (!res.ok) {
    throw new Error(data.error ?? `请求失败 (${res.status})`);
  }

  return data as T;
}

export function sendChatMessage(req: ChatRequest): Promise<ChatResponse> {
  return postJson<ChatResponse>('/api/chat', req);
}

export function requestFeedback(req: FeedbackRequest): Promise<FeedbackResponse> {
  return postJson<FeedbackResponse>('/api/feedback', req);
}

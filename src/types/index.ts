export type MessageRole = 'assistant' | 'user';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
}

export type AppPhase = 'select' | 'chat' | 'feedback';

export interface Scenario {
  id: string;
  title: string;
  titleEn: string;
  description: string;
  emoji: string;
  aiRole: string;
  userRole: string;
  openingLine: string;
  systemPrompt: string;
  feedbackPrompt: string;
}

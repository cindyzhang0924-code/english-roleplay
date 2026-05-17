import type { Scenario } from '../types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'cafe',
    title: '咖啡馆点单',
    titleEn: 'Ordering at a Café',
    description: '在咖啡馆向店员点咖啡和点心，练习日常点餐表达。',
    emoji: '☕',
    aiRole: 'Barista',
    userRole: 'Customer',
    openingLine:
      "Hi there! Welcome to Sunny Brew. What can I get started for you today?",
    systemPrompt: `You are a friendly barista at a cozy coffee shop called "Sunny Brew".
Stay in character as the barista. Keep replies concise (1-3 sentences), natural, and conversational.
Gently guide the customer (the user) to order drinks or food. Use everyday English.
If the user writes in Chinese, politely encourage them to try English but still respond helpfully.
Do not break character or give grammar lessons unless asked.`,
    feedbackPrompt: `The user practiced ordering at a café in English. Review the full conversation.
Give constructive feedback in Chinese with these sections:
1. Overall performance (1-2 sentences)
2. What went well (bullet points)
3. More natural / idiomatic expressions (show original phrase → better alternative, with brief explanation)
4. 1-2 phrases to remember for next time
Keep it encouraging and practical. Use markdown formatting.`,
  },
  {
    id: 'meeting',
    title: '职场会议',
    titleEn: 'Workplace Meeting',
    description: '参加项目进度会议，汇报进展并讨论下一步计划。',
    emoji: '💼',
    aiRole: 'Project Manager',
    userRole: 'Team Member',
    openingLine:
      "Good morning, everyone. Let's kick off our weekly sync. Could you walk us through your progress on the current sprint?",
    systemPrompt: `You are a professional project manager running a weekly team sync meeting.
Stay in character. Keep replies concise (2-4 sentences), professional but not overly formal.
Ask follow-up questions about progress, blockers, and timelines. Use common workplace English.
If the user writes in Chinese, politely encourage English but continue the meeting naturally.
Do not break character.`,
    feedbackPrompt: `The user practiced participating in a workplace meeting in English. Review the full conversation.
Give constructive feedback in Chinese with these sections:
1. Overall performance (1-2 sentences)
2. What went well (bullet points)
3. More professional / natural workplace expressions (original → better, with brief note)
4. 1-2 phrases useful in meetings
Use markdown formatting. Be encouraging.`,
  },
  {
    id: 'friends',
    title: '和朋友闲聊',
    titleEn: 'Chatting with Friends',
    description: '和老朋友聊近况、周末计划和兴趣爱好，轻松自然。',
    emoji: '💬',
    aiRole: 'Friend (Alex)',
    userRole: 'You',
    openingLine:
      "Hey! Long time no see! How have you been? Anything exciting going on lately?",
    systemPrompt: `You are Alex, the user's close friend catching up casually.
Stay in character. Use relaxed, friendly English (1-3 sentences per reply).
Ask about their life, hobbies, weekend plans, etc. Use contractions and casual expressions naturally.
If the user writes in Chinese, tease them lightly to use English but keep the chat going.
Do not break character or sound like a teacher.`,
    feedbackPrompt: `The user practiced casual conversation with a friend in English. Review the full conversation.
Give constructive feedback in Chinese with these sections:
1. Overall performance (1-2 sentences)
2. What sounded natural (bullet points)
3. More native / casual alternatives (original → better, brief explanation)
4. 1-2 slang or colloquial phrases they could try
Use markdown formatting. Keep tone friendly and encouraging.`,
  },
];

export function getScenarioById(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

import { useCallback, useState } from 'react';
import ChatView from './components/ChatView';
import FeedbackReport from './components/FeedbackReport';
import SceneSelector from './components/SceneSelector';
import { sendChatMessage, requestFeedback } from './lib/api';
import type { AppPhase, Message, Scenario } from './types';

function newId(): string {
  return crypto.randomUUID();
}

export default function App() {
  const [phase, setPhase] = useState<AppPhase>('select');
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackReport, setFeedbackReport] = useState('');

  const resetAll = useCallback(() => {
    setPhase('select');
    setScenario(null);
    setMessages([]);
    setIsLoading(false);
    setError(null);
    setFeedbackReport('');
  }, []);

  function handleSelectScenario(selected: Scenario) {
    setScenario(selected);
    setMessages([
      {
        id: newId(),
        role: 'assistant',
        content: selected.openingLine,
      },
    ]);
    setError(null);
    setPhase('chat');
  }

  async function handleSend(text: string) {
    if (!scenario) return;

    const userMessage: Message = {
      id: newId(),
      role: 'user',
      content: text,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setIsLoading(true);
    setError(null);

    try {
      const { reply } = await sendChatMessage({
        systemPrompt: scenario.systemPrompt,
        messages: nextMessages.map(({ role, content }) => ({ role, content })),
      });

      setMessages((prev) => [
        ...prev,
        { id: newId(), role: 'assistant', content: reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '发送失败，请重试');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleEndPractice() {
    if (!scenario || messages.length < 2) return;

    setPhase('feedback');
    setFeedbackReport('');
    setIsLoading(true);
    setError(null);

    try {
      const { report } = await requestFeedback({
        feedbackPrompt: scenario.feedbackPrompt,
        scenarioTitle: scenario.title,
        messages: messages.map(({ role, content }) => ({ role, content })),
      });
      setFeedbackReport(report);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取反馈失败，请重试');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              English Roleplay
            </h1>
            <p className="text-xs text-slate-500">英语口语 · 角色扮演练习</p>
          </div>
          {phase !== 'select' && (
            <button
              type="button"
              onClick={resetAll}
              className="text-sm text-slate-500 hover:text-indigo-600"
            >
              返回首页
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        {phase === 'select' && (
          <SceneSelector onSelect={handleSelectScenario} />
        )}

        {phase === 'chat' && scenario && (
          <ChatView
            scenario={scenario}
            messages={messages}
            isLoading={isLoading}
            error={error}
            onSend={handleSend}
            onEndPractice={handleEndPractice}
            onBack={resetAll}
          />
        )}

        {phase === 'feedback' && scenario && (
          <FeedbackReport
            scenarioTitle={scenario.title}
            report={feedbackReport}
            isLoading={isLoading}
            error={error}
            onRestart={resetAll}
          />
        )}
      </main>
    </div>
  );
}

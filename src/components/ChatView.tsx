import { useEffect, useRef, useState, type FormEvent } from 'react';
import MessageBubble from './MessageBubble';
import type { Message, Scenario } from '../types';

interface ChatViewProps {
  scenario: Scenario;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
  onSend: (text: string) => void;
  onEndPractice: () => void;
  onBack: () => void;
}

export default function ChatView({
  scenario,
  messages,
  isLoading,
  error,
  onSend,
  onEndPractice,
  onBack,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const canSend = input.trim().length > 0 && !isLoading;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    onSend(text);
    setInput('');
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <header className="mb-4 flex shrink-0 items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200/80">
        <div className="min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="mb-0.5 text-xs text-slate-500 hover:text-indigo-600"
          >
            ← 换场景
          </button>
          <h2 className="truncate text-lg font-semibold text-slate-900">
            {scenario.emoji} {scenario.title}
          </h2>
          <p className="text-xs text-slate-500">
            {scenario.aiRole} · {scenario.titleEn}
          </p>
        </div>
        <button
          type="button"
          onClick={onEndPractice}
          disabled={isLoading || messages.length < 2}
          className="shrink-0 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          结束练习
        </button>
      </header>

      <div
        className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-xl bg-slate-100/80 p-4"
        role="log"
        aria-live="polite"
      >
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} aiLabel={scenario.aiRole} />
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-md bg-white px-4 py-3 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200/80">
              <span className="inline-flex gap-1">
                <span className="animate-bounce">·</span>
                <span className="animate-bounce [animation-delay:0.15s]">·</span>
                <span className="animate-bounce [animation-delay:0.3s]">·</span>
              </span>
              <span className="ml-2">{scenario.aiRole} 正在输入…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p className="mt-2 shrink-0 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-3 flex shrink-0 gap-2 rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200/80"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your reply in English…"
          disabled={isLoading}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-[15px] outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          发送
        </button>
      </form>
    </div>
  );
}

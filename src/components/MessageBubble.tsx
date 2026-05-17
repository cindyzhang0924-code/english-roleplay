import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  aiLabel: string;
}

export default function MessageBubble({ message, aiLabel }: MessageBubbleProps) {
  const isAi = message.role === 'assistant';

  return (
    <div className={`flex ${isAi ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[85%] sm:max-w-[75%] ${
          isAi ? 'flex flex-row gap-2.5' : 'flex flex-row-reverse gap-2.5'
        }`}
      >
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
            isAi
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-emerald-100 text-emerald-700'
          }`}
        >
          {isAi ? 'AI' : '你'}
        </div>
        <div>
          <p
            className={`mb-1 text-xs font-medium ${
              isAi ? 'text-indigo-600' : 'text-emerald-600'
            } ${isAi ? 'text-left' : 'text-right'}`}
          >
            {isAi ? aiLabel : 'You'}
          </p>
          <div
            className={`rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed shadow-sm ${
              isAi
                ? 'rounded-tl-md bg-white text-slate-800 ring-1 ring-slate-200/80'
                : 'rounded-tr-md bg-indigo-600 text-white'
            }`}
          >
            {message.content}
          </div>
        </div>
      </div>
    </div>
  );
}

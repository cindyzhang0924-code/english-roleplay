import { SCENARIOS } from '../data/scenarios';
import type { Scenario } from '../types';

interface SceneSelectorProps {
  onSelect: (scenario: Scenario) => void;
}

export default function SceneSelector({ onSelect }: SceneSelectorProps) {
  return (
    <section className="mx-auto w-full max-w-3xl">
      <header className="mb-8 text-center">
        <p className="mb-2 text-sm font-medium tracking-wide text-indigo-600 uppercase">
          Step 1
        </p>
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          选择练习场景
        </h2>
        <p className="mt-2 text-slate-600">
          选一个场景，AI 会扮演对应角色与你对话
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-1">
        {SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            type="button"
            onClick={() => onSelect(scenario)}
            className="group flex w-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <span
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-2xl transition group-hover:bg-indigo-100"
              aria-hidden
            >
              {scenario.emoji}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-lg font-semibold text-slate-900">
                  {scenario.title}
                </h3>
                <span className="text-sm text-slate-500">{scenario.titleEn}</span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {scenario.description}
              </p>
              <p className="mt-2 text-xs text-indigo-600">
                AI 扮演：{scenario.aiRole} · 你扮演：{scenario.userRole}
              </p>
            </div>
            <span className="mt-1 shrink-0 text-slate-400 transition group-hover:text-indigo-500">
              →
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

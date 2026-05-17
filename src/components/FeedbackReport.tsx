interface FeedbackReportProps {
  scenarioTitle: string;
  report: string;
  isLoading: boolean;
  error: string | null;
  onRestart: () => void;
}

export default function FeedbackReport({
  scenarioTitle,
  report,
  isLoading,
  error,
  onRestart,
}: FeedbackReportProps) {
  return (
    <section className="mx-auto w-full max-w-2xl">
      <header className="mb-6 text-center">
        <p className="mb-2 text-sm font-medium tracking-wide text-emerald-600 uppercase">
          练习反馈
        </p>
        <h2 className="text-2xl font-bold text-slate-900">「{scenarioTitle}」总结</h2>
        <p className="mt-2 text-slate-600">AI 根据你的对话给出的地道表达建议</p>
      </header>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80">
        {isLoading && (
          <div className="flex flex-col items-center gap-3 py-12 text-slate-500">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
            <p>正在生成反馈报告…</p>
          </div>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        {!isLoading && !error && report && (
          <article className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-700">
            {report}
          </article>
        )}
      </div>

      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={onRestart}
          className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          再练一次
        </button>
      </div>
    </section>
  );
}

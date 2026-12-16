import React, { useState, useEffect } from "react";

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json?.message || json?.error || `Request failed (${res.status})`);
  }
  return (json?.data ?? json) as T;
}

export interface DatasetQuestionItem {
  id: string;
  slug: string;
  skill: string;
  externalQuestionId: number;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  language: string;
  description: string;
  boilerplate: string;
  javaStarter?: string | null;
  pythonStarter?: string | null;
  cStarter?: string | null;
  cppStarter?: string | null;
  schema: string | null;
  fileName: string | null;
  sampleTest: {
    id: string;
    input: string;
    expectedOutput: string;
    setup: string | null;
    testCode: string | null;
  } | null;
  solved: boolean;
}

interface DatasetTestCaseResult {
  testCaseId: string;
  passed: boolean;
  verdict: string;
  actualOutput?: string;
  expectedOutput?: string;
  error?: string;
  executionTimeMs?: number;
  isHidden: boolean;
}

interface DatasetExecutionResponse {
  verdict:
    | "PASSED"
    | "WRONG_ANSWER"
    | "COMPILE_ERROR"
    | "RUNTIME_ERROR"
    | "TIMEOUT"
    | "SERVICE_UNAVAILABLE";
  passedCount: number;
  totalCount: number;
  message: string;
  executionTimeMs: number;
  results: DatasetTestCaseResult[];
}

interface DatasetQuestionViewProps {
  question: DatasetQuestionItem;
  onBack: () => void;
  onSolved: (questionId: string) => void;
}

const VERDICT_BADGE: Record<string, { label: string; cls: string }> = {
  PASSED: { label: "Accepted", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  WRONG_ANSWER: { label: "Wrong Answer", cls: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  COMPILE_ERROR: { label: "Compile Error", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  RUNTIME_ERROR: { label: "Runtime Error", cls: "bg-orange-500/15 text-orange-400 border-orange-500/30" },
  TIMEOUT: { label: "Time Limit Exceeded", cls: "bg-purple-500/15 text-purple-400 border-purple-500/30" },
  SERVICE_UNAVAILABLE: {
    label: "Service Unavailable",
    cls: "bg-slate-500/20 text-slate-300 border-slate-500/40",
  },
};

const LANG_OPTIONS = [
  { key: "JAVA", label: "Java" },
  { key: "PYTHON", label: "Python 3" },
  { key: "C", label: "C" },
  { key: "CPP", label: "C++17" },
] as const;

type EditorLang = (typeof LANG_OPTIONS)[number]["key"];

function getStarterForLang(q: DatasetQuestionItem, lang: EditorLang): string {
  if (lang === "JAVA" && q.javaStarter) return q.javaStarter;
  if (lang === "PYTHON" && q.pythonStarter) return q.pythonStarter;
  if (lang === "C" && q.cStarter) return q.cStarter;
  if (lang === "CPP" && q.cppStarter) return q.cppStarter;
  return q.boilerplate;
}

export const DatasetQuestionView: React.FC<DatasetQuestionViewProps> = ({
  question,
  onBack,
  onSolved,
}) => {
  const hasMultiLang = Boolean(
    question.javaStarter || question.pythonStarter || question.cStarter || question.cppStarter
  );
  const defaultLang: EditorLang =
    question.language?.toUpperCase() === "JAVA"
      ? "JAVA"
      : question.language?.toUpperCase() === "PYTHON"
      ? "PYTHON"
      : question.language?.toUpperCase() === "C"
      ? "C"
      : "CPP";

  const [selectedLang, setSelectedLang] = useState<EditorLang>(defaultLang);
  const [code, setCode] = useState(() => getStarterForLang(question, defaultLang));
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [execResult, setExecResult] = useState<DatasetExecutionResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    const nextLang: EditorLang =
      question.language?.toUpperCase() === "JAVA"
        ? "JAVA"
        : question.language?.toUpperCase() === "PYTHON"
        ? "PYTHON"
        : question.language?.toUpperCase() === "C"
        ? "C"
        : "CPP";
    setSelectedLang(nextLang);
    setCode(getStarterForLang(question, nextLang));
    setExecResult(null);
    setApiError(null);
  }, [question.id, question.boilerplate, question.language]);

  const handleSelectLang = (lang: EditorLang) => {
    setSelectedLang(lang);
    setCode(getStarterForLang(question, lang));
    setExecResult(null);
    setApiError(null);
  };

  const handleRun = async () => {
    setIsRunning(true);
    setApiError(null);
    try {
      const res = await apiFetch<DatasetExecutionResponse>(
        `/api/practice/coding/dataset/${question.id}/run`,
        {
          method: "POST",
          body: JSON.stringify({ code, language: hasMultiLang ? selectedLang : question.language }),
        }
      );
      setExecResult(res);
    } catch (err: any) {
      setApiError(err?.message || "Failed to run sample test.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setApiError(null);
    try {
      const res = await apiFetch<DatasetExecutionResponse>(
        `/api/practice/coding/dataset/${question.id}/submit`,
        {
          method: "POST",
          body: JSON.stringify({ code, language: hasMultiLang ? selectedLang : question.language }),
        }
      );
      setExecResult(res);
      if (res.verdict === "PASSED") {
        onSolved(question.id);
      }
    } catch (err: any) {
      setApiError(err?.message || "Failed to submit solution.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const badge = execResult ? VERDICT_BADGE[execResult.verdict] || VERDICT_BADGE.RUNTIME_ERROR : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-bold text-on-surface"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to {question.skill}
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-surface-container-low text-on-surface-variant uppercase">
            {question.language}
          </span>
          <span
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase ${
              question.difficulty === "EASY"
                ? "bg-emerald-500/15 text-emerald-400"
                : question.difficulty === "MEDIUM"
                ? "bg-amber-500/15 text-amber-400"
                : "bg-rose-500/15 text-rose-400"
            }`}
          >
            {question.difficulty}
          </span>
          {question.solved && (
            <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-500/20 text-emerald-400">
              Solved
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Description & Sample */}
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-black text-on-surface">
            {question.externalQuestionId}. {question.title}
          </h2>
          <p className="text-sm text-on-surface-variant whitespace-pre-wrap leading-relaxed">
            {question.description}
          </p>

          {question.schema && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-outline">Schema</div>
              <pre className="p-3 rounded-xl bg-surface-container-low text-xs font-mono overflow-x-auto text-on-surface">
                {question.schema}
              </pre>
            </div>
          )}

          {question.sampleTest && (
            <div className="space-y-2 pt-2 border-t border-surface-container-low">
              <div className="text-xs font-bold uppercase tracking-wider text-outline">
                Sample Test Case
              </div>
              {question.sampleTest.input && (
                <div>
                  <div className="text-[11px] font-semibold text-outline mb-1">Input</div>
                  <pre className="p-2.5 rounded-lg bg-surface-container-low text-xs font-mono overflow-x-auto">
                    {question.sampleTest.input}
                  </pre>
                </div>
              )}
              {question.sampleTest.setup && (
                <div>
                  <div className="text-[11px] font-semibold text-outline mb-1">Setup</div>
                  <pre className="p-2.5 rounded-lg bg-surface-container-low text-xs font-mono overflow-x-auto">
                    {question.sampleTest.setup}
                  </pre>
                </div>
              )}
              {question.sampleTest.expectedOutput && (
                <div>
                  <div className="text-[11px] font-semibold text-outline mb-1">Expected Output</div>
                  <pre className="p-2.5 rounded-lg bg-surface-container-low text-xs font-mono overflow-x-auto">
                    {question.sampleTest.expectedOutput}
                  </pre>
                </div>
              )}
              {question.sampleTest.testCode && (
                <div>
                  <div className="text-[11px] font-semibold text-outline mb-1">Sample Test</div>
                  <pre className="p-2.5 rounded-lg bg-surface-container-low text-xs font-mono overflow-x-auto">
                    {question.sampleTest.testCode}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Editor & Results */}
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-5 space-y-3 flex flex-col">
          {hasMultiLang && (
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-surface-container-low/60 border border-surface-container-low">
              {LANG_OPTIONS.map((opt) => {
                const active = selectedLang === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleSelectLang(opt.key)}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
                      active
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-outline hover:text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-outline">
              {question.fileName || `Solution (${hasMultiLang ? selectedLang : question.language})`}
            </span>
            <button
              onClick={() =>
                setCode(hasMultiLang ? getStarterForLang(question, selectedLang) : question.boilerplate)
              }
              className="text-xs font-semibold text-outline hover:text-on-surface"
            >
              Reset Boilerplate
            </button>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="w-full min-h-[280px] flex-1 p-3 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs border border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />

          <div className="flex items-center justify-end gap-2">
            <button
              onClick={handleRun}
              disabled={isRunning || isSubmitting}
              className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-on-surface disabled:opacity-50"
            >
              {isRunning ? "Running..." : "Run Sample"}
            </button>
            <button
              onClick={handleSubmit}
              disabled={isRunning || isSubmitting}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>

          {apiError && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-400">
              {apiError}
            </div>
          )}

          {execResult && badge && (
            <div className="space-y-2 pt-2 border-t border-surface-container-low">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${badge.cls}`}>
                  {badge.label}
                </span>
                <span className="text-xs text-outline">
                  {execResult.passedCount}/{execResult.totalCount} passed • {execResult.executionTimeMs}ms
                </span>
              </div>

              {execResult.message && execResult.verdict !== "PASSED" && (
                <pre className="p-2.5 rounded-lg bg-surface-container-low text-xs font-mono text-rose-300 whitespace-pre-wrap overflow-x-auto">
                  {execResult.message}
                </pre>
              )}

              <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
                {execResult.results.map((r, idx) => (
                  <div
                    key={r.testCaseId || idx}
                    className={`p-2.5 rounded-lg border text-xs ${
                      r.passed
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                        : "bg-rose-500/10 border-rose-500/20 text-rose-300"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        Test {idx + 1} {r.isHidden ? "(Hidden)" : "(Sample)"}
                      </span>
                      <span>{r.passed ? "PASSED" : r.verdict}</span>
                    </div>
                    {!r.isHidden && !r.passed && r.actualOutput !== undefined && (
                      <div className="mt-1 font-mono text-[11px] opacity-90">
                        Expected: {r.expectedOutput} | Got: {r.actualOutput}
                      </div>
                    )}
                    {r.error && (
                      <div className="mt-1 font-mono text-[11px] opacity-90 whitespace-pre-wrap">
                        {r.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

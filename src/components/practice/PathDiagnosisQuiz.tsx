import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { PATH_QUIZ_QUESTIONS } from '../../data/quizzes';
import { TRADITION_MAP, TRADITIONS } from '../../data/traditions';
import { MASTERS } from '../../data/masters';
import { CLASSIC_CHAPTERS } from '../../data/classics';
import { usePractice } from '../../context/PracticeContext';
import type { TraditionId } from '../../types/cultivation';

const TRADITION_ORDER: TraditionId[] = ['buddhism', 'daoism', 'confucianism', 'yoga'];

export const PathDiagnosisQuiz: React.FC = () => {
  const { pathDiagnosis, savePathDiagnosis, clearPathDiagnosis } = usePractice();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [retaking, setRetaking] = useState(false);

  const showResult = Boolean(pathDiagnosis) && !retaking;
  const totalQ = PATH_QUIZ_QUESTIONS.length;

  const computeAndSave = (finalAnswers: Record<string, number>) => {
    const scores: Record<TraditionId, number> = {
      buddhism: 0,
      daoism: 0,
      confucianism: 0,
      yoga: 0,
    };
    PATH_QUIZ_QUESTIONS.forEach((q) => {
      const optIdx = finalAnswers[q.id];
      if (optIdx === undefined) return;
      const opt = q.options[optIdx];
      if (!opt) return;
      TRADITION_ORDER.forEach((tid) => {
        scores[tid] += opt.weights[tid] ?? 0;
      });
    });

    const sorted = [...TRADITION_ORDER].sort((a, b) => scores[b] - scores[a]);
    savePathDiagnosis({
      primaryTradition: sorted[0],
      secondaryTradition: sorted[1],
      scores,
      completedAt: Date.now(),
    });
    setRetaking(false);
  };

  const recommended = useMemo(() => {
    if (!pathDiagnosis) return null;
    const tr = TRADITION_MAP[pathDiagnosis.primaryTradition];
    const sec = pathDiagnosis.secondaryTradition
      ? TRADITION_MAP[pathDiagnosis.secondaryTradition]
      : undefined;
    const masters = MASTERS.filter((m) => m.traditionId === pathDiagnosis.primaryTradition).slice(0, 3);
    const classics = CLASSIC_CHAPTERS.filter(
      (c) => c.traditionId === pathDiagnosis.primaryTradition,
    ).slice(0, 2);
    const maxScore = Math.max(1, ...TRADITION_ORDER.map((id) => pathDiagnosis.scores[id] ?? 0));
    return { tr, sec, masters, classics, maxScore };
  }, [pathDiagnosis]);

  if (totalQ === 0) {
    return (
      <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
        修学路径诊断题库正在加载中，请稍后再试。
      </div>
    );
  }

  if (showResult && pathDiagnosis && recommended) {
    const primaryAccent = recommended.tr?.accentVar ?? '--accent-jade';
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div
          className="card-editorial rounded-3xl p-6 sm:p-8"
          style={{ borderTop: `4px solid var(${primaryAccent})` }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${primaryAccent}) 14%, transparent)`,
                  color: `var(${primaryAccent})`,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" /> 你的主契合法脉诊断
              </span>
              <h3 className="font-serif-editorial mt-3 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {recommended.tr?.name ?? pathDiagnosis.primaryTradition}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {recommended.tr?.subtitle}
                {recommended.sec ? ` · 辅修推荐：${recommended.sec.name}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setStep(0);
                setRetaking(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 重新测试
            </button>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]">
            {recommended.tr?.summary}
          </p>

          {/* 四脉契合条形分布 */}
          <div className="mt-6 space-y-3">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">四脉契合度分布</div>
            {TRADITIONS.map((t) => {
              const score = pathDiagnosis.scores[t.id] ?? 0;
              const pct = Math.round((score / recommended.maxScore) * 100);
              return (
                <div key={t.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{t.name}</span>
                    <span className="tabular-nums text-[var(--text-muted)]">{score} 分</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(6, pct)}%`,
                        backgroundColor: `var(${t.accentVar})`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 推荐起点 */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="subtle-surface rounded-2xl p-4">
              <div className="text-xs font-semibold text-[var(--text-primary)]">推荐起步宗师</div>
              <div className="mt-2.5 space-y-2">
                {recommended.masters.length > 0 ? (
                  recommended.masters.map((m) => (
                    <Link
                      key={m.id}
                      to={`/master/${m.id}`}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs transition hover:border-[var(--accent-jade)]"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {m.name} · <span className="font-normal text-[var(--text-muted)]">{m.title}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">可在对应法脉页查看宗师列表。</p>
                )}
              </div>
            </div>

            <div className="subtle-surface rounded-2xl p-4">
              <div className="text-xs font-semibold text-[var(--text-primary)]">推荐起点经典</div>
              <div className="mt-2.5 space-y-2">
                {recommended.classics.length > 0 ? (
                  recommended.classics.map((c) => (
                    <Link
                      key={c.id}
                      to={`/reader/${c.id}`}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs transition hover:border-[var(--accent-amber)]"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        《{c.workTitle}》· {c.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </Link>
                  ))
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">前往经典细读室浏览全部篇章。</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link
              to={`/tradition/${pathDiagnosis.primaryTradition}`}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white transition hover:opacity-92"
              style={{ backgroundColor: `var(${primaryAccent})` }}
            >
              进入「{recommended.tr?.shortName}」全景导览 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => {
                clearPathDiagnosis();
                setAnswers({});
                setStep(0);
                setRetaking(true);
              }}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
            >
              清除诊断记录
            </button>
          </div>
        </div>
      </div>
    );
  }

  const question = PATH_QUIZ_QUESTIONS[step];
  const selectedIdx = answers[question.id];

  return (
    <div className="mx-auto max-w-2xl">
      <div className="card-editorial rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-jade)]">
            <Compass className="h-4 w-4" /> 修学路径诊断（{totalQ} 题）
          </span>
          <span className="tabular-nums">
            第 {step + 1} / {totalQ} 题
          </span>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
          <div
            className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-300"
            style={{ width: `${Math.round(((step + 1) / totalQ) * 100)}%` }}
          />
        </div>

        <h3 className="font-serif-editorial mt-6 text-xl font-bold leading-snug text-[var(--text-primary)]">
          {question.prompt}
        </h3>

        <div className="mt-5 space-y-2.5">
          {question.options.map((opt, idx) => {
            const picked = selectedIdx === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const next = { ...answers, [question.id]: idx };
                  setAnswers(next);
                  if (step < totalQ - 1) {
                    setStep((s) => s + 1);
                  } else {
                    computeAndSave(next);
                  }
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  picked
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_11%,var(--bg-surface))]'
                    : 'border-[var(--border-color)] bg-[var(--bg-page)] hover:border-[var(--accent-jade)]/60 hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="text-sm font-semibold text-[var(--text-primary)]">{opt.label}</div>
                {opt.description && (
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{opt.description}</div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between text-xs">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-lg px-3 py-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-40"
          >
            ← 上一题
          </button>
          {pathDiagnosis && (
            <button
              type="button"
              onClick={() => setRetaking(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              返回上次结果
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

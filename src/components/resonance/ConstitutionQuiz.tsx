import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Leaf,
  RotateCcw,
  Sparkles,
  Wind,
} from 'lucide-react';
import {
  CONSTITUTION_QUESTIONS,
  DOSHA_PROFILES,
  TCM_PROFILES,
  evaluateConstitution,
  type DoshaId,
} from '../../data/constitution';
import { usePractice } from '../../context/PracticeContext';

const DOSHA_ORDER: DoshaId[] = ['vata', 'pitta', 'kapha'];

export const ConstitutionQuiz: React.FC = () => {
  const { constitutionResult, saveConstitutionResult, clearConstitutionResult } = usePractice();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [retaking, setRetaking] = useState(false);

  const totalQ = CONSTITUTION_QUESTIONS.length;
  const showResult = Boolean(constitutionResult) && !retaking;

  const resultView = useMemo(() => {
    if (!constitutionResult) return null;
    const tcmPrimary = TCM_PROFILES[constitutionResult.tcmPrimary];
    const tcmSecondary = constitutionResult.tcmSecondary
      ? TCM_PROFILES[constitutionResult.tcmSecondary]
      : undefined;
    const doshaPrimary = DOSHA_PROFILES[constitutionResult.doshaPrimary];
    return { tcmPrimary, tcmSecondary, doshaPrimary };
  }, [constitutionResult]);

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    const nextAnswers = { ...answers, [questionId]: optionIdx };
    setAnswers(nextAnswers);

    if (step < totalQ - 1) {
      setStep(step + 1);
    } else {
      const evaluated = evaluateConstitution(nextAnswers);
      saveConstitutionResult(evaluated);
      setRetaking(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setStep(0);
    setRetaking(true);
  };

  if (totalQ === 0) {
    return (
      <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
        体质双自测题库正在加载中，请稍后再试。
      </div>
    );
  }

  if (showResult && constitutionResult && resultView) {
    const primaryDoshaAccent = resultView.doshaPrimary?.accentVar ?? '--accent-jade';
    const answeredDate = new Date(constitutionResult.completedAt).toLocaleDateString('zh-CN');

    return (
      <div className="space-y-5">
        {/* 顶栏结果概览 */}
        <div className="card-editorial rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--accent-jade)]">
                <Sparkles className="h-3.5 w-3.5" /> 中医体质 × 阿育吠陀三体液双体系报告
              </span>
              <h2 className="font-serif-editorial mt-2.5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {resultView.tcmPrimary.name} · {resultView.doshaPrimary.name.split(' ')[0]} 主导
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                评测日期：{answeredDate}（本自测仅用于传统身心倾向参照，不构成临床医疗诊断）
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 重新自测
              </button>
              <button
                type="button"
                onClick={() => {
                  clearConstitutionResult();
                  setAnswers({});
                  setStep(0);
                  setRetaking(false);
                }}
                className="whitespace-nowrap rounded-xl border border-[var(--border-color)] px-3 py-2 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                清除记录
              </button>
            </div>
          </div>
        </div>

        {/* 双体系结果卡片 */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* 左卡：中医体质详析 */}
          <div
            className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-7"
            style={{ borderTop: '4px solid var(--accent-jade)' }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-jade)]">
                <Leaf className="h-3.5 w-3.5" /> 中医体质
              </span>
              {resultView.tcmSecondary && (
                <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)]">
                  兼夹辅质：{resultView.tcmSecondary.name}
                </span>
              )}
            </div>

            <h3 className="font-serif-editorial mt-3 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              {resultView.tcmPrimary.name}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {resultView.tcmPrimary.tagline}
            </p>

            <div className="mt-4">
              <h4 className="text-xs font-semibold text-[var(--text-primary)]">典型身心信号</h4>
              <div className="mt-2 flex flex-wrap gap-2">
                {resultView.tcmPrimary.signs.map((sign) => (
                  <span
                    key={sign}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)]"
                  >
                    <CheckCircle2 className="h-3 w-3 shrink-0 text-[var(--accent-jade)]" />
                    {sign}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/65 p-4">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">饮食调养</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {resultView.tcmPrimary.dietTip}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/65 p-4">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">作息与情志</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {resultView.tcmPrimary.lifestyleTip}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                to={`/practice?tab=breathing&pattern=${resultView.tcmPrimary.recommendedPatternId}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent-jade)] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              >
                <Wind className="h-3.5 w-3.5" /> 开启匹配调息功法 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/resonance?tab=movement"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                配合动功导引
              </Link>
            </div>
          </div>

          {/* 右卡：印度阿育吠陀三体液分布 */}
          <div
            className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-5"
            style={{ borderTop: `4px solid var(${primaryDoshaAccent})` }}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${primaryDoshaAccent}) 14%, transparent)`,
                  color: `var(${primaryDoshaAccent})`,
                }}
              >
                <Activity className="h-3.5 w-3.5" /> 阿育吠陀 Dosha 三体液
              </span>
            </div>

            <h3 className="font-serif-editorial mt-3 text-xl font-bold text-[var(--text-primary)]">
              {resultView.doshaPrimary.name}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              元素构成：{resultView.doshaPrimary.elements}
            </p>

            {/* 百分比堆叠概览条 */}
            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              {DOSHA_ORDER.map((id) => {
                const profile = DOSHA_PROFILES[id];
                const pct = constitutionResult.doshaScores[id] ?? 0;
                return (
                  <div
                    key={id}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: `var(${profile.accentVar})`,
                    }}
                    title={`${profile.name}：${pct}%`}
                  />
                );
              })}
            </div>

            {/* 三体液逐项条形图 */}
            <div className="mt-4 space-y-3">
              {DOSHA_ORDER.map((id) => {
                const profile = DOSHA_PROFILES[id];
                const pct = constitutionResult.doshaScores[id] ?? 0;
                const isPrimary = constitutionResult.doshaPrimary === id;
                return (
                  <div key={id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`font-medium ${
                          isPrimary ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {profile.name}
                        {isPrimary ? ' · 主导' : ''}
                      </span>
                      <span
                        className="font-semibold tabular-nums"
                        style={{ color: `var(${profile.accentVar})` }}
                      >
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: `var(${profile.accentVar})`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 space-y-2.5 border-t border-[var(--border-color)] pt-4 text-xs leading-relaxed">
              <p className="text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">平衡特质：</span>
                {resultView.doshaPrimary.balancedTraits}
              </p>
              <p className="text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">失衡信号：</span>
                {resultView.doshaPrimary.imbalanceSigns}
              </p>
              <p className="rounded-xl bg-[var(--bg-subtle)] p-3 text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">调衡枢要：</span>
                {resultView.doshaPrimary.balancingKey}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = CONSTITUTION_QUESTIONS[step];
  const progressPct = Math.round(((step + 1) / totalQ) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="card-editorial rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--accent-lotus)]">
              <Sparkles className="h-3.5 w-3.5" /> 中医体质 × 阿育吠陀三体液 · {totalQ} 题双自测
            </span>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              维度：{currentQuestion.dimension}（依据近三个月的自然状态轻快作答即可）
            </p>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
            {step + 1} / {totalQ}
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
          <div
            className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <h3 className="font-serif-editorial mt-6 text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
          {currentQuestion.prompt}
        </h3>

        <div className="mt-5 grid grid-cols-1 gap-3">
          {currentQuestion.options.map((opt, idx) => {
            const chosen = answers[currentQuestion.id] === idx;
            return (
              <button
                key={`${currentQuestion.id}-${idx}`}
                type="button"
                onClick={() => handleSelectOption(currentQuestion.id, idx)}
                className={`group flex items-start justify-between gap-3 rounded-2xl border p-4 text-left text-sm transition-all ${
                  chosen
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] text-[var(--text-primary)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/55 text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <span className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                      chosen
                        ? 'border-[var(--accent-jade)] bg-[var(--accent-jade)] text-white'
                        : 'border-[var(--border-strong)] text-[var(--text-muted)] group-hover:border-[var(--text-secondary)]'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="leading-relaxed">{opt.label}</span>
                </span>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> 上一题
          </button>

          {constitutionResult && retaking && (
            <button
              type="button"
              onClick={() => setRetaking(false)}
              className="text-xs text-[var(--text-muted)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline"
            >
              返回上次结果
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

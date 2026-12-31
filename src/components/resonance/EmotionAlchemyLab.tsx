import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Check,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Volume2,
  Wind,
} from 'lucide-react';
import { naturalAudio } from '../../services/naturalAudio';
import {
  EMOTION_ALCHEMY_CASES,
  type EmotionAlchemyCase,
} from '../../data/alchemy';
import { TRADITION_MAP } from '../../data/traditions';
import { usePractice } from '../../context/PracticeContext';

type AlchemyStage = 1 | 2 | 3;

function getTensionLabel(val: number): string {
  if (val <= 2) return '安宁平缓';
  if (val <= 4) return '轻微波澜';
  if (val <= 6) return '明显紧绷';
  if (val <= 8) return '情绪炽盛';
  return '汹涌难抑';
}

export const EmotionAlchemyLab: React.FC = () => {
  const { completedAlchemy, markAlchemyCompleted, addPracticeLog } =
    usePractice();

  const [selectedId, setSelectedId] = useState<string>(
    EMOTION_ALCHEMY_CASES[0]?.id ?? '',
  );
  const [stage, setStage] = useState<AlchemyStage>(1);
  const [pickedSignals, setPickedSignals] = useState<string[]>([]);
  const [beforeScore, setBeforeScore] = useState<number>(7);
  const [afterScore, setAfterScore] = useState<number>(4);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [expandedStep, setExpandedStep] = useState<number>(0);
  const [logged, setLogged] = useState<boolean>(false);

  const activeCase: EmotionAlchemyCase | undefined = useMemo(
    () =>
      EMOTION_ALCHEMY_CASES.find((c) => c.id === selectedId) ??
      EMOTION_ALCHEMY_CASES[0],
    [selectedId],
  );

  const resetExperiment = (nextId?: string) => {
    if (nextId) setSelectedId(nextId);
    setStage(1);
    setPickedSignals([]);
    setBeforeScore(7);
    setAfterScore(4);
    setCheckedSteps([]);
    setExpandedStep(0);
    setLogged(false);
  };

  const toggleSignal = (sig: string) => {
    setPickedSignals((prev) =>
      prev.includes(sig) ? prev.filter((s) => s !== sig) : [...prev, sig],
    );
  };

  const toggleStepDone = (idx: number) => {
    setCheckedSteps((prev) => {
      const exists = prev.includes(idx);
      const next = exists ? prev.filter((i) => i !== idx) : [...prev, idx];
      if (!exists && activeCase && idx + 1 < activeCase.steps.length) {
        setExpandedStep(idx + 1);
      }
      return next;
    });
  };

  const handleCompleteAndLog = () => {
    if (!activeCase || logged) return;
    markAlchemyCompleted(activeCase.id);
    const delta = beforeScore - afterScore;
    addPracticeLog({
      type: 'contemplation',
      durationMinutes: 5,
      patternId: activeCase.recommendedPatternId,
      note: `烦恼炼金术 · ${activeCase.emotion}（张力 ${beforeScore} → ${afterScore}${delta > 0 ? `，下降 ${delta} 点` : ''}）`,
    });
    setLogged(true);
  };

  if (!activeCase) {
    return (
      <div className="card-editorial rounded-3xl p-8 text-center text-sm text-[var(--text-muted)]">
        烦恼炼金术实验正在载入中…
      </div>
    );
  }

  const delta = beforeScore - afterScore;
  const allStepsDone = activeCase.steps.every((_, idx) =>
    checkedSteps.includes(idx),
  );
  const doneCount = EMOTION_ALCHEMY_CASES.filter((c) =>
    completedAlchemy.includes(c.id),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
            烦恼炼金术 · 四脉转识工坊
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            将现代高频情绪转化为可操作的三阶段实修实验：觉察躯体信号 → 佛道儒瑜伽四步转识 → 前后张力复盘打卡。
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
          <Flame className="h-3.5 w-3.5 text-[var(--accent-cinnabar)]" />
          已炼情绪 {doneCount} / {EMOTION_ALCHEMY_CASES.length}
        </span>
      </div>

      {/* 6 种情绪选择卡 */}
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {EMOTION_ALCHEMY_CASES.map((item) => {
          const isActive = item.id === activeCase.id;
          const isDone = completedAlchemy.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => resetExperiment(item.id)}
              className={`card-editorial flex flex-col justify-between gap-1.5 rounded-2xl p-4 text-left transition ${
                isActive
                  ? 'ring-2 ring-[var(--accent-jade)]'
                  : 'hover:-translate-y-0.5 hover:border-[var(--border-strong)]'
              }`}
              style={{ borderTop: `3px solid var(${item.accentVar})` }}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="font-serif-editorial text-base font-bold"
                  style={{ color: `var(${item.accentVar})` }}
                >
                  {item.emotion}
                </span>
                {isDone && (
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-semibold text-[var(--accent-jade)]">
                    <CheckCircle2 className="h-3 w-3" /> 已炼化
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                {item.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* 3 阶段交互实验工作台 */}
      <section
        key={activeCase.id}
        className="card-editorial animate-fade-up space-y-6 rounded-3xl p-5 sm:p-7"
        style={{ borderTop: `4px solid var(${activeCase.accentVar})` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${activeCase.accentVar}) 14%, transparent)`,
                  color: `var(${activeCase.accentVar})`,
                }}
              >
                炼金实验对象
              </span>
              <span className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                {activeCase.emotion}
              </span>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              常见诱因：{activeCase.triggerExample}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const curStep = activeCase.steps[expandedStep] ?? activeCase.steps[0];
                const script = curStep
                  ? `${activeCase.emotion}转化指引。${curStep.methodName}。${curStep.instruction}。${curStep.somaticCue}`
                  : `${activeCase.emotion}。${activeCase.subtitle}`;
                void naturalAudio.speak(`alchemy::${activeCase.id}::${expandedStep}`, script, {
                  cadence: 'meditative',
                });
              }}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-3 py-1.5 text-xs font-semibold text-[var(--accent-jade)] hover:border-[var(--accent-jade)]"
            >
              <Volume2 className="h-3.5 w-3.5" /> 听引导
            </button>
            <button
              type="button"
              onClick={() => resetExperiment()}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-jade)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 重置本次实验
            </button>
          </div>
        </div>

        {/* 3 阶段导航条 */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1 as AlchemyStage, label: '① 觉察当下' },
            { num: 2 as AlchemyStage, label: '② 四脉步进转识' },
            { num: 3 as AlchemyStage, label: '③ 转化复盘' },
          ].map(({ num, label }) => {
            const active = stage === num;
            const passed = stage > num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => setStage(num)}
                className="rounded-xl border px-2 py-2.5 text-center text-xs font-semibold transition sm:px-3"
                style={{
                  borderColor: active
                    ? `var(${activeCase.accentVar})`
                    : passed
                      ? 'var(--accent-jade)'
                      : 'var(--border-color)',
                  backgroundColor: active
                    ? `color-mix(in srgb, var(${activeCase.accentVar}) 12%, var(--bg-surface))`
                    : passed
                      ? 'color-mix(in srgb, var(--accent-jade) 8%, var(--bg-surface))'
                      : 'var(--bg-subtle)',
                  color: active
                    ? `var(${activeCase.accentVar})`
                    : passed
                      ? 'var(--accent-jade)'
                      : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 阶段 ①：觉察当下 */}
        {stage === 1 && (
          <div className="animate-fade-up space-y-5">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                先暂停评判，勾选你此刻在身体上觉察到的信号（可多选）：
              </div>
              <div className="flex flex-wrap gap-2">
                {activeCase.bodySignals.map((sig) => {
                  const selected = pickedSignals.includes(sig);
                  return (
                    <button
                      key={sig}
                      type="button"
                      onClick={() => toggleSignal(sig)}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition"
                      style={{
                        borderColor: selected
                          ? `var(${activeCase.accentVar})`
                          : 'var(--border-color)',
                        backgroundColor: selected
                          ? `color-mix(in srgb, var(${activeCase.accentVar}) 14%, var(--bg-surface))`
                          : 'var(--bg-surface)',
                        color: selected
                          ? `var(${activeCase.accentVar})`
                          : 'var(--text-secondary)',
                      }}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      {sig}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="subtle-surface space-y-3 rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="alchemy-before-slider"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <Activity className="h-4 w-4" style={{ color: `var(${activeCase.accentVar})` }} />
                  此刻情绪张力前测（1–10）
                </label>
                <span
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums text-white"
                  style={{ backgroundColor: `var(${activeCase.accentVar})` }}
                >
                  {beforeScore} / 10 · {getTensionLabel(beforeScore)}
                </span>
              </div>
              <input
                id="alchemy-before-slider"
                type="range"
                min={1}
                max={10}
                step={1}
                value={beforeScore}
                onChange={(e) => setBeforeScore(Number(e.target.value))}
                className="w-full accent-[var(--accent-jade)]"
              />
              <div className="flex justify-between text-[10px] text-[var(--text-muted)]">
                <span>1 平静如水</span>
                <span>5 明显紧绷</span>
                <span>10 汹涌难抑</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStage(2)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-92"
              >
                进入四脉步进转识 <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 阶段 ②：四脉步进转识 */}
        {stage === 2 && (
          <div className="animate-fade-up space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>依次按 佛 → 道 → 儒 → 瑜伽 完成 4 步实修引导：</span>
              <span className="font-semibold tabular-nums text-[var(--accent-jade)]">
                已完成 {checkedSteps.length} / {activeCase.steps.length} 步
              </span>
            </div>

            <div className="space-y-3">
              {activeCase.steps.map((step, idx) => {
                const tr = TRADITION_MAP[step.traditionId];
                const accent = tr?.accentVar ?? '--accent-jade';
                const isDone = checkedSteps.includes(idx);
                const isExpanded = expandedStep === idx;

                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-2xl border transition"
                    style={{
                      borderColor: isDone
                        ? 'var(--accent-jade)'
                        : isExpanded
                          ? `var(${accent})`
                          : 'var(--border-color)',
                      backgroundColor: 'var(--bg-page)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedStep(isExpanded ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                          style={{
                            backgroundColor: isDone
                              ? 'var(--accent-jade)'
                              : `var(${accent})`,
                          }}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                        </span>
                        <span
                          className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: `color-mix(in srgb, var(${accent}) 14%, transparent)`,
                            color: `var(${accent})`,
                          }}
                        >
                          {tr?.shortName ?? step.traditionId}
                        </span>
                        <span className="truncate font-serif-editorial text-sm font-bold text-[var(--text-primary)] sm:text-[15px]">
                          {step.methodName}
                        </span>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[11px] text-[var(--text-muted)]">
                        {isDone ? '已践行' : isExpanded ? '收起' : '展开引导'}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="space-y-3 border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-4">
                        <p className="text-xs leading-relaxed text-[var(--text-primary)] sm:text-[13px]">
                          {step.instruction}
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed">
                            <div className="mb-1 font-semibold text-[var(--accent-jade)]">
                              躯体锚点
                            </div>
                            <p className="text-[var(--text-secondary)]">
                              {step.somaticCue}
                            </p>
                          </div>
                          <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed">
                            <div className="mb-1 font-semibold text-[var(--accent-indigo)]">
                              神经科学说明
                            </div>
                            <p className="text-[var(--text-secondary)]">
                              {step.scienceNote}
                            </p>
                          </div>
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => toggleStepDone(idx)}
                            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition"
                            style={{
                              backgroundColor: isDone
                                ? 'var(--bg-subtle)'
                                : `var(${accent})`,
                              color: isDone ? 'var(--text-secondary)' : '#ffffff',
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                            {isDone ? '取消勾选此步' : '我已完成此步体证'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStage(1)}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                ← 返回觉察前测
              </button>
              <button
                type="button"
                onClick={() => setStage(3)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-92"
              >
                {allStepsDone ? '进入转化复盘' : `直接复盘（已走 ${checkedSteps.length}/4）`}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 阶段 ③：转化复盘 */}
        {stage === 3 && (
          <div className="animate-fade-up space-y-5">
            <div className="subtle-surface space-y-3 rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="alchemy-after-slider"
                  className="text-xs font-semibold text-[var(--text-primary)]"
                >
                  实修后情绪张力后测（1–10）
                </label>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--accent-jade)] px-2.5 py-0.5 text-xs font-bold tabular-nums text-white">
                  {afterScore} / 10 · {getTensionLabel(afterScore)}
                </span>
              </div>
              <input
                id="alchemy-after-slider"
                type="range"
                min={1}
                max={10}
                step={1}
                value={afterScore}
                onChange={(e) => setAfterScore(Number(e.target.value))}
                className="w-full accent-[var(--accent-jade)]"
              />
              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                    <span>实修前</span>
                    <span className="tabular-nums font-semibold">{beforeScore}/10</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${beforeScore * 10}%`,
                        backgroundColor: `var(${activeCase.accentVar})`,
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                    <span>实修后</span>
                    <span className="tabular-nums font-semibold">{afterScore}/10</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-300"
                      style={{ width: `${afterScore * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3 text-xs">
                <span className="text-[var(--text-secondary)]">
                  情绪张力变化对比：
                </span>
                <span
                  className="font-serif-editorial text-sm font-bold tabular-nums"
                  style={{
                    color:
                      delta > 0
                        ? 'var(--accent-jade)'
                        : delta === 0
                          ? 'var(--accent-indigo)'
                          : 'var(--accent-amber)',
                  }}
                >
                  {delta > 0
                    ? `张力下降 ${delta} 点（${beforeScore} → ${afterScore}）`
                    : delta === 0
                      ? `保持平稳（${beforeScore} → ${afterScore}）`
                      : `已如实觉察波动（${beforeScore} → ${afterScore}）`}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--accent-amber)]/35 bg-[color-mix(in_srgb,var(--accent-amber)_8%,var(--bg-surface))] p-4">
              <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
                <Sparkles className="h-4 w-4" /> 转识整合心法
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                {activeCase.integrationNote}
              </p>
            </div>

            {pickedSignals.length > 0 && (
              <div className="text-[11px] text-[var(--text-muted)]">
                本次标记的躯体信号：{pickedSignals.join('、')}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4">
              <button
                type="button"
                onClick={() => setStage(2)}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                ← 返回四步实修
              </button>

              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/practice?tab=breathing&pattern=${encodeURIComponent(activeCase.recommendedPatternId)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-4 py-2 text-xs font-semibold text-[var(--accent-jade)] hover:opacity-88"
                >
                  <Wind className="h-3.5 w-3.5" /> 跳转推荐调息
                </Link>
                <button
                  type="button"
                  onClick={handleCompleteAndLog}
                  disabled={logged}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    logged
                      ? 'bg-[var(--bg-subtle)] text-[var(--accent-jade)]'
                      : 'bg-[var(--accent-cinnabar)] text-white hover:opacity-92'
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {logged ? '已写入今日实修打卡' : '完成实验并写入实修打卡'}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

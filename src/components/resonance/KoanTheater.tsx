import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  MessageSquareQuote,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { naturalAudio } from '../../services/naturalAudio';
import { KOAN_CASES, type KoanCase, type KoanStance } from '../../data/koans';
import { TRADITION_MAP } from '../../data/traditions';
import { usePractice } from '../../context/PracticeContext';

const STANCE_STYLE: Record<
  KoanStance,
  { accentVar: string; badgeText: string }
> = {
  'present-awareness': { accentVar: '--accent-jade', badgeText: '当下观照' },
  'conceptual-split': { accentVar: '--accent-indigo', badgeText: '分别心' },
  'clinging-being': { accentVar: '--accent-cinnabar', badgeText: '执有' },
  'nihilistic-void': { accentVar: '--accent-lotus', badgeText: '顽空' },
};

export const KoanTheater: React.FC = () => {
  const { completedKoans, markKoanCompleted } = usePractice();
  const [selectedId, setSelectedId] = useState<string>(KOAN_CASES[0]?.id ?? '');
  const [choices, setChoices] = useState<Record<number, number>>({});

  const activeCase: KoanCase | undefined = useMemo(
    () => KOAN_CASES.find((c) => c.id === selectedId) ?? KOAN_CASES[0],
    [selectedId],
  );

  const handleSelectCase = (id: string) => {
    setSelectedId(id);
    setChoices({});
  };

  const handlePickChoice = (roundIdx: number, choiceIdx: number) => {
    if (!activeCase) return;
    const nextChoices = { ...choices, [roundIdx]: choiceIdx };
    setChoices(nextChoices);

    const allRoundsAnswered = activeCase.rounds.every(
      (_, idx) => nextChoices[idx] !== undefined,
    );
    if (allRoundsAnswered) {
      markKoanCompleted(activeCase.id);
    }
  };

  const handleResetCase = () => {
    setChoices({});
  };

  const nextUncompletedCase = useMemo(() => {
    if (!activeCase) return undefined;
    return (
      KOAN_CASES.find(
        (c) => c.id !== activeCase.id && !completedKoans.includes(c.id),
      ) ?? KOAN_CASES.find((c) => c.id !== activeCase.id)
    );
  }, [activeCase, completedKoans]);

  if (!activeCase) {
    return (
      <div className="card-editorial rounded-3xl p-8 text-center text-sm text-[var(--text-muted)]">
        公案剧场典故正在载入中…
      </div>
    );
  }

  const activeTr = TRADITION_MAP[activeCase.traditionId];
  const activeAccent = activeTr?.accentVar ?? '--accent-amber';
  const allCompleted = activeCase.rounds.every(
    (_, idx) => choices[idx] !== undefined,
  );
  const completedCount = KOAN_CASES.filter((c) =>
    completedKoans.includes(c.id),
  ).length;

  return (
    <div className="space-y-6">
      {/* 顶部导览与进度 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
            公案机锋剧场
          </h2>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            六则经典公案与思想实验：两轮多分支抉择，即时照见「执有 / 顽空 / 分别心 / 当下观照」的心境落点。
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
          已参 {completedCount} / {KOAN_CASES.length} 场
        </span>
      </div>

      {/* 6 场公案卡片目录 */}
      <div className="grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {KOAN_CASES.map((item) => {
          const tr = TRADITION_MAP[item.traditionId];
          const accent = tr?.accentVar ?? '--accent-amber';
          const isActive = item.id === activeCase.id;
          const isDone = completedKoans.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectCase(item.id)}
              className={`card-editorial flex flex-col justify-between gap-2 rounded-2xl p-4 text-left transition ${
                isActive
                  ? 'ring-2 ring-[var(--accent-jade)]'
                  : 'hover:-translate-y-0.5 hover:border-[var(--border-strong)]'
              }`}
              style={{ borderTop: `3px solid var(${accent})` }}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${accent}) 14%, transparent)`,
                    color: `var(${accent})`,
                  }}
                >
                  {tr?.shortName ?? item.traditionId}
                </span>
                {isDone && (
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[10px] font-semibold text-[var(--accent-jade)]">
                    <CheckCircle2 className="h-3 w-3" /> 已参
                  </span>
                )}
              </div>
              <div className="space-y-0.5">
                <div className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  {item.title}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {item.masterName} · {item.source}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 沉浸式公案剧场舞台 */}
      <article
        key={activeCase.id}
        className="card-editorial animate-fade-up space-y-6 rounded-3xl p-5 sm:p-7"
        style={{ borderTop: `4px solid var(${activeAccent})` }}
      >
        {/* 剧场头 */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${activeAccent}) 14%, transparent)`,
                  color: `var(${activeAccent})`,
                }}
              >
                {activeTr?.shortName ?? activeCase.traditionId}公案
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                出处：{activeCase.source}
              </span>
              {completedKoans.includes(activeCase.id) && (
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-jade)]">
                  <CheckCircle2 className="h-3 w-3" /> 已参悟留痕
                </span>
              )}
            </div>
            <h3 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              {activeCase.title}
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              主问宗师：
              <Link
                to={`/master/${activeCase.masterId}`}
                className="font-semibold underline decoration-dotted underline-offset-4 hover:opacity-80"
                style={{ color: `var(${activeAccent})` }}
              >
                {activeCase.masterName}
              </Link>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                void naturalAudio.speak(
                  `koan::${activeCase.id}`,
                  `${activeCase.title}。${activeCase.scene}`,
                  { cadence: 'dialogue' },
                );
              }}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--accent-amber)]/45 bg-[color-mix(in_srgb,var(--accent-amber)_10%,var(--bg-surface))] px-3 py-1.5 text-xs font-semibold text-[var(--accent-amber)] transition hover:border-[var(--accent-amber)]"
            >
              <Volume2 className="h-3.5 w-3.5" /> 听公案
            </button>
            <button
              type="button"
              onClick={handleResetCase}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 重参此案
            </button>
          </div>
        </header>

        {/* 典故场景 */}
        <div className="subtle-surface rounded-2xl p-4 sm:p-5">
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[var(--text-muted)]">
            <MessageSquareQuote className="h-3.5 w-3.5" /> 典故现场
          </div>
          <p className="font-serif-editorial text-sm leading-relaxed text-[var(--text-primary)] sm:text-[15px]">
            {activeCase.scene}
          </p>
        </div>

        {/* 轮次进度指示 */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {activeCase.rounds.map((_, idx) => {
            const answered = choices[idx] !== undefined;
            const unlocked = idx === 0 || choices[idx - 1] !== undefined;
            return (
              <span
                key={idx}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-medium transition"
                style={{
                  borderColor: answered
                    ? 'var(--accent-jade)'
                    : unlocked
                      ? 'var(--border-strong)'
                      : 'var(--border-color)',
                  backgroundColor: answered
                    ? 'color-mix(in srgb, var(--accent-jade) 12%, var(--bg-surface))'
                    : 'var(--bg-surface)',
                  color: answered
                    ? 'var(--accent-jade)'
                    : unlocked
                      ? 'var(--text-primary)'
                      : 'var(--text-muted)',
                }}
              >
                {answered ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[10px]">
                    {idx + 1}
                  </span>
                )}
                第 {idx + 1} 轮机锋
              </span>
            );
          })}
          <span
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 font-medium"
            style={{
              borderColor: allCompleted
                ? 'var(--accent-amber)'
                : 'var(--border-color)',
              backgroundColor: allCompleted
                ? 'color-mix(in srgb, var(--accent-amber) 12%, var(--bg-surface))'
                : 'var(--bg-surface)',
              color: allCompleted ? 'var(--accent-amber)' : 'var(--text-muted)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" /> 四脉互证
          </span>
        </div>

        {/* 2 轮分支机锋抉择 */}
        <div className="space-y-6">
          {activeCase.rounds.map((round, roundIdx) => {
            const isUnlocked =
              roundIdx === 0 || choices[roundIdx - 1] !== undefined;
            if (!isUnlocked) return null;
            const pickedIdx = choices[roundIdx];
            const pickedChoice =
              pickedIdx !== undefined ? round.choices[pickedIdx] : undefined;

            return (
              <div
                key={roundIdx}
                className="animate-fade-up space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 p-4 sm:p-5"
              >
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold tracking-wider text-[var(--accent-indigo)]">
                    第 {roundIdx + 1} 轮 · 宗师发问
                  </span>
                  <p className="font-serif-editorial text-base font-bold leading-snug text-[var(--text-primary)] sm:text-lg">
                    {round.prompt}
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {round.choices.map((choice, cIdx) => {
                    const isPicked = pickedIdx === cIdx;
                    const meta = STANCE_STYLE[choice.stance];
                    return (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => handlePickChoice(roundIdx, cIdx)}
                        className="flex flex-col justify-between gap-2 rounded-xl border p-3.5 text-left text-xs leading-relaxed transition"
                        style={{
                          borderColor: isPicked
                            ? `var(${meta.accentVar})`
                            : 'var(--border-color)',
                          backgroundColor: isPicked
                            ? `color-mix(in srgb, var(${meta.accentVar}) 10%, var(--bg-surface))`
                            : 'var(--bg-surface)',
                        }}
                      >
                        <span className="text-[13px] font-medium text-[var(--text-primary)]">
                          {choice.label}
                        </span>
                        {isPicked && (
                          <span
                            className="inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: `color-mix(in srgb, var(${meta.accentVar}) 16%, transparent)`,
                              color: `var(${meta.accentVar})`,
                            }}
                          >
                            {choice.stanceLabel}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {pickedChoice && (
                  <div
                    className="animate-fade-up space-y-2.5 rounded-2xl border p-4"
                    style={{
                      borderColor: `var(${STANCE_STYLE[pickedChoice.stance].accentVar})`,
                      backgroundColor: `color-mix(in srgb, var(${STANCE_STYLE[pickedChoice.stance].accentVar}) 7%, var(--bg-surface))`,
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                        style={{
                          backgroundColor: `var(${STANCE_STYLE[pickedChoice.stance].accentVar})`,
                        }}
                      >
                        心境落点：{pickedChoice.stanceLabel}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {STANCE_STYLE[pickedChoice.stance].badgeText} · 可改选其他分支体验不同应答
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                        {activeCase.masterName} 应机：
                      </div>
                      <p className="font-serif-editorial text-sm leading-relaxed text-[var(--text-primary)]">
                        {pickedChoice.masterReply}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-surface)]/80 px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">机锋洞见：</strong>
                      {pickedChoice.insight}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 2 轮完成后的四脉互证点评 & 日常落脚点 */}
        {allCompleted && (
          <div className="animate-fade-up grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--accent-indigo)]/35 bg-[color-mix(in_srgb,var(--accent-indigo)_8%,var(--bg-surface))] p-4 sm:p-5">
              <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
                <Compass className="h-4 w-4" /> 四脉互证点评
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                {activeCase.multiTraditionEcho}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--accent-jade)]/35 bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] p-4 sm:p-5">
              <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
                <Sparkles className="h-4 w-4" /> 日常落脚点
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
                {activeCase.dailyTakeaway}
              </p>
            </div>
          </div>
        )}

        {allCompleted && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-jade)]">
              <CheckCircle2 className="h-4 w-4" />
              本案已记录至「雅集参究」与个人印章匣进度，你也可重参体验其他分支。
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleResetCase}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-amber)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 重参其他分支
              </button>
              {nextUncompletedCase && (
                <button
                  type="button"
                  onClick={() => handleSelectCase(nextUncompletedCase.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white hover:opacity-92"
                >
                  再参《{nextUncompletedCase.title}》
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};

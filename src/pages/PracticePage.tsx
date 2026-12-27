import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Compass, Flame, HelpCircle, Timer, Wind } from 'lucide-react';
import { BreathingPacer } from '../components/practice/BreathingPacer';
import { MeditationTimer } from '../components/practice/MeditationTimer';
import { PathDiagnosisQuiz } from '../components/practice/PathDiagnosisQuiz';
import { SCENARIO_QUIZZES } from '../data/quizzes';
import { TRADITION_MAP } from '../data/traditions';
import { usePractice } from '../context/PracticeContext';

type PracticeTab = 'breathing' | 'meditation' | 'diagnosis' | 'scenarios';

export const PracticePage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const initialTab = (params.get('tab') as PracticeTab | null) ?? 'breathing';
  const patternParam = params.get('pattern') ?? undefined;
  const activeTab: PracticeTab = ['breathing', 'meditation', 'diagnosis', 'scenarios'].includes(
    initialTab,
  )
    ? initialTab
    : 'breathing';

  const { totalMinutes, streakDays, practiceLogs, solvedScenarios, markScenarioSolved } =
    usePractice();
  const [pickedOption, setPickedOption] = useState<Record<string, number>>({});

  const switchTab = (tab: PracticeTab) => {
    setParams({ tab });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
            <Wind className="h-4 w-4" /> 静心工坊 · 可验证实修场域
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            调息 · 静坐 · 路径诊断 · 情景修心
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            所有音频均由浏览器 Web Audio 离线合成，完成即刻写入你的个人修学书房打卡。
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="subtle-surface flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <Flame className="h-4 w-4 text-[var(--accent-cinnabar)]" />
            <span>
              连续 <strong>{streakDays}</strong> 天
            </span>
          </div>
          <div className="subtle-surface flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <Timer className="h-4 w-4 text-[var(--accent-jade)]" />
            <span>
              累计 <strong>{totalMinutes}</strong> 分钟（{practiceLogs.length} 次）
            </span>
          </div>
        </div>
      </header>

      {/* 四大功能标签 */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1.5 sm:grid-cols-4">
        {[
          { id: 'breathing' as const, label: '呼吸调息引导', icon: Wind },
          { id: 'meditation' as const, label: '颂钵静坐计时', icon: Timer },
          { id: 'diagnosis' as const, label: '修学路径诊断', icon: Compass },
          {
            id: 'scenarios' as const,
            label: `情景修心 (${solvedScenarios.length}/${SCENARIO_QUIZZES.length})`,
            icon: HelpCircle,
          },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
              activeTab === id
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {activeTab === 'breathing' && <BreathingPacer initialPatternId={patternParam} />}

      {activeTab === 'meditation' && <MeditationTimer />}

      {activeTab === 'diagnosis' && <PathDiagnosisQuiz />}

      {activeTab === 'scenarios' && (
        <section className="space-y-4">
          {SCENARIO_QUIZZES.length === 0 ? (
            <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              情景修心题库正在加载中，请稍后再试。
            </div>
          ) : (
            <div className="grid items-start gap-4 md:grid-cols-2">
              {SCENARIO_QUIZZES.map((quiz) => {
                const tr = TRADITION_MAP[quiz.traditionId];
                const accent = tr?.accentVar ?? '--accent-jade';
                const chosen = pickedOption[quiz.id];
                const solved = solvedScenarios.includes(quiz.id);

                return (
                  <article
                    key={quiz.id}
                    className="card-editorial space-y-3 rounded-3xl p-5"
                    style={{ borderTop: `3px solid var(${accent})` }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(${accent}) 14%, transparent)`,
                          color: `var(${accent})`,
                        }}
                      >
                        {tr?.shortName ?? quiz.traditionId}
                      </span>
                      {solved && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-jade)]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> 已研练
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                      {quiz.title}
                    </h3>
                    <p className="subtle-surface rounded-xl p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {quiz.scenario}
                    </p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {quiz.question}
                    </p>

                    <div className="space-y-2">
                      {quiz.options.map((opt, idx) => {
                        const isPicked = chosen === idx;
                        return (
                          <div key={idx}>
                            <button
                              type="button"
                              onClick={() => {
                                setPickedOption((prev) => ({ ...prev, [quiz.id]: idx }));
                                markScenarioSolved(quiz.id);
                              }}
                              className="w-full rounded-xl border p-3 text-left text-xs leading-relaxed transition"
                              style={{
                                borderColor: isPicked
                                  ? opt.isRecommended
                                    ? 'var(--accent-jade)'
                                    : 'var(--accent-amber)'
                                  : 'var(--border-color)',
                                backgroundColor: isPicked
                                  ? opt.isRecommended
                                    ? 'color-mix(in srgb, var(--accent-jade) 10%, var(--bg-surface))'
                                    : 'color-mix(in srgb, var(--accent-amber) 10%, var(--bg-surface))'
                                  : 'var(--bg-page)',
                              }}
                            >
                              <div className="font-medium text-[var(--text-primary)]">
                                {opt.label}
                              </div>
                            </button>
                            {isPicked && (
                              <div className="mt-1.5 rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                                <strong
                                  style={{
                                    color: opt.isRecommended
                                      ? 'var(--accent-jade)'
                                      : 'var(--accent-amber)',
                                  }}
                                >
                                  {opt.isRecommended ? '契理点评：' : '进一步观照：'}
                                </strong>
                                {opt.feedback}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {chosen !== undefined && (
                      <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-indigo)_7%,var(--bg-surface))] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                        <strong className="text-[var(--accent-indigo)]">核心洞见：</strong>
                        {quiz.keyInsight}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

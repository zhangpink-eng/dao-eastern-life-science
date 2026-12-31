import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Compass,
  Flame,
  FlaskConical,
  Headphones,
  HelpCircle,
  ListChecks,
  SunMoon,
  Timer,
  Wind,
} from 'lucide-react';
import { BreathingPacer } from '../components/practice/BreathingPacer';
import { MeditationTimer } from '../components/practice/MeditationTimer';
import { CircadianMeridianDial } from '../components/practice/CircadianMeridianDial';
import { StructuredPrograms } from '../components/practice/StructuredPrograms';
import { PathDiagnosisQuiz } from '../components/practice/PathDiagnosisQuiz';
import { GuidedSessionPlayer } from '../components/practice/GuidedSessionPlayer';
import { BioSelfExperimentLab } from '../components/practice/BioSelfExperimentLab';
import { EvidenceMatrix } from '../components/practice/EvidenceMatrix';
import { RoutineBuilder } from '../components/practice/RoutineBuilder';
import { InstantPrescriptionPanel } from '../components/practice/InstantPrescriptionPanel';
import { PracticeSandbox } from '../components/practice/PracticeSandbox';
import { SCENARIO_QUIZZES } from '../data/quizzes';
import { TRADITION_MAP } from '../data/traditions';
import { soundscapeEngine } from '../services/soundEngine';
import { usePractice } from '../context/PracticeContext';
import { ShieldAlert } from 'lucide-react';

type PracticeTab =
  | 'guided'
  | 'breathing'
  | 'meditation'
  | 'sandbox'
  | 'biolab'
  | 'rhythm'
  | 'programs'
  | 'routine'
  | 'evidence'
  | 'diagnosis'
  | 'scenarios';

const VALID_TABS: PracticeTab[] = [
  'guided',
  'breathing',
  'meditation',
  'sandbox',
  'biolab',
  'rhythm',
  'programs',
  'routine',
  'evidence',
  'diagnosis',
  'scenarios',
];

export const PracticePage: React.FC<{ defaultTab?: PracticeTab }> = ({
  defaultTab = 'breathing',
}) => {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab') as PracticeTab | null;
  const patternParam = params.get('pattern') ?? undefined;
  const activeTab: PracticeTab =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : defaultTab;

  const {
    totalMinutes,
    streakDays,
    practiceLogs,
    solvedScenarios,
    completedProgramDays,
    markScenarioSolved,
  } = usePractice();
  const [pickedOption, setPickedOption] = useState<Record<string, number>>({});

  useEffect(() => {
    return () => {
      soundscapeEngine.stopAll();
    };
  }, []);

  const switchTab = (tab: PracticeTab) => {
    setParams({ tab });
  };

  const handleStartPattern = (patternId: string) => {
    setParams({ tab: 'breathing', pattern: patternId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tabs: Array<{
    id: PracticeTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'guided', label: '沉浸导引课', icon: Headphones },
    { id: 'breathing', label: '呼吸调息', icon: Wind },
    { id: 'meditation', label: '颂钵声景', icon: Timer },
    { id: 'sandbox', label: '排雷沙盒', icon: ShieldAlert },
    { id: 'biolab', label: '身心微实验', icon: Activity },
    { id: 'rhythm', label: '子午节律', icon: SunMoon },
    {
      id: 'programs',
      label: completedProgramDays.length > 0 ? `7 日微课 (${completedProgramDays.length})` : '7 日微课',
      icon: CalendarDays,
    },
    { id: 'routine', label: '早晚课编排', icon: ListChecks },
    { id: 'evidence', label: '实证证据库', icon: FlaskConical },
    { id: 'diagnosis', label: '路径诊断', icon: Compass },
    {
      id: 'scenarios',
      label: `情景修心 (${solvedScenarios.length}/${SCENARIO_QUIZZES.length})`,
      icon: HelpCircle,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
            <Wind className="h-4 w-4" /> 静心工坊 · 具身实修与科学实证场域
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            导引 · 调息 · 微实验 · 实证证据
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            自然人声呼吸断句导引、Flow Music 东方实录音景与颂钵木鱼提示；新增「此刻一键起修」处方与「实修排雷沙盒」。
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

      {/* 十大功能药丸标签（自适应换行，绝不挤爆或截断） */}
      <nav
        aria-label="静心工坊模块导航"
        className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1.5"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition ${
              activeTab === id
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]/50 hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {activeTab !== 'sandbox' && <InstantPrescriptionPanel compact />}

      {activeTab === 'guided' && <GuidedSessionPlayer />}

      {activeTab === 'breathing' && <BreathingPacer initialPatternId={patternParam} />}

      {activeTab === 'meditation' && <MeditationTimer />}

      {activeTab === 'sandbox' && <PracticeSandbox />}

      {activeTab === 'biolab' && <BioSelfExperimentLab />}

      {activeTab === 'rhythm' && <CircadianMeridianDial onStartPattern={handleStartPattern} />}

      {activeTab === 'programs' && <StructuredPrograms onStartPattern={handleStartPattern} />}

      {activeTab === 'routine' && <RoutineBuilder />}

      {activeTab === 'evidence' && <EvidenceMatrix />}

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

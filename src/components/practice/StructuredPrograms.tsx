import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Moon,
  Play,
  Sparkles,
  User,
  Users,
  Wind,
} from 'lucide-react';
import { CULTIVATION_PROGRAMS } from '../../data/programs';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';
import { MASTER_MAP } from '../../data/masters';
import { CLASSIC_MAP } from '../../data/classics';
import { usePractice } from '../../context/PracticeContext';

interface StructuredProgramsProps {
  onStartPattern: (patternId: string) => void;
}

export const StructuredPrograms: React.FC<StructuredProgramsProps> = ({
  onStartPattern,
}) => {
  const { completedProgramDays, toggleProgramDay, addPracticeLog } = usePractice();
  const [selectedProgramId, setSelectedProgramId] = useState<string>(
    () => CULTIVATION_PROGRAMS[0]?.id ?? 'calm-7d',
  );
  const [selectedDayNum, setSelectedDayNum] = useState<number>(1);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeProgram = useMemo(
    () =>
      CULTIVATION_PROGRAMS.find((p) => p.id === selectedProgramId) ??
      CULTIVATION_PROGRAMS[0],
    [selectedProgramId],
  );

  const activeDay = useMemo(
    () =>
      activeProgram?.days.find((d) => d.day === selectedDayNum) ??
      activeProgram?.days[0],
    [activeProgram, selectedDayNum],
  );

  const recommendedPattern = useMemo(
    () =>
      activeDay
        ? BREATHING_PATTERNS.find((p) => p.id === activeDay.breathingPatternId)
        : undefined,
    [activeDay],
  );

  if (!activeProgram || !activeDay) {
    return (
      <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
        7 日进阶微课正在加载中，请稍后再试。
      </div>
    );
  }

  const doneDaysInProgram = activeProgram.days.filter((d) =>
    completedProgramDays.includes(d.key),
  ).length;
  const programPct = Math.round((doneDaysInProgram / activeProgram.days.length) * 100);
  const isDayDone = completedProgramDays.includes(activeDay.key);
  const classic = activeDay.classicId ? CLASSIC_MAP[activeDay.classicId] : undefined;
  const master = activeDay.masterId ? MASTER_MAP[activeDay.masterId] : undefined;

  const handleSelectProgram = (progId: string) => {
    setSelectedProgramId(progId);
    const prog = CULTIVATION_PROGRAMS.find((p) => p.id === progId);
    if (prog) {
      const firstIncomplete = prog.days.find((d) => !completedProgramDays.includes(d.key));
      setSelectedDayNum(firstIncomplete ? firstIncomplete.day : 1);
    }
    setToastMsg(null);
  };

  const handleCompleteDay = () => {
    const willComplete = !isDayDone;
    toggleProgramDay(activeDay.key);
    if (willComplete) {
      addPracticeLog({
        type: 'meditation',
        durationMinutes: activeDay.estimatedMinutes,
        patternId: activeDay.breathingPatternId,
        traditionId: activeProgram.traditionId,
        note: `完课「${activeProgram.title}」第 ${activeDay.day} 日：${activeDay.title}`,
      });
      setToastMsg(`已标记第 ${activeDay.day} 日完课，并记入 ${activeDay.estimatedMinutes} 分钟实修打卡。`);
    } else {
      setToastMsg(`已取消第 ${activeDay.day} 日的完课标记。`);
    }
    window.setTimeout(() => {
      setToastMsg((cur) => (cur ? null : cur));
    }, 3200);
  };

  return (
    <section className="space-y-6">
      {/* 顶部 3 套 7 日修习营切换 */}
      <div className="grid gap-3 md:grid-cols-3">
        {CULTIVATION_PROGRAMS.map((prog) => {
          const done = prog.days.filter((d) => completedProgramDays.includes(d.key)).length;
          const pct = Math.round((done / prog.days.length) * 100);
          const selected = prog.id === activeProgram.id;
          return (
            <button
              key={prog.id}
              type="button"
              onClick={() => handleSelectProgram(prog.id)}
              className="card-editorial space-y-2.5 rounded-2xl p-4 text-left transition"
              style={{
                borderColor: selected ? `var(${prog.accentVar})` : 'var(--border-color)',
                backgroundColor: selected
                  ? `color-mix(in srgb, var(${prog.accentVar}) 8%, var(--bg-surface))`
                  : 'var(--bg-surface)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  {prog.title}
                </h3>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${prog.accentVar}) 14%, transparent)`,
                    color: `var(${prog.accentVar})`,
                  }}
                >
                  {done}/{prog.days.length} 天
                </span>
              </div>
              <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">
                {prog.subtitle}
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: `var(${prog.accentVar})` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* 当前修习营概览 */}
      <div
        className="card-editorial space-y-4 rounded-3xl p-5 sm:p-6"
        style={{ borderTop: `3px solid var(${activeProgram.accentVar})` }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div
              className="inline-flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: `var(${activeProgram.accentVar})` }}
            >
              <Sparkles className="h-3.5 w-3.5" /> {activeProgram.durationDays} 日系统实修营
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              {activeProgram.title}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] sm:text-sm">
              {activeProgram.overview}
            </p>
          </div>

          <div className="min-w-[150px] rounded-2xl bg-[var(--bg-subtle)] px-4 py-3 text-right">
            <div className="text-[11px] text-[var(--text-muted)]">完成进度</div>
            <div
              className="font-serif-editorial text-2xl font-bold tabular-nums"
              style={{ color: `var(${activeProgram.accentVar})` }}
            >
              {doneDaysInProgram} / {activeProgram.days.length}
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${programPct}%`,
                  backgroundColor: `var(${activeProgram.accentVar})`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="subtle-surface rounded-2xl p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Users className="h-3.5 w-3.5" style={{ color: `var(${activeProgram.accentVar})` }} />
              适用人群
            </div>
            <p>{activeProgram.targetAudience}</p>
          </div>
          <div className="subtle-surface rounded-2xl p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-indigo)]">
              <Compass className="h-3.5 w-3.5" /> 现代生命科学机制
            </div>
            <p>{activeProgram.scienceMechanism}</p>
          </div>
        </div>
      </div>

      {/* 7 天课表切换与当日详情 */}
      <div className="grid gap-5 lg:grid-cols-[0.82fr_1.38fr] lg:items-start">
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            7 日课表（点击切换）
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
            {activeProgram.days.map((d) => {
              const done = completedProgramDays.includes(d.key);
              const selected = d.day === activeDay.day;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => {
                    setSelectedDayNum(d.day);
                    setToastMsg(null);
                  }}
                  className="card-editorial flex items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-left transition"
                  style={{
                    borderColor: selected
                      ? `var(${activeProgram.accentVar})`
                      : 'var(--border-color)',
                    backgroundColor: selected
                      ? `color-mix(in srgb, var(${activeProgram.accentVar}) 10%, var(--bg-surface))`
                      : 'var(--bg-surface)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[11px] font-bold"
                        style={{ color: `var(${activeProgram.accentVar})` }}
                      >
                        D{d.day}
                      </span>
                      <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                        {d.title}
                      </span>
                    </div>
                    <div className="mt-0.5 hidden truncate text-[11px] text-[var(--text-muted)] lg:block">
                      {d.theme} · 约 {d.estimatedMinutes} 分钟
                    </div>
                  </div>
                  {done && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent-jade)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* 当日课程详情 */}
        <article className="card-editorial space-y-5 rounded-3xl p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${activeProgram.accentVar}) 14%, transparent)`,
                    color: `var(${activeProgram.accentVar})`,
                  }}
                >
                  第 {activeDay.day} 日 · {activeDay.theme}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" /> 约 {activeDay.estimatedMinutes} 分钟（含静坐{' '}
                  {activeDay.meditationMinutes} 分钟）
                </span>
              </div>
              <h3 className="font-serif-editorial mt-2 text-2xl font-bold text-[var(--text-primary)]">
                {activeDay.title}
              </h3>
            </div>
            {isDayDone && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--accent-jade)]">
                <CheckCircle2 className="h-3.5 w-3.5" /> 今日已完课
              </span>
            )}
          </div>

          <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-primary)]">当日实修引导</div>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {activeDay.dailyPractice}
            </p>
          </div>

          {/* 关联行动链接 */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onStartPattern(activeDay.breathingPatternId)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-92"
              style={{ backgroundColor: `var(${activeProgram.accentVar})` }}
            >
              <Play className="h-3.5 w-3.5" />
              直达调息：{recommendedPattern?.name ?? activeDay.breathingPatternId}
            </button>

            {classic && (
              <Link
                to={`/reader/${classic.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
              >
                <BookOpen className="h-3.5 w-3.5" /> 细读《{classic.workTitle}》
              </Link>
            )}

            {master && (
              <Link
                to={`/master/${master.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
              >
                <User className="h-3.5 w-3.5" /> 参访宗师：{master.name}
              </Link>
            )}
          </div>

          {/* 睡前观照 */}
          <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-indigo)_24%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-indigo)_6%,var(--bg-surface))] p-4">
            <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
              <Moon className="h-3.5 w-3.5" /> 睡前观照问题
            </div>
            <p className="font-serif-editorial text-sm leading-relaxed text-[var(--text-primary)]">
              {activeDay.reflectionPrompt}
            </p>
          </div>

          {/* 完课打卡 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4">
            <div className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <Wind className="h-3.5 w-3.5" />
              {toastMsg ?? '完成当日练习后，一键记入今日书房打卡'}
            </div>
            <button
              type="button"
              onClick={handleCompleteDay}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                isDayDone
                  ? 'border border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_12%,var(--bg-surface))] text-[var(--accent-jade)]'
                  : 'bg-[var(--accent-jade)] text-white shadow-sm hover:opacity-92'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isDayDone ? '已完课（点击取消）' : '标记今日完课并记入打卡'}
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};

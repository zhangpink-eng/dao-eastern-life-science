import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Brain,
  CheckCircle2,
  GitCompareArrows,
  Sparkles,
} from 'lucide-react';
import { TRADITION_MAP, TRADITIONS } from '../data/traditions';
import { MASTERS } from '../data/masters';
import { CLASSIC_CHAPTERS } from '../data/classics';
import { usePractice } from '../context/PracticeContext';
import type { TraditionId } from '../types/cultivation';

export const TraditionPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { completedMasters, completedClassics } = usePractice();
  const tradition = id ? TRADITION_MAP[id as TraditionId] : undefined;

  if (!tradition) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
          未找到该修行脉络
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">请选择以下四大东方传统之一：</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {TRADITIONS.map((t) => (
            <Link
              key={t.id}
              to={`/tradition/${t.id}`}
              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-jade)]"
            >
              {t.name}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const masters = MASTERS.filter((m) => m.traditionId === tradition.id);
  const classics = CLASSIC_CHAPTERS.filter((c) => c.traditionId === tradition.id);
  const doneCount = masters.filter((m) => completedMasters.includes(m.id)).length;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> 返回总览
        </Link>
        <div className="flex flex-wrap gap-1.5">
          {TRADITIONS.map((t) => (
            <Link
              key={t.id}
              to={`/tradition/${t.id}`}
              className="rounded-full border px-3 py-1 text-xs font-medium transition"
              style={{
                borderColor: t.id === tradition.id ? `var(${t.accentVar})` : 'var(--border-color)',
                backgroundColor:
                  t.id === tradition.id
                    ? `color-mix(in srgb, var(${t.accentVar}) 14%, var(--bg-surface))`
                    : 'var(--bg-surface)',
                color: t.id === tradition.id ? `var(${t.accentVar})` : 'var(--text-secondary)',
              }}
            >
              {t.shortName}
            </Link>
          ))}
        </div>
      </div>

      {/* 顶部主卡 */}
      <section
        className="card-editorial rounded-3xl p-6 sm:p-9"
        style={{ borderTop: `4px solid var(${tradition.accentVar})` }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            <div
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: `var(${tradition.accentVar})` }}
            >
              {tradition.englishName} · 究竟旨归：{tradition.coreGoal}
            </div>
            <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              {tradition.name}
            </h1>
            <p className="text-sm font-medium text-[var(--text-secondary)]">{tradition.subtitle}</p>
            <p className="pt-2 text-sm leading-relaxed text-[var(--text-primary)] sm:text-base">
              {tradition.summary}
            </p>
          </div>
          <div className="subtle-surface shrink-0 rounded-2xl px-4 py-3 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">已修宗师</div>
            <div
              className="font-serif-editorial mt-0.5 text-2xl font-bold tabular-nums"
              style={{ color: `var(${tradition.accentVar})` }}
            >
              {doneCount} / {masters.length}
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="subtle-surface rounded-2xl p-5">
            <h2 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
              历史脉络
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {tradition.historicalArc}
            </p>
          </div>

          <div className="subtle-surface rounded-2xl p-5">
            <h2 className="font-serif-editorial inline-flex items-center gap-1.5 text-base font-bold text-[var(--text-primary)]">
              <Brain className="h-4 w-4 text-[var(--accent-indigo)]" /> 现代生命科学互证
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {tradition.lifeScienceBridge}
            </p>
          </div>
        </div>

        {tradition.corePracticeMethods.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5" style={{ color: `var(${tradition.accentVar})` }} />
              核心修法下手处
            </div>
            <div className="flex flex-wrap gap-2">
              {tradition.corePracticeMethods.map((method) => (
                <span
                  key={method}
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 宗师卡片网格 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
            代表宗师（{masters.length}）
          </h2>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)] hover:underline"
          >
            <GitCompareArrows className="h-3.5 w-3.5" /> 与其他法脉横向对比
          </Link>
        </div>

        {masters.length === 0 ? (
          <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
            该脉络的宗师详解正在编纂中，请稍后刷新。
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {masters.map((m) => {
              const isDone = completedMasters.includes(m.id);
              return (
                <Link
                  key={m.id}
                  to={`/master/${m.id}`}
                  className="card-editorial group flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                          {m.name}
                        </h3>
                        <p className="text-xs text-[var(--text-muted)]">
                          {m.title} · {m.period}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {m.flagshipModelId && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{
                              backgroundColor: `color-mix(in srgb, var(${tradition.accentVar}) 14%, transparent)`,
                              color: `var(${tradition.accentVar})`,
                            }}
                          >
                            图谱
                          </span>
                        )}
                        {isDone && <CheckCircle2 className="h-4 w-4 text-[var(--accent-jade)]" />}
                      </div>
                    </div>
                    <p className="mt-3 text-xs leading-relaxed text-[var(--text-primary)]">
                      “{m.oneLineInsight}”
                    </p>
                    <p className="mt-2 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                      {m.lineage}
                    </p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3">
                    <div className="flex flex-wrap gap-1">
                      {m.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: `var(${tradition.accentVar})` }}
                    >
                      深读 <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 关联经典 */}
      <section className="space-y-4">
        <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
          关联经典精读（{classics.length}）
        </h2>
        {classics.length === 0 ? (
          <div className="subtle-surface rounded-2xl p-6 text-xs text-[var(--text-muted)]">
            暂未收录本脉络的独立经典章节，你可前往{' '}
            <Link to="/reader" className="text-[var(--accent-jade)] underline">
              经典细读室
            </Link>{' '}
            浏览全部篇章或手动扩展。
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {classics.map((ch) => (
              <Link
                key={ch.id}
                to={`/reader/${ch.id}`}
                className="card-editorial flex items-start justify-between gap-3 rounded-2xl p-5 transition hover:border-[var(--accent-amber)]"
              >
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
                    <BookOpenText className="h-3.5 w-3.5" /> {ch.difficulty} · 约 {ch.estimatedMinutes} 分钟
                  </div>
                  <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                    《{ch.workTitle}》· {ch.title}
                  </h3>
                  <p className="line-clamp-2 text-xs text-[var(--text-secondary)]">{ch.intro}</p>
                </div>
                {completedClassics.includes(ch.id) && (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--accent-jade)]" />
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  Brain,
  Compass,
  GitFork,
  Globe2,
  Handshake,
  Sparkles,
} from 'lucide-react';
import { EAST_WEST_DIALOGUES } from '../../data/eastWestDialogues';
import { MASTER_MAP } from '../../data/masters';
import { TRADITION_MAP, TRADITIONS } from '../../data/traditions';
import type { TraditionId } from '../../types/cultivation';

type FilterId = 'all' | TraditionId;

export const EastWestDialogueSection: React.FC = () => {
  const [traditionFilter, setTraditionFilter] = useState<FilterId>('all');
  const [selectedId, setSelectedId] = useState<string>(() => EAST_WEST_DIALOGUES[0]?.id ?? '');

  const filteredDialogues = useMemo(() => {
    if (traditionFilter === 'all') return EAST_WEST_DIALOGUES;
    return EAST_WEST_DIALOGUES.filter((d) => d.eastTraditionId === traditionFilter);
  }, [traditionFilter]);

  const activeDialogue = useMemo(() => {
    const inFiltered = filteredDialogues.find((d) => d.id === selectedId);
    return inFiltered ?? filteredDialogues[0] ?? EAST_WEST_DIALOGUES[0];
  }, [filteredDialogues, selectedId]);

  const handleFilterChange = (next: FilterId) => {
    setTraditionFilter(next);
    const list =
      next === 'all'
        ? EAST_WEST_DIALOGUES
        : EAST_WEST_DIALOGUES.filter((d) => d.eastTraditionId === next);
    if (list.length > 0 && !list.some((d) => d.id === selectedId)) {
      setSelectedId(list[0].id);
    }
  };

  if (EAST_WEST_DIALOGUES.length === 0) {
    return (
      <div className="card-editorial rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
        东西方跨文明心灵对话数据正在加载中，请稍后再试。
      </div>
    );
  }

  const eastTradition = activeDialogue ? TRADITION_MAP[activeDialogue.eastTraditionId] : undefined;
  const eastAccent = eastTradition?.accentVar ?? '--accent-jade';
  const eastMaster = activeDialogue ? MASTER_MAP[activeDialogue.eastMasterId] : undefined;

  return (
    <div className="space-y-6">
      {/* 顶部筛选：按东方四脉 + 对话卡片切换 */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleFilterChange('all')}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                traditionFilter === 'all'
                  ? 'border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_14%,var(--bg-surface))] text-[var(--accent-indigo)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
              }`}
            >
              全部脉络（{EAST_WEST_DIALOGUES.length}）
            </button>
            {TRADITIONS.map((t) => {
              const count = EAST_WEST_DIALOGUES.filter((d) => d.eastTraditionId === t.id).length;
              const active = traditionFilter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleFilterChange(t.id)}
                  className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
                  style={{
                    borderColor: active ? `var(${t.accentVar})` : 'var(--border-color)',
                    backgroundColor: active
                      ? `color-mix(in srgb, var(${t.accentVar}) 14%, var(--bg-surface))`
                      : 'var(--bg-surface)',
                    color: active ? `var(${t.accentVar})` : 'var(--text-secondary)',
                  }}
                >
                  {t.shortName}（{count}）
                </button>
              );
            })}
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-[var(--text-muted)]">
            <Globe2 className="h-3.5 w-3.5 text-[var(--accent-indigo)]" /> 恪守共鸣与分殊边界，拒绝简单等同
          </span>
        </div>

        {/* 对话主题胶囊卡片网格 */}
        <div className="grid items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredDialogues.map((d) => {
            const tr = TRADITION_MAP[d.eastTraditionId];
            const accent = tr?.accentVar ?? '--accent-jade';
            const isSelected = d.id === activeDialogue?.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className="group flex w-full flex-col items-start rounded-2xl border p-3.5 text-left transition"
                style={{
                  borderColor: isSelected ? `var(${accent})` : 'var(--border-color)',
                  backgroundColor: isSelected
                    ? `color-mix(in srgb, var(${accent}) 11%, var(--bg-surface))`
                    : 'var(--bg-surface)',
                  boxShadow: isSelected ? 'var(--shadow-card)' : 'none',
                }}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${accent}) 14%, transparent)`,
                      color: `var(${accent})`,
                    }}
                  >
                    {tr?.shortName ?? d.eastTraditionId} × 西学
                  </span>
                  {isSelected && (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: `var(${accent})` }}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="font-serif-editorial mt-2 text-sm font-bold leading-snug text-[var(--text-primary)]">
                  {d.title}
                </span>
                <span className="mt-1 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                  {d.eastFigure} ↔ {d.westFigure}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 主对谈舞台 */}
      {activeDialogue && (
        <article
          key={activeDialogue.id}
          className="card-editorial animate-fade-up space-y-6 rounded-3xl p-6 sm:p-8"
        >
          {/* 标题栏 */}
          <div className="space-y-1.5 border-b border-[var(--border-color)] pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${eastAccent}) 14%, transparent)`,
                  color: `var(${eastAccent})`,
                }}
              >
                {eastTradition?.name ?? activeDialogue.eastTraditionId}
              </span>
              <span className="text-xs text-[var(--text-muted)]">×</span>
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-indigo)]">
                {activeDialogue.westSchool}
              </span>
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)] sm:text-[1.75rem]">
              {activeDialogue.title}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              {activeDialogue.subtitle}
            </p>
          </div>

          {/* 双文明对话抬头：东方宗师 ↔ 共同叩问 ↔ 西方哲人 */}
          <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_1.15fr_1fr]">
            {/* 左侧：东方宗师卡片 */}
            <div
              className="subtle-surface flex flex-col justify-between gap-3 rounded-2xl p-5"
              style={{ borderTop: `3px solid var(${eastAccent})` }}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold tracking-wider"
                    style={{ color: `var(${eastAccent})` }}
                  >
                    东方脉络 · {eastTradition?.shortName ?? '东方哲学'}
                  </span>
                  {eastMaster?.period && (
                    <span className="shrink-0 whitespace-nowrap text-[11px] text-[var(--text-muted)]">
                      {eastMaster.period}
                    </span>
                  )}
                </div>
                <div className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                  {activeDialogue.eastFigure}
                </div>
                {eastMaster?.title && (
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {eastMaster.title}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  to={`/master/${activeDialogue.eastMasterId}`}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition hover:opacity-85"
                  style={{
                    borderColor: `color-mix(in srgb, var(${eastAccent}) 42%, var(--border-color))`,
                    backgroundColor: `color-mix(in srgb, var(${eastAccent}) 10%, var(--bg-surface))`,
                    color: `var(${eastAccent})`,
                  }}
                >
                  研读宗师档案 <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* 中央：共同叩问 */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[color-mix(in_srgb,var(--accent-amber)_6%,var(--bg-surface))] p-5 text-center">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-amber)] shadow-xs">
                <ArrowLeftRight className="h-3.5 w-3.5" /> 跨文明共同叩问
              </div>
              <p className="font-serif-editorial mt-3 text-base font-bold leading-relaxed text-[var(--text-primary)] sm:text-[1.05rem]">
                “{activeDialogue.sharedQuestion}”
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                <Sparkles className="h-3 w-3 text-[var(--accent-amber)]" /> 殊途同问 · 各辟蹊径
              </span>
            </div>

            {/* 右侧：西方哲人与学派卡片 */}
            <div
              className="subtle-surface flex flex-col justify-between gap-3 rounded-2xl p-5"
              style={{ borderTop: '3px solid var(--accent-indigo)' }}
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wider text-[var(--accent-indigo)]">
                    西方哲学 · 对谈视角
                  </span>
                </div>
                <div className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                  {activeDialogue.westFigure}
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeDialogue.westSchool}
                </p>
              </div>
              <div className="pt-1">
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  比较哲学参照坐标
                </span>
              </div>
            </div>
          </div>

          {/* 共鸣与分殊双栏卡 */}
          <div className="grid items-start gap-4 md:grid-cols-2">
            <div
              className="rounded-2xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] p-5"
              style={{ borderLeft: '4px solid var(--accent-jade)' }}
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
                <Handshake className="h-4 w-4" /> 深层共鸣之处
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
                {activeDialogue.convergence}
              </p>
            </div>

            <div
              className="rounded-2xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_6%,var(--bg-surface))] p-5"
              style={{ borderLeft: '4px solid var(--accent-cinnabar)' }}
            >
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cinnabar)]">
                <GitFork className="h-4 w-4" /> 根本分殊边界
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-primary)]">
                {activeDialogue.divergence}
              </p>
            </div>
          </div>

          {/* 逐维细颗粒对照矩阵 */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                逐维细颗粒对照矩阵
              </h3>
              <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: `var(${eastAccent})` }}
                  />
                  东方切入
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[var(--accent-indigo)]" />
                  西方切入
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {activeDialogue.points.map((pt, idx) => (
                <div
                  key={pt.dimension}
                  className="subtle-surface overflow-hidden rounded-2xl p-4 sm:p-5"
                >
                  <div className="mb-3 flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bg-surface)] text-[10px] font-bold text-[var(--text-secondary)]">
                      {idx + 1}
                    </span>
                    <span className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                      {pt.dimension}
                    </span>
                  </div>
                  <div className="grid items-start gap-3 md:grid-cols-2">
                    <div
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed sm:text-[13px]"
                      style={{ borderLeft: `3px solid var(${eastAccent})` }}
                    >
                      <div
                        className="text-[11px] font-semibold"
                        style={{ color: `var(${eastAccent})` }}
                      >
                        东方 · {activeDialogue.eastFigure}
                      </div>
                      <p className="mt-1.5 text-[var(--text-secondary)]">{pt.eastView}</p>
                    </div>
                    <div
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5 text-xs leading-relaxed sm:text-[13px]"
                      style={{ borderLeft: '3px solid var(--accent-indigo)' }}
                    >
                      <div className="text-[11px] font-semibold text-[var(--accent-indigo)]">
                        西方 · {activeDialogue.westFigure}
                      </div>
                      <p className="mt-1.5 text-[var(--text-secondary)]">{pt.westView}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 底部收束双卡：现代生命科学综合视角 + 当代人兼采日常修心启发 */}
          <div className="grid items-start gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-indigo)_8%,var(--bg-surface))] p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
                <Brain className="h-4 w-4" /> 现代生命科学综合视角
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                {activeDialogue.modernSynthesis}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-amber)_9%,var(--bg-surface))] p-5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
                <Compass className="h-4 w-4" /> 当代人兼采日常修心启发
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                {activeDialogue.practiceTakeaway}
              </p>
            </div>
          </div>

          {activeDialogue.sophiaLink && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-indigo)]/30 bg-[color-mix(in_srgb,var(--accent-indigo)_6%,var(--bg-surface))] px-5 py-3.5 text-xs">
              <div className="space-y-0.5">
                <div className="font-semibold text-[var(--accent-indigo)]">
                  双镜辉映 · 姐妹馆《爱智之径》直达
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  {activeDialogue.sophiaLink.note}
                </p>
              </div>
              <a
                href={`https://zhangpink-eng.github.io/sophia-philosophy-learning/#/${activeDialogue.sophiaLink.path ?? `philosopher/${activeDialogue.sophiaLink.philosopherId}`}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--accent-indigo)]/45 bg-[var(--bg-surface)] px-3.5 py-2 font-semibold text-[var(--accent-indigo)] transition hover:bg-[var(--accent-indigo)] hover:text-white"
              >
                {activeDialogue.sophiaLink.label} <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </article>
      )}
    </div>
  );
};

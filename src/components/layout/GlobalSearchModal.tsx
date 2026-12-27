import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpen,
  BookOpenText,
  Compass,
  MessageSquareQuote,
  Search,
  User,
  Wind,
  X,
} from 'lucide-react';
import { TRADITIONS } from '../../data/traditions';
import { MASTERS } from '../../data/masters';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { CLASSIC_CHAPTERS } from '../../data/classics';
import { DIALOGUE_SCRIPTS } from '../../data/dialogues';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';
import { usePractice } from '../../context/PracticeContext';

export const GlobalSearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen } = usePractice();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        traditions: TRADITIONS,
        masters: MASTERS.filter((m) => m.flagshipModelId).slice(0, 6),
        classics: CLASSIC_CHAPTERS.slice(0, 4),
        terms: GLOSSARY_TERMS.slice(0, 6),
        dialogues: DIALOGUE_SCRIPTS.slice(0, 3),
        patterns: BREATHING_PATTERNS.slice(0, 3),
      };
    }

    return {
      traditions: TRADITIONS.filter(
        (tr) =>
          tr.name.toLowerCase().includes(q) ||
          tr.subtitle.toLowerCase().includes(q) ||
          tr.summary.toLowerCase().includes(q) ||
          tr.coreGoal.toLowerCase().includes(q),
      ),
      masters: MASTERS.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.title.toLowerCase().includes(q) ||
          m.lineage.toLowerCase().includes(q) ||
          m.oneLineInsight.toLowerCase().includes(q) ||
          m.tagline.toLowerCase().includes(q) ||
          m.tags.some((t) => t.toLowerCase().includes(q)),
      ).slice(0, 8),
      classics: CLASSIC_CHAPTERS.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.workTitle.toLowerCase().includes(q) ||
          c.masterName.toLowerCase().includes(q) ||
          c.passages.some(
            (p) =>
              p.heading.toLowerCase().includes(q) || p.original.toLowerCase().includes(q),
          ),
      ).slice(0, 6),
      terms: GLOSSARY_TERMS.filter(
        (t) =>
          t.term.toLowerCase().includes(q) ||
          t.original.toLowerCase().includes(q) ||
          t.definition.toLowerCase().includes(q) ||
          t.etymology.toLowerCase().includes(q),
      ).slice(0, 8),
      dialogues: DIALOGUE_SCRIPTS.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.topic.toLowerCase().includes(q) ||
          d.subtitle.toLowerCase().includes(q),
      ).slice(0, 4),
      patterns: BREATHING_PATTERNS.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.subtitle.toLowerCase().includes(q) ||
          b.benefit.toLowerCase().includes(q),
      ).slice(0, 4),
    };
  }, [query]);

  if (!searchOpen) return null;

  const go = (path: string) => {
    setSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  const totalCount =
    results.traditions.length +
    results.masters.length +
    results.classics.length +
    results.terms.length +
    results.dialogues.length +
    results.patterns.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-16 backdrop-blur-[2px]"
      onClick={() => setSearchOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="全局检索"
    >
      <div
        className="card-editorial animate-fade-up w-full max-w-2xl overflow-hidden rounded-2xl"
        style={{ boxShadow: 'var(--shadow-popover)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[var(--border-color)] px-4 py-3.5">
          <Search className="h-4 w-4 text-[var(--accent-jade)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="检索宗师（惠能、王阳明、庄子）、经典（心经、道德经）、术语（阿赖耶识、迷走神经）或呼吸法…"
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-4 overflow-y-auto p-3">
          {!query && (
            <div className="px-2 text-[11px] font-medium text-[var(--text-muted)]">
              快捷直达（四大法脉 · 旗舰模型宗师 · 经典精读 · 调息法）
            </div>
          )}

          {totalCount === 0 && (
            <div className="py-10 text-center text-sm text-[var(--text-muted)]">
              未找到匹配条目，试试检索「惠能」「王阳明」「止观」「心斋」或「HRV」。
            </div>
          )}

          {results.traditions.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                <Compass className="h-3.5 w-3.5" /> 四大法脉
              </div>
              <div className="grid gap-1 sm:grid-cols-2">
                {results.traditions.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => go(`/tradition/${tr.id}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div
                        className="text-sm font-semibold"
                        style={{ color: `var(${tr.accentVar})` }}
                      >
                        {tr.name}
                      </div>
                      <div className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {tr.subtitle}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.masters.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                <User className="h-3.5 w-3.5" /> 宗师与法脉代表
              </div>
              <div className="grid gap-1">
                {results.masters.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => go(`/master/${m.id}`)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {m.name}{' '}
                        <span className="text-xs font-normal text-[var(--text-muted)]">
                          {m.title} · {m.period}
                        </span>
                      </div>
                      <div className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {m.oneLineInsight}
                      </div>
                    </div>
                    {m.flagshipModelId && (
                      <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_15%,transparent)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-jade)]">
                        互动模型
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.classics.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                <BookOpenText className="h-3.5 w-3.5" /> 经典细读室
              </div>
              <div className="grid gap-1">
                {results.classics.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => go(`/reader/${c.id}`)}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        《{c.workTitle}》· {c.title}
                      </div>
                      <div className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {c.masterName} · {c.difficulty} · 约 {c.estimatedMinutes} 分钟
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--accent-amber)_15%,transparent)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-amber)]">
                      {c.passages.length} 节拆解
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.terms.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                <BookOpen className="h-3.5 w-3.5" /> 修行与生命科学术语
              </div>
              <div className="grid gap-1">
                {results.terms.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => go(`/glossary?q=${encodeURIComponent(t.term)}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {t.term}
                      </span>
                      <span className="ml-2 text-xs italic text-[var(--accent-jade)]">
                        {t.original}
                      </span>
                      <div className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {t.definition}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.patterns.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                <Wind className="h-3.5 w-3.5" /> 调息法与呼吸节律
              </div>
              <div className="grid gap-1">
                {results.patterns.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => go(`/practice?pattern=${encodeURIComponent(b.id)}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {b.name}
                      </div>
                      <div className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {b.benefit}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.dialogues.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11px] font-semibold text-[var(--text-muted)]">
                <MessageSquareQuote className="h-3.5 w-3.5" /> 跨时空问道剧场
              </div>
              <div className="grid gap-1">
                {results.dialogues.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => go(`/dialogue?script=${encodeURIComponent(d.id)}`)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {d.title}
                      </div>
                      <div className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                        {d.topic}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

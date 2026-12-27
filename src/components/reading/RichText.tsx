import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, BookOpen, Sparkles, X } from 'lucide-react';
import { GLOSSARY_MAP } from '../../data/glossary';
import { MASTER_MAP } from '../../data/masters';
import { TRADITION_MAP } from '../../data/traditions';
import { usePractice } from '../../context/PracticeContext';

interface TermButtonProps {
  termId: string;
  label: string;
}

const TermInlineButton: React.FC<TermButtonProps> = ({ termId, label }) => {
  const term = GLOSSARY_MAP[termId];
  const { bookmarkedTerms, toggleTermBookmark } = usePractice();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!term) return <span>{label}</span>;

  const isSaved = bookmarkedTerms.includes(term.id);
  const accentVar =
    term.traditionId && term.traditionId !== 'science'
      ? TRADITION_MAP[term.traditionId]?.accentVar ?? '--accent-jade'
      : term.traditionId === 'science'
        ? '--accent-indigo'
        : '--accent-jade';
  const traditionLabel =
    term.traditionId === 'science'
      ? '现代生命科学'
      : term.traditionId
        ? TRADITION_MAP[term.traditionId]?.shortName
        : undefined;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="term-inline mx-0.5 inline align-baseline text-left"
        title={`点击查看术语：${term.term} (${term.original})`}
      >
        {label}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`术语释义：${term.term}`}
        >
          <div
            className="card-editorial animate-fade-up w-full max-w-md rounded-2xl p-5"
            style={{ boxShadow: 'var(--shadow-popover)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${accentVar}) 15%, transparent)`,
                      color: `var(${accentVar})`,
                    }}
                  >
                    <BookOpen className="h-3 w-3" /> {term.language}
                  </span>
                  {traditionLabel && (
                    <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]">
                      {traditionLabel}
                    </span>
                  )}
                </div>
                <h4 className="font-serif-editorial mt-2 text-xl font-bold text-[var(--text-primary)]">
                  {term.term}
                </h4>
                <p
                  className="mt-0.5 text-sm italic"
                  style={{ color: `var(${accentVar})` }}
                >
                  {term.original}
                  {term.pronunciation ? ` · /${term.pronunciation}/` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggleTermBookmark(term.id)}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)]"
                  title={isSaved ? '取消收藏术语' : '收藏术语'}
                >
                  <Bookmark
                    className="h-4 w-4"
                    fill={isSaved ? 'var(--accent-amber)' : 'none'}
                    color={isSaved ? 'var(--accent-amber)' : 'currentColor'}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)]"
                  aria-label="关闭术语释义卡"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-sm leading-relaxed">
              <div className="subtle-surface rounded-xl p-3">
                <span className="text-xs font-semibold text-[var(--text-muted)]">语源考据：</span>
                <span className="text-[var(--text-primary)]">{term.etymology}</span>
              </div>
              <p className="text-[var(--text-primary)]">{term.definition}</p>
              {term.practiceTip && (
                <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-jade)]">
                    <Sparkles className="h-3.5 w-3.5" /> 实修贴士：
                  </span>
                  {term.practiceTip}
                </div>
              )}
            </div>

            {term.relatedMasterIds.length > 0 && (
              <div className="mt-4 border-t border-[var(--border-color)] pt-3">
                <div className="text-[11px] font-medium text-[var(--text-muted)]">关联宗师</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {term.relatedMasterIds.map((mid) => {
                    const m = MASTER_MAP[mid];
                    if (!m) return null;
                    return (
                      <Link
                        key={mid}
                        to={`/master/${mid}`}
                        onClick={() => setOpen(false)}
                        className="rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                      >
                        {m.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <Link
                to={`/glossary?q=${encodeURIComponent(term.term)}`}
                onClick={() => setOpen(false)}
                className="text-xs font-medium text-[var(--accent-jade)] hover:underline"
              >
                在术语词典中查看 →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/**
 * 解析包含 **加粗** 与 [[term-id|展示词]] 术语内联标记的修学文本。
 */
export const RichText: React.FC<{ text: string; className?: string }> = ({ text, className }) => {
  const tokens = text.split(/(\[\[[^[\]]+\]\]|\*\*[^*]+\*\*)/g);
  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.startsWith('[[') && tok.endsWith(']]')) {
          const inner = tok.slice(2, -2);
          const [termId, label] = inner.split('|');
          return (
            <TermInlineButton
              key={i}
              termId={termId.trim()}
              label={(label ?? termId).trim()}
            />
          );
        }
        if (tok.startsWith('**') && tok.endsWith('**')) {
          return (
            <strong key={i} className="font-semibold text-[var(--text-primary)]">
              {tok.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={i}>{tok}</React.Fragment>;
      })}
    </span>
  );
};

import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, BookText, ChevronDown, ChevronUp, Search, Sparkles } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';
import { TRADITION_MAP, TRADITIONS } from '../data/traditions';
import { MASTER_MAP } from '../data/masters';
import { usePractice } from '../context/PracticeContext';
import type { GlossaryLanguage, TraditionId } from '../types/cultivation';

const LANGUAGES: Array<GlossaryLanguage | 'all'> = [
  'all',
  '古汉语',
  '梵文',
  '巴利文',
  '梵/汉',
  '现代科学',
];

export const GlossaryPage: React.FC = () => {
  const [params] = useSearchParams();
  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [traditionFilter, setTraditionFilter] = useState<TraditionId | 'science' | 'all'>('all');
  const [langFilter, setLangFilter] = useState<GlossaryLanguage | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { bookmarkedTerms, toggleTermBookmark } = usePractice();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((t) => {
      if (traditionFilter !== 'all' && t.traditionId !== traditionFilter) return false;
      if (langFilter !== 'all' && t.language !== langFilter) return false;
      if (!q) return true;
      return (
        t.term.toLowerCase().includes(q) ||
        t.original.toLowerCase().includes(q) ||
        t.definition.toLowerCase().includes(q) ||
        t.etymology.toLowerCase().includes(q) ||
        t.practiceTip.toLowerCase().includes(q)
      );
    });
  }, [query, traditionFilter, langFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
          <BookText className="h-4 w-4" /> 梵汉与生命科学术语辞典
        </div>
        <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          核心法相 · 词源 · 实修对照（{GLOSSARY_TERMS.length}）
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          按脉络与语种筛选，点击词条展开语源考据、实修心要与关联宗师。
        </p>
      </header>

      {/* 检索与筛选栏 */}
      <div className="card-editorial space-y-3 rounded-3xl p-4 sm:p-5">
        <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[var(--accent-jade)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="输入术语、梵/巴/汉原文、词源或生理关键词（如 HRV、三摩地、心斋）…"
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              清空
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTraditionFilter('all')}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                traditionFilter === 'all'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              全部脉络
            </button>
            {TRADITIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTraditionFilter(t.id)}
                className="rounded-full px-3 py-1 text-xs font-semibold transition"
                style={{
                  backgroundColor:
                    traditionFilter === t.id ? `var(${t.accentVar})` : 'var(--bg-subtle)',
                  color: traditionFilter === t.id ? '#FFFDF8' : 'var(--text-secondary)',
                }}
              >
                {t.shortName}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTraditionFilter('science')}
              className="rounded-full px-3 py-1 text-xs font-semibold transition"
              style={{
                backgroundColor:
                  traditionFilter === 'science' ? 'var(--accent-indigo)' : 'var(--bg-subtle)',
                color: traditionFilter === 'science' ? '#FFFDF8' : 'var(--text-secondary)',
              }}
            >
              现代科学
            </button>
          </div>

          <div className="flex flex-wrap gap-1">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLangFilter(lang)}
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                  langFilter === lang
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]'
                    : 'border-[var(--border-color)] text-[var(--text-muted)]'
                }`}
              >
                {lang === 'all' ? '全语种' : lang}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 结果网格（使用 items-start 避免同行拉扯） */}
      {filtered.length === 0 ? (
        <div className="card-editorial rounded-3xl p-10 text-center text-sm text-[var(--text-muted)]">
          {GLOSSARY_TERMS.length === 0
            ? '术语辞典数据正在加载中，请稍后刷新。'
            : '未检索到匹配术语，请尝试更短关键词或切换筛选条件。'}
        </div>
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((term) => {
            const isOpen = expandedId === term.id;
            const saved = bookmarkedTerms.includes(term.id);
            const accentVar =
              term.traditionId && term.traditionId !== 'science'
                ? TRADITION_MAP[term.traditionId]?.accentVar ?? '--accent-jade'
                : term.traditionId === 'science'
                  ? '--accent-indigo'
                  : '--accent-jade';
            const trLabel =
              term.traditionId === 'science'
                ? '现代科学'
                : term.traditionId
                  ? TRADITION_MAP[term.traditionId]?.shortName
                  : '通识';

            return (
              <article
                key={term.id}
                className="card-editorial rounded-2xl p-4 transition hover:border-[var(--border-strong)]"
                style={{ borderTop: `3px solid var(${accentVar})` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : term.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span
                        className="rounded-full px-2 py-0.5 font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(${accentVar}) 14%, transparent)`,
                          color: `var(${accentVar})`,
                        }}
                      >
                        {trLabel}
                      </span>
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-muted)]">
                        {term.language}
                      </span>
                    </div>
                    <h3 className="font-serif-editorial mt-2 text-lg font-bold text-[var(--text-primary)]">
                      {term.term}
                    </h3>
                    <p className="text-xs italic" style={{ color: `var(${accentVar})` }}>
                      {term.original}
                      {term.pronunciation ? ` · /${term.pronunciation}/` : ''}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleTermBookmark(term.id)}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                      title={saved ? '取消收藏' : '收藏术语'}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={saved ? 'var(--accent-amber)' : 'none'}
                        color={saved ? 'var(--accent-amber)' : 'currentColor'}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : term.id)}
                      className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                      aria-label={isOpen ? '收起' : '展开'}
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <p className={`mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)] ${isOpen ? '' : 'line-clamp-3'}`}>
                  {term.definition}
                </p>

                {isOpen && (
                  <div className="mt-3 space-y-2.5 border-t border-[var(--border-color)] pt-3 text-xs leading-relaxed">
                    <div className="subtle-surface rounded-xl p-2.5 text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">词源考据：</strong>
                      {term.etymology}
                    </div>
                    {term.practiceTip && (
                      <div className="rounded-xl bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] p-2.5 text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-jade)]">
                          <Sparkles className="h-3 w-3" /> 实修心要：
                        </span>
                        {term.practiceTip}
                      </div>
                    )}
                    {term.relatedMasterIds.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] text-[var(--text-muted)]">关联宗师：</span>
                        {term.relatedMasterIds.map((mid) => {
                          const m = MASTER_MAP[mid];
                          if (!m) return null;
                          return (
                            <Link
                              key={mid}
                              to={`/master/${mid}`}
                              className="rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                            >
                              {m.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

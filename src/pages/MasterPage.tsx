import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  CheckCircle2,
  Layers,
  Lightbulb,
  PenLine,
  Quote,
  Sparkles,
} from 'lucide-react';
import { MASTER_MAP, MASTERS } from '../data/masters';
import { TRADITION_MAP } from '../data/traditions';
import { CLASSIC_CHAPTERS } from '../data/classics';
import { RichText } from '../components/reading/RichText';
import {
  FLAGSHIP_MODEL_META,
  FlagshipDiagramRenderer,
} from '../components/diagrams/FlagshipDiagramRenderer';
import { usePractice } from '../context/PracticeContext';

function stripTermTags(text: string): string {
  return text.replace(/\[\[[^|]+\|([^\]]+)\]\]/g, '$1').replace(/\*\*/g, '');
}

export const MasterPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    completedMasters,
    bookmarkedMasters,
    bookmarkedQuotes,
    notes,
    toggleMasterComplete,
    toggleMasterBookmark,
    toggleQuoteBookmark,
    saveNote,
  } = usePractice();

  const master = id ? MASTER_MAP[id] : undefined;
  const [activeLayer, setActiveLayer] = useState<1 | 2 | 3>(1);
  const [noteDraft, setNoteDraft] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setActiveLayer(1);
    setNoteDraft(id && notes[id] ? notes[id].text : '');
    setSavedFlag(false);
  }, [id]);

  // 自动保存随笔（防抖）
  useEffect(() => {
    if (!master) return;
    const currentSaved = notes[master.id]?.text ?? '';
    if (noteDraft === currentSaved) return;
    const timer = window.setTimeout(() => {
      saveNote(master.id, noteDraft);
      setSavedFlag(true);
      window.setTimeout(() => setSavedFlag(false), 1800);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [noteDraft, master, notes, saveNote]);

  if (!master) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
          未找到该宗师条目
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          {MASTERS.length === 0 ? '宗师数据正在加载中。' : '请返回总览或通过全局检索跳转。'}
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          返回总览
        </Link>
      </div>
    );
  }

  const tradition = TRADITION_MAP[master.traditionId];
  const accentVar = tradition?.accentVar ?? '--accent-jade';
  const isCompleted = completedMasters.includes(master.id);
  const isBookmarked = bookmarkedMasters.includes(master.id);
  const relatedClassics = CLASSIC_CHAPTERS.filter((c) => c.masterId === master.id);
  const modelMeta = master.flagshipModelId ? FLAGSHIP_MODEL_META[master.flagshipModelId] : undefined;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      {/* 面包屑 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={tradition ? `/tradition/${tradition.id}` : '/'}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> 返回{tradition ? tradition.name : '总览'}
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleMasterBookmark(master.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-amber)]"
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={isBookmarked ? 'var(--accent-amber)' : 'none'}
              color={isBookmarked ? 'var(--accent-amber)' : 'currentColor'}
            />
            {isBookmarked ? '已收藏' : '收藏'}
          </button>
          <button
            type="button"
            onClick={() => toggleMasterComplete(master.id)}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              backgroundColor: isCompleted
                ? 'var(--accent-jade)'
                : 'color-mix(in srgb, var(--accent-jade) 13%, var(--bg-surface))',
              color: isCompleted ? '#FFFDF8' : 'var(--accent-jade)',
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {isCompleted ? '已修完' : '标记已读'}
          </button>
        </div>
      </div>

      {/* 宗师头部名片 */}
      <header
        className="card-editorial rounded-3xl p-6 sm:p-8"
        style={{ borderTop: `4px solid var(${accentVar})` }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="rounded-full px-2.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `color-mix(in srgb, var(${accentVar}) 14%, transparent)`,
              color: `var(${accentVar})`,
            }}
          >
            {tradition?.name ?? master.traditionId}
          </span>
          <span className="text-[var(--text-muted)]">{master.period}</span>
          <span className="text-[var(--text-muted)]">· {master.lineage}</span>
        </div>

        <h1 className="font-serif-editorial mt-3 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          {master.name}{' '}
          <span className="text-lg font-normal text-[var(--text-secondary)]">
            {master.title}
          </span>
        </h1>

        <p className="font-serif-editorial mt-3 text-lg leading-relaxed text-[var(--text-primary)]">
          “{master.oneLineInsight}”
        </p>
        <p className="mt-2 text-xs text-[var(--text-secondary)]">{master.tagline}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {master.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      {/* 三层深读切换标签 */}
      <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1.5">
        {[
          { layer: 1 as const, label: '第一层 · 困境与类比', short: '困境与类比' },
          { layer: 2 as const, label: '第二层 · 精讲与纠偏', short: '精讲与纠偏' },
          { layer: 3 as const, label: '第三层 · 原典与实修', short: '原典与实修' },
        ].map((tab) => (
          <button
            key={tab.layer}
            type="button"
            onClick={() => setActiveLayer(tab.layer)}
            className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
              activeLayer === tab.layer
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="hidden sm:inline">{tab.label}</span>
            <span className="sm:hidden">{tab.short}</span>
          </button>
        ))}
      </div>

      {/* Layer 1 */}
      {activeLayer === 1 && (
        <section className="animate-fade-up space-y-5">
          <div className="card-editorial rounded-3xl p-6 sm:p-8">
            <h2 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
              他直面的人生与身心困境
            </h2>
            <p className="prose-philosophy mt-3">{stripTermTags(master.layer1.dilemma)}</p>
          </div>

          <div
            className="card-editorial rounded-3xl p-6 sm:p-8"
            style={{
              backgroundColor: `color-mix(in srgb, var(${accentVar}) 6%, var(--bg-surface))`,
            }}
          >
            <div
              className="inline-flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: `var(${accentVar})` }}
            >
              <Lightbulb className="h-4 w-4" /> 核心隐喻与直观类比
            </div>
            <h3 className="font-serif-editorial mt-2 text-xl font-bold text-[var(--text-primary)]">
              {master.layer1.analogyTitle}
            </h3>
            <p className="prose-philosophy mt-3">{stripTermTags(master.layer1.analogy)}</p>
          </div>

          <div className="card-editorial rounded-3xl p-6 sm:p-8">
            <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
              核心心法要点
            </h3>
            <ul className="mt-4 space-y-3">
              {master.layer1.coreTeachings.map((item, idx) => (
                <li
                  key={idx}
                  className="subtle-surface flex items-start gap-3 rounded-2xl p-4 text-sm leading-relaxed text-[var(--text-primary)]"
                >
                  <span
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: `var(${accentVar})` }}
                  >
                    {idx + 1}
                  </span>
                  <span>{stripTermTags(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Layer 2 */}
      {activeLayer === 2 && (
        <section className="animate-fade-up space-y-5">
          {master.layer2.sections.map((sec, idx) => (
            <article key={idx} className="card-editorial rounded-3xl p-6 sm:p-8">
              <h2 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                {sec.title}
              </h2>
              <div className="prose-philosophy mt-3 whitespace-pre-line">
                <RichText text={sec.body} />
              </div>
            </article>
          ))}

          {master.layer2.pitfalls.length > 0 && (
            <div className="card-editorial rounded-3xl p-6 sm:p-8">
              <h3 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--accent-cinnabar)]">
                <AlertTriangle className="h-5 w-5" /> 常见修行误区与纠偏
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {master.layer2.pitfalls.map((p, idx) => (
                  <div key={idx} className="subtle-surface space-y-2 rounded-2xl p-4 text-xs leading-relaxed">
                    <div className="font-semibold text-[var(--accent-cinnabar)]">
                      误区：{stripTermTags(p.misconception)}
                    </div>
                    <div className="text-[var(--text-primary)]">
                      <span className="font-semibold text-[var(--accent-jade)]">正见：</span>
                      {stripTermTags(p.correction)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-indigo)_7%,var(--bg-surface))] p-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
              <Brain className="h-4 w-4" /> 现代生命科学桥梁
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
              {stripTermTags(master.lifeScienceNote)}
            </p>
          </div>
        </section>
      )}

      {/* Layer 3 */}
      {activeLayer === 3 && (
        <section className="animate-fade-up space-y-5">
          {/* 经典摘录 */}
          <div className="space-y-4">
            <h2 className="font-serif-editorial inline-flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
              <Quote className="h-5 w-5 text-[var(--accent-amber)]" /> 原典法语摘录
            </h2>
            {master.layer3.quotes.map((q) => {
              const saved = bookmarkedQuotes.some((bq) => bq.id === q.id);
              return (
                <div key={q.id} className="card-editorial space-y-3 rounded-3xl p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-serif-editorial text-lg leading-relaxed text-[var(--text-primary)]">
                        “{q.original}”
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {q.originalLang} · 出自《{q.source}》
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleQuoteBookmark({
                          id: q.id,
                          masterId: master.id,
                          masterName: master.name,
                          text: q.original,
                          source: q.source,
                        })
                      }
                      className="shrink-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-2 text-[var(--text-secondary)] transition hover:border-[var(--accent-amber)]"
                      title={saved ? '取消收藏法语' : '收藏至书房'}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={saved ? 'var(--accent-amber)' : 'none'}
                        color={saved ? 'var(--accent-amber)' : 'currentColor'}
                      />
                    </button>
                  </div>
                  <div className="subtle-surface rounded-2xl p-3.5 text-xs leading-relaxed text-[var(--text-primary)]">
                    <strong>白话：</strong>
                    {q.vernacular}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong>实修解：</strong>
                    {stripTermTags(q.commentary)}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 实修指南 */}
          <div
            className="card-editorial rounded-3xl p-6 sm:p-8"
            style={{
              backgroundColor: `color-mix(in srgb, var(--accent-jade) 6%, var(--bg-surface))`,
            }}
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
              <Sparkles className="h-4 w-4" /> 今日可落地的实修指南
            </div>
            <p className="prose-philosophy mt-3">{stripTermTags(master.layer3.practiceGuide)}</p>
          </div>

          {/* 代表著作 */}
          <div className="card-editorial rounded-3xl p-6 sm:p-8">
            <h3 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <BookOpen className="h-5 w-5 text-[var(--accent-amber)]" /> 代表典籍
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {master.layer3.works.map((w) => (
                <div key={w.title} className="subtle-surface rounded-2xl p-4">
                  <div className="font-serif-editorial font-bold text-[var(--text-primary)]">
                    《{w.title}》
                  </div>
                  {w.period && <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{w.period}</div>}
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{w.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 嵌入旗舰交互式 SVG 图谱 */}
      {master.flagshipModelId && modelMeta && (
        <section className="card-editorial space-y-4 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: `var(${modelMeta.accentVar})` }}
              >
                <Layers className="h-4 w-4" /> 专属交互式生命科学图谱
              </span>
              <h2 className="font-serif-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {modelMeta.title}
              </h2>
            </div>
            <Link
              to={`/models?id=${encodeURIComponent(master.flagshipModelId)}`}
              className="text-xs font-semibold text-[var(--accent-jade)] hover:underline"
            >
              在图谱馆全屏查看 →
            </Link>
          </div>
          <FlagshipDiagramRenderer modelId={master.flagshipModelId} />
        </section>
      )}

      {/* 关联经典 */}
      {relatedClassics.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
            细读该宗师关联经典
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedClassics.map((c) => (
              <Link
                key={c.id}
                to={`/reader/${c.id}`}
                className="card-editorial flex items-center justify-between rounded-2xl p-4 transition hover:border-[var(--accent-amber)]"
              >
                <div>
                  <div className="font-serif-editorial font-bold text-[var(--text-primary)]">
                    《{c.workTitle}》· {c.title}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {c.passages.length} 段精讲 · 约 {c.estimatedMinutes} 分钟
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--text-muted)]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 个人随笔自动保存 */}
      <section className="card-editorial space-y-3 rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <PenLine className="h-4 w-4 text-[var(--accent-jade)]" /> 个人研习心得随笔
          </h3>
          <span className="text-xs text-[var(--text-muted)]">
            {savedFlag ? '✓ 已自动保存至书房' : '输入即自动保存至本地'}
          </span>
        </div>
        <textarea
          value={noteDraft}
          onChange={(e) => setNoteDraft(e.target.value)}
          rows={4}
          placeholder={`记录你读「${master.name}」后的体悟、疑问或明日准备践行的一件小事…`}
          className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-jade)] focus:outline-none"
        />
      </section>

      {/* 相关宗师与底部标记 */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-color)] pt-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">互参宗师：</span>
          {master.relatedMasters.map((rid) => {
            const rm = MASTER_MAP[rid];
            if (!rm) return null;
            return (
              <Link
                key={rid}
                to={`/master/${rid}`}
                className="rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
              >
                {rm.name}
              </Link>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => toggleMasterComplete(master.id)}
          className="inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-92"
          style={{ backgroundColor: isCompleted ? 'var(--accent-jade)' : `var(${accentVar})` }}
        >
          <CheckCircle2 className="h-4 w-4" />
          {isCompleted ? '已完成本师研习' : '标记为已修完'}
        </button>
      </section>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  notifyDaoShuLocalMutated,
  SYNC_HYDRATED_EVENT,
} from '../../services/cloudSync';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Compass,
  KeyRound,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react';
import { FEYNMAN_PROMPTS, type FeynmanPrompt } from '../../data/feynmanPrompts';
import { GLOSSARY_MAP } from '../../data/glossary';
import { TRADITION_MAP } from '../../data/traditions';
import {
  callChatCompletion,
  isAiConfigured,
  loadAiConfig,
  type AiConfig,
} from '../../services/aiClient';
import { AiConfigModal } from '../ai/AiConfigModal';
import type { TraditionId } from '../../types/cultivation';

const STORAGE_KEY = 'daoshu_feynman_records_v1';

interface FeynmanRecord {
  completed: boolean;
  answer: string;
  hitCount: number;
  updatedAt: string;
}

type FeynmanRecordsMap = Record<string, FeynmanRecord>;

function loadRecords(): FeynmanRecordsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as FeynmanRecordsMap) : {};
  } catch {
    return {};
  }
}

function saveRecords(records: FeynmanRecordsMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    notifyDaoShuLocalMutated();
  } catch {
    // ignore storage errors
  }
}

function sanitizePlainText(input: string): string {
  return input
    .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/__/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .trim();
}

interface OfflineEvaluation {
  pillarHits: boolean[];
  hitCount: number;
  triggeredTraps: FeynmanPrompt['commonTraps'];
}

function evaluateOffline(prompt: FeynmanPrompt, text: string): OfflineEvaluation {
  const normalized = text.trim().toLowerCase();
  const pillarHits = prompt.keyPillars.map((pillar) =>
    pillar.keywords.some((kw) => normalized.includes(kw.toLowerCase())),
  );
  const hitCount = pillarHits.filter(Boolean).length;
  const triggeredTraps = prompt.commonTraps.filter((trap) =>
    trap.triggerKeywords.some((kw) => normalized.includes(kw.toLowerCase())),
  );
  return { pillarHits, hitCount, triggeredTraps };
}

type TraditionFilter = 'all' | TraditionId;

const FILTER_OPTIONS: { id: TraditionFilter; label: string }[] = [
  { id: 'all', label: '全部四脉' },
  { id: 'buddhism', label: '佛家' },
  { id: 'daoism', label: '道家' },
  { id: 'confucianism', label: '儒家' },
  { id: 'yoga', label: '瑜伽' },
];

export const FeynmanCheckLab: React.FC = () => {
  const [records, setRecords] = useState<FeynmanRecordsMap>(() => loadRecords());

  useEffect(() => {
    const onHydrated = () => setRecords(loadRecords());
    window.addEventListener(SYNC_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(SYNC_HYDRATED_EVENT, onHydrated);
  }, []);
  const [filter, setFilter] = useState<TraditionFilter>('all');
  const [activeId, setActiveId] = useState<string>(FEYNMAN_PROMPTS[0].id);
  const [draft, setDraft] = useState<string>(() => loadRecords()[FEYNMAN_PROMPTS[0].id]?.answer ?? '');
  const [offlineResult, setOfflineResult] = useState<OfflineEvaluation | null>(null);
  const [showModelAnswer, setShowModelAnswer] = useState<boolean>(false);

  const [aiConfig, setAiConfig] = useState<AiConfig>(() => loadAiConfig());
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);

  const filteredPrompts = useMemo(
    () =>
      filter === 'all'
        ? FEYNMAN_PROMPTS
        : FEYNMAN_PROMPTS.filter((p) => p.traditionId === filter),
    [filter],
  );

  const activePrompt = useMemo(
    () => FEYNMAN_PROMPTS.find((p) => p.id === activeId) ?? FEYNMAN_PROMPTS[0],
    [activeId],
  );

  const linkedTerm = GLOSSARY_MAP[activePrompt.linkedTermId];
  const tradition = TRADITION_MAP[activePrompt.traditionId];
  const accentVar = tradition?.accentVar ?? '--accent-indigo';

  const completedCount = useMemo(
    () => FEYNMAN_PROMPTS.filter((p) => records[p.id]?.completed).length,
    [records],
  );

  const selectPrompt = (promptId: string) => {
    setActiveId(promptId);
    const rec = records[promptId];
    setDraft(rec?.answer ?? '');
    setOfflineResult(null);
    setShowModelAnswer(false);
    setAiFeedback(null);
    setAiError(null);
  };

  const handleFilterChange = (next: TraditionFilter) => {
    setFilter(next);
    const list =
      next === 'all' ? FEYNMAN_PROMPTS : FEYNMAN_PROMPTS.filter((p) => p.traditionId === next);
    if (list.length > 0 && !list.some((p) => p.id === activeId)) {
      selectPrompt(list[0].id);
    }
  };

  const persistCompletion = (promptId: string, answer: string, hitCount: number) => {
    const next: FeynmanRecordsMap = {
      ...records,
      [promptId]: {
        completed: true,
        answer,
        hitCount,
        updatedAt: new Date().toISOString(),
      },
    };
    setRecords(next);
    saveRecords(next);
  };

  const handleOfflineCheck = () => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setAiError('请先用自己的大白话写下 2–3 句解释，再进行要点核对。');
      return;
    }
    setAiError(null);
    const evalRes = evaluateOffline(activePrompt, trimmed);
    setOfflineResult(evalRes);
    persistCompletion(activePrompt.id, trimmed, evalRes.hitCount);
  };

  const runAiReview = async (cfg: AiConfig) => {
    const trimmed = draft.trim();
    if (!trimmed) {
      setAiError('请先写下你的白话解释，再发起 AI 深度点评。');
      return;
    }
    setAiError(null);
    setAiFeedback(null);
    setAiLoading(true);
    try {
      const evalRes = evaluateOffline(activePrompt, trimmed);
      setOfflineResult(evalRes);
      persistCompletion(activePrompt.id, trimmed, evalRes.hitCount);

      const pillarsText = activePrompt.keyPillars.map((p, i) => `${i + 1}. ${p.label}`).join('\n');
      const trapsText = activePrompt.commonTraps
        .map((t, i) => `${i + 1}. ${t.label}：${t.correction}`)
        .join('\n');

      const reply = await callChatCompletion(
        cfg,
        [
          {
            role: 'system',
            content:
              '你是温和、精准且通俗的东方修行导师。请用纯简体中文自然段点评学习者的费曼白话解释。严禁使用任何 Markdown 粗体星号（不要出现两个星号）、标题井号或方括号双链语法。先肯定对方说准的地方，再温和指出一个可补充或容易误解的细节，最后给出一句更地道的白话精进建议和一条今天就能验证的小练习。全文控制在 220 字左右。',
          },
          {
            role: 'user',
            content: [
              `核心概念：${activePrompt.concept}（${tradition.shortName}）`,
              `情境题目：${activePrompt.prompt}`,
              `核心支柱参考：\n${pillarsText}`,
              `常见误区参考：\n${trapsText}`,
              `学习者的白话回答：\n${trimmed}`,
            ].join('\n\n'),
          },
        ],
        { maxTokens: 1200, autoContinue: false },
      );

      setAiFeedback(sanitizePlainText(reply));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI 点评调用失败，请稍后重试或使用离线要点核对。');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiButtonClick = () => {
    const latest = loadAiConfig();
    setAiConfig(latest);
    if (!isAiConfigured(latest)) {
      setAiModalOpen(true);
      return;
    }
    void runAiReview(latest);
  };

  const hitPct = offlineResult
    ? Math.round((offlineResult.hitCount / activePrompt.keyPillars.length) * 100)
    : 0;

  return (
    <section className="card-editorial space-y-6 rounded-3xl p-6 sm:p-7">
      {/* 头部标题与完成进度 */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
            <Sparkles className="h-3.5 w-3.5" /> 费曼修学自测实验室
          </div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
            用大白话讲透东方核心心法
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
            若能不靠术语堆砌、用两三句生活语言讲给朋友听，才算真正吃透。支持纯离线要点核对与常见误区纠偏，也可随时调用自带 API 密钥获得深度点评。
          </p>
        </div>
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-2.5 text-right">
          <div className="text-[11px] text-[var(--text-muted)]">已自测心法</div>
          <div className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
            {completedCount} <span className="text-xs font-normal text-[var(--text-muted)]">/ {FEYNMAN_PROMPTS.length}</span>
          </div>
        </div>
      </div>

      {/* 四脉筛选与 12 题切换 */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.id;
            const optAccent =
              opt.id === 'all' ? '--accent-indigo' : TRADITION_MAP[opt.id].accentVar;
            const count =
              opt.id === 'all'
                ? FEYNMAN_PROMPTS.length
                : FEYNMAN_PROMPTS.filter((p) => p.traditionId === opt.id).length;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleFilterChange(opt.id)}
                className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition"
                style={{
                  borderColor: active ? `var(${optAccent})` : 'var(--border-color)',
                  backgroundColor: active
                    ? `color-mix(in srgb, var(${optAccent}) 13%, var(--bg-surface))`
                    : 'var(--bg-surface)',
                  color: active ? `var(${optAccent})` : 'var(--text-secondary)',
                }}
              >
                {opt.label}（{count}）
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {filteredPrompts.map((p) => {
            const selected = p.id === activePrompt.id;
            const done = Boolean(records[p.id]?.completed);
            const pAccent = TRADITION_MAP[p.traditionId].accentVar;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPrompt(p.id)}
                className="flex items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left transition"
                style={{
                  borderColor: selected ? `var(${pAccent})` : 'var(--border-color)',
                  backgroundColor: selected
                    ? `color-mix(in srgb, var(${pAccent}) 10%, var(--bg-surface))`
                    : 'var(--bg-page)',
                }}
              >
                <div className="min-w-0">
                  <div
                    className="truncate font-serif-editorial text-sm font-bold"
                    style={{ color: selected ? `var(${pAccent})` : 'var(--text-primary)' }}
                  >
                    {p.concept}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">
                    {TRADITION_MAP[p.traditionId].shortName}
                  </div>
                </div>
                {done ? (
                  <CheckCircle2
                    className="h-4 w-4 shrink-0"
                    style={{ color: 'var(--accent-jade)' }}
                  />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--border-strong)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 当前费曼题作答区 */}
      <div
        className="space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-5 sm:p-6"
        style={{ borderTop: `3px solid var(${accentVar})` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
              style={{
                color: `var(${accentVar})`,
                backgroundColor: `color-mix(in srgb, var(${accentVar}) 14%, transparent)`,
              }}
            >
              {tradition.shortName}
            </span>
            <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
              {activePrompt.concept}
            </h3>
            {records[activePrompt.id]?.completed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-jade)]">
                <CheckCircle2 className="h-3 w-3" /> 已自测
              </span>
            )}
          </div>
          {linkedTerm && (
            <Link
              to="/glossary"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <BookOpen className="h-3.5 w-3.5" /> 关联术语：{linkedTerm.term}
            </Link>
          )}
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-primary)]">
          {activePrompt.prompt}
        </p>

        <div className="space-y-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder="试着用 2–3 句平实的生活话写下来（不必背原文，也可以举一个日常比喻）…"
            className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3 text-sm leading-relaxed text-[var(--text-primary)] transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-[var(--text-muted)]">
              当前 {draft.trim().length} 字 · 作答进度自动保存于本机浏览器
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleOfflineCheck}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: `var(${accentVar})` }}
              >
                <Target className="h-3.5 w-3.5" /> 离线要点核对
              </button>
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleAiButtonClick}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-subtle)] disabled:opacity-60"
              >
                {aiLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5 text-[var(--accent-indigo)]" />
                )}
                BYOK AI 深度点评
              </button>
            </div>
          </div>
        </div>

        {aiError && (
          <div className="flex items-start gap-2 rounded-2xl border border-[var(--accent-cinnabar)]/40 bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))] px-4 py-3 text-xs text-[var(--text-primary)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-cinnabar)]" />
            <span>{aiError}</span>
          </div>
        )}

        {/* 离线核对结果 */}
        {offlineResult && (
          <div className="animate-fade-up space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  核心支柱命中率：{offlineResult.hitCount} / {activePrompt.keyPillars.length}
                </span>
                <span className="font-bold" style={{ color: `var(${accentVar})` }}>
                  {hitPct}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${hitPct}%`,
                    backgroundColor: `var(${accentVar})`,
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              {activePrompt.keyPillars.map((pillar, idx) => {
                const hit = offlineResult.pillarHits[idx];
                return (
                  <div
                    key={pillar.label}
                    className="flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs"
                    style={{
                      borderColor: hit
                        ? 'color-mix(in srgb, var(--accent-jade) 45%, var(--border-color))'
                        : 'var(--border-color)',
                      backgroundColor: hit
                        ? 'color-mix(in srgb, var(--accent-jade) 8%, var(--bg-page))'
                        : 'var(--bg-page)',
                    }}
                  >
                    {hit ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-jade)]" />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                    )}
                    <span className="leading-relaxed text-[var(--text-primary)]">
                      {pillar.label}
                      {!hit && (
                        <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                          （可尝试补充：{pillar.keywords.slice(0, 3).join(' / ')} 等表达）
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>

            {offlineResult.triggeredTraps.length > 0 && (
              <div className="space-y-2">
                {offlineResult.triggeredTraps.map((trap) => (
                  <div
                    key={trap.label}
                    className="rounded-xl border border-[var(--accent-amber)]/45 bg-[color-mix(in_srgb,var(--accent-amber)_9%,var(--bg-page))] px-4 py-3 text-xs leading-relaxed"
                  >
                    <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-amber)]">
                      <AlertCircle className="h-3.5 w-3.5" /> 温和纠偏：{trap.label}
                    </div>
                    <p className="mt-1 text-[var(--text-secondary)]">{trap.correction}</p>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowModelAnswer((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-indigo)] hover:underline"
            >
              {showModelAnswer ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> 收起范例白话与验证锚点
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> 展开范例白话与日常验证锚点
                </>
              )}
            </button>

            {showModelAnswer && (
              <div className="space-y-3 border-t border-[var(--border-color)] pt-3 text-xs leading-relaxed">
                <div className="space-y-1">
                  <div className="font-semibold text-[var(--text-primary)]">范例白话</div>
                  <p className="text-[var(--text-secondary)]">{activePrompt.modelAnswer}</p>
                </div>
                <div className="rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5">
                  <div className="inline-flex items-center gap-1 font-semibold text-[var(--accent-jade)]">
                    <Compass className="h-3.5 w-3.5" /> 日常验证锚点
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{activePrompt.practiceAnchor}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI 深度点评区 */}
        {aiFeedback && (
          <div className="animate-fade-up space-y-2 rounded-2xl border border-[var(--accent-indigo)]/35 bg-[color-mix(in_srgb,var(--accent-indigo)_7%,var(--bg-surface))] p-5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
              <Sparkles className="h-3.5 w-3.5" /> BYOK AI 导师点评
            </div>
            <div className="space-y-2 text-xs leading-relaxed text-[var(--text-primary)]">
              {aiFeedback
                .split(/\n+/)
                .filter((line) => line.trim().length > 0)
                .map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>
          </div>
        )}
      </div>

      <AiConfigModal
        open={aiModalOpen}
        config={aiConfig}
        onClose={() => setAiModalOpen(false)}
        onSave={(cfg) => {
          setAiConfig(cfg);
          if (isAiConfigured(cfg) && draft.trim()) {
            void runAiReview(cfg);
          }
        }}
      />
    </section>
  );
};

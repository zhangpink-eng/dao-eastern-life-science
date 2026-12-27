import React, { useEffect, useMemo, useState } from 'react';
import {
  notifyDaoShuLocalMutated,
  SYNC_HYDRATED_EVENT,
} from '../../services/cloudSync';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  Layers,
  Quote,
  RefreshCw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { usePractice } from '../../context/PracticeContext';
import { GLOSSARY_MAP } from '../../data/glossary';
import { CLASSIC_MAP } from '../../data/classics';
import { TRADITION_MAP } from '../../data/traditions';
import type { TraditionId } from '../../types/cultivation';

const SRS_STORAGE_KEY = 'daoshu_srs_cards_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export type SrsRating = 'hard' | 'good' | 'easy';

export interface SrsCardProgress {
  intervalDays: number;
  repetitions: number;
  nextDueAt: number;
  lastRating: SrsRating;
}

type SrsStore = Record<string, SrsCardProgress>;

interface ReviewCard {
  id: string;
  kind: 'term' | 'quote' | 'classic';
  traditionId: TraditionId | 'science';
  title: string;
  subtitle?: string;
  prompt: string;
  answer: string;
  source: string;
  anchor: string;
  isUserCollected: boolean;
}

interface SeedEntry {
  kind: 'term' | 'classic';
  termId?: string;
  classicId?: string;
  passageId?: string;
}

const BUILTIN_SEEDS: SeedEntry[] = [
  // 佛家 (4)
  { kind: 'term', termId: 'pratityasamutpada' },
  { kind: 'term', termId: 'shunyata' },
  { kind: 'term', termId: 'alaya-vijnana' },
  { kind: 'classic', classicId: 'heart-sutra', passageId: 'heart-sutra-p1' },
  // 道家 (4)
  { kind: 'term', termId: 'xinzhai' },
  { kind: 'term', termId: 'zuowang' },
  { kind: 'term', termId: 'taixi' },
  { kind: 'classic', classicId: 'daodejing-core', passageId: 'daodejing-p1' },
  // 儒家 (4)
  { kind: 'term', termId: 'shendu' },
  { kind: 'term', termId: 'zhixing-heyi' },
  { kind: 'term', termId: 'zhi-liangzhi' },
  { kind: 'classic', classicId: 'daxue-chapter-one', passageId: 'daxue-p1' },
  // 瑜伽 (4)
  { kind: 'term', termId: 'chitta-vritti' },
  { kind: 'term', termId: 'pratyahara' },
  { kind: 'term', termId: 'koshas' },
  { kind: 'term', termId: 'pranayama' },
];

function stripMarkup(text: string): string {
  return text
    .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\*\*/g, '')
    .trim();
}

function loadSrsStore(): SrsStore {
  try {
    const raw = localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: SrsStore = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (!v || typeof v !== 'object') continue;
      const item = v as Partial<SrsCardProgress>;
      if (
        typeof item.intervalDays === 'number' &&
        typeof item.repetitions === 'number' &&
        typeof item.nextDueAt === 'number' &&
        (item.lastRating === 'hard' || item.lastRating === 'good' || item.lastRating === 'easy')
      ) {
        clean[k] = {
          intervalDays: item.intervalDays,
          repetitions: item.repetitions,
          nextDueAt: item.nextDueAt,
          lastRating: item.lastRating,
        };
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveSrsStore(store: SrsStore): void {
  try {
    localStorage.setItem(SRS_STORAGE_KEY, JSON.stringify(store));
    notifyDaoShuLocalMutated();
  } catch {
    // ignore storage quota errors
  }
}

function computeNextProgress(prev: SrsCardProgress | undefined, rating: SrsRating): SrsCardProgress {
  const now = Date.now();
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;

  if (rating === 'hard') {
    return {
      intervalDays: 1,
      repetitions: 0,
      nextDueAt: now + 1 * DAY_MS,
      lastRating: 'hard',
    };
  }
  if (rating === 'good') {
    return {
      intervalDays: 3,
      repetitions: prevReps + 1,
      nextDueAt: now + 3 * DAY_MS,
      lastRating: 'good',
    };
  }
  // rating === 'easy': 7 -> 14 -> 30
  let nextInterval = 7;
  if (prevInterval >= 14) {
    nextInterval = 30;
  } else if (prevInterval >= 7) {
    nextInterval = 14;
  }
  return {
    intervalDays: nextInterval,
    repetitions: prevReps + 1,
    nextDueAt: now + nextInterval * DAY_MS,
    lastRating: 'easy',
  };
}

function getKindMeta(kind: ReviewCard['kind']) {
  if (kind === 'quote') {
    return { label: '收藏法语', icon: Quote };
  }
  if (kind === 'classic') {
    return { label: '经典核心', icon: BookOpen };
  }
  return { label: '核心术语', icon: BookMarked };
}

function getTraditionAccent(traditionId: TraditionId | 'science'): { label: string; colorVar: string } {
  if (traditionId === 'science') {
    return { label: '生命科学', colorVar: '--accent-indigo' };
  }
  const tr = TRADITION_MAP[traditionId];
  return {
    label: tr?.shortName ?? '修学',
    colorVar: tr?.accentVar ?? '--accent-jade',
  };
}

function formatNextDueLabel(progress: SrsCardProgress | undefined): string {
  if (!progress) return '新牌待启';
  const diffDays = Math.ceil((progress.nextDueAt - Date.now()) / DAY_MS);
  if (diffDays <= 0) return '今日到期';
  return `${diffDays} 天后复温`;
}

export const SpacedReviewBox: React.FC = () => {
  const { bookmarkedQuotes, bookmarkedTerms, completedClassics } = usePractice();
  const [srsStore, setSrsStore] = useState<SrsStore>(() => loadSrsStore());

  useEffect(() => {
    const onHydrated = () => setSrsStore(loadSrsStore());
    window.addEventListener(SYNC_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(SYNC_HYDRATED_EVENT, onHydrated);
  }, []);
  const [flipped, setFlipped] = useState(false);
  const [extraQueueIds, setExtraQueueIds] = useState<string[] | null>(null);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  useEffect(() => {
    saveSrsStore(srsStore);
  }, [srsStore]);

  // 动态构建并按 ID 去重牌组
  const deck = useMemo<ReviewCard[]>(() => {
    const map = new Map<string, ReviewCard>();

    const addTermCard = (termId: string, isUserCollected: boolean) => {
      const term = GLOSSARY_MAP[termId];
      if (!term) return;
      const id = `term:${term.id}`;
      if (map.has(id)) return;
      map.set(id, {
        id,
        kind: 'term',
        traditionId: term.traditionId ?? 'science',
        title: stripMarkup(term.term),
        subtitle: term.original ? `${term.original} · ${term.language}` : term.language,
        prompt: `试着在心中用自己的话界定「${stripMarkup(term.term)}」的核心含义，并想出一个日常可落地的场景。`,
        answer: stripMarkup(term.definition),
        source: `术语词典 · ${term.language}${term.etymology ? `（${stripMarkup(term.etymology)}）` : ''}`,
        anchor: stripMarkup(term.practiceTip),
        isUserCollected,
      });
    };

    const addClassicCard = (classicId: string, passageId: string | undefined, isUserCollected: boolean) => {
      const ch = CLASSIC_MAP[classicId];
      if (!ch || !ch.passages || ch.passages.length === 0) return;
      const passage = passageId
        ? ch.passages.find((p) => p.id === passageId) ?? ch.passages[0]
        : ch.passages[0];
      if (!passage) return;
      const id = `classic:${ch.id}:${passage.id}`;
      if (map.has(id)) return;
      map.set(id, {
        id,
        kind: 'classic',
        traditionId: ch.traditionId,
        title: `《${ch.workTitle}》`,
        subtitle: stripMarkup(passage.heading),
        prompt: `「${stripMarkup(passage.original)}」——这段经典直指什么修心关键？你会如何用白话转述它？`,
        answer: stripMarkup(passage.vernacular),
        source: `${ch.masterName}《${ch.workTitle}》· ${ch.period}`,
        anchor: stripMarkup(
          passage.practiceNote || passage.structure?.[0] || '静读三遍，结合当下念头反观印证。',
        ),
        isUserCollected,
      });
    };

    // 1. 优先加入用户收藏法语
    bookmarkedQuotes.forEach((q) => {
      const id = `quote:${q.id}`;
      if (map.has(id)) return;
      map.set(id, {
        id,
        kind: 'quote',
        traditionId: 'confucianism',
        title: `《${q.source}》法语`,
        subtitle: q.masterName,
        prompt: `回想「${stripMarkup(q.source)}」中${q.masterName}所言：「${stripMarkup(q.text).slice(0, 26)}${q.text.length > 26 ? '……' : ''}」，它在提醒你当下的哪个执念？`,
        answer: stripMarkup(q.text),
        source: `${q.masterName}《${q.source}》`,
        anchor: '将此句作为今日微念锚点，遇情绪起伏时默诵一遍并放缓呼气。',
        isUserCollected: true,
      });
    });

    // 2. 用户收藏术语
    bookmarkedTerms.forEach((tid) => addTermCard(tid, true));

    // 3. 用户已读经典核心段（每篇取首段核心）
    completedClassics.forEach((cid) => addClassicCard(cid, undefined, true));

    // 4. 融合内置精选 16 条基础牌组（自动按 ID 去重）
    BUILTIN_SEEDS.forEach((seed) => {
      if (seed.kind === 'term' && seed.termId) {
        addTermCard(seed.termId, false);
      } else if (seed.kind === 'classic' && seed.classicId) {
        addClassicCard(seed.classicId, seed.passageId, false);
      }
    });

    return Array.from(map.values());
  }, [bookmarkedQuotes, bookmarkedTerms, completedClassics]);

  const now = Date.now();

  const dueCards = useMemo(() => {
    return deck
      .filter((card) => {
        const prog = srsStore[card.id];
        return !prog || prog.nextDueAt <= now;
      })
      .sort((a, b) => {
        const pa = srsStore[a.id];
        const pb = srsStore[b.id];
        // 用户收藏优先，其次到期时间越早越先
        if (a.isUserCollected !== b.isUserCollected) return a.isUserCollected ? -1 : 1;
        return (pa?.nextDueAt ?? 0) - (pb?.nextDueAt ?? 0);
      });
  }, [deck, srsStore, now]);

  const masteredCount = useMemo(() => {
    return deck.filter((c) => {
      const prog = srsStore[c.id];
      return Boolean(prog && prog.intervalDays >= 7);
    }).length;
  }, [deck, srsStore]);

  const masteryPct = deck.length > 0 ? Math.round((masteredCount / deck.length) * 100) : 0;

  // 当前待呈现的卡片队列
  const activeCard: ReviewCard | null = useMemo(() => {
    if (extraQueueIds !== null) {
      for (const id of extraQueueIds) {
        const found = deck.find((c) => c.id === id);
        if (found) return found;
      }
      return null;
    }
    return dueCards[0] ?? null;
  }, [deck, dueCards, extraQueueIds]);

  const remainingInQueue = extraQueueIds !== null ? extraQueueIds.length : dueCards.length;

  const handleRate = (rating: SrsRating) => {
    if (!activeCard) return;
    const prev = srsStore[activeCard.id];
    const next = computeNextProgress(prev, rating);

    const feedbackLabel =
      rating === 'hard'
        ? `已将「${activeCard.title}」设为 1 天后复温`
        : rating === 'good'
          ? `已将「${activeCard.title}」排至 3 天后复温`
          : `已将「${activeCard.title}」晋阶至 ${next.intervalDays} 天后复温`;

    setSrsStore((s) => ({ ...s, [activeCard.id]: next }));
    setSessionReviewed((n) => n + 1);
    setFlipped(false);
    setLastFeedback(feedbackLabel);

    if (extraQueueIds !== null) {
      setExtraQueueIds((prevIds) => {
        if (!prevIds) return null;
        const rest = prevIds.slice(1);
        return rest.length > 0 ? rest : null;
      });
    }
  };

  const handleStartExtraRound = () => {
    const candidates = [...deck].sort((a, b) => {
      const ia = srsStore[a.id]?.intervalDays ?? 0;
      const ib = srsStore[b.id]?.intervalDays ?? 0;
      if (ia !== ib) return ia - ib;
      return (srsStore[a.id]?.nextDueAt ?? 0) - (srsStore[b.id]?.nextDueAt ?? 0);
    });
    const picked = candidates.slice(0, Math.min(5, candidates.length)).map((c) => c.id);
    if (picked.length > 0) {
      setExtraQueueIds(picked);
      setFlipped(false);
      setLastFeedback(null);
    }
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setSrsStore({});
    setExtraQueueIds(null);
    setSessionReviewed(0);
    setFlipped(false);
    setConfirmReset(false);
    setLastFeedback('已重置全部闪卡复习进度，牌组重新就绪。');
  };

  const userCollectedCount = deck.filter((c) => c.isUserCollected).length;

  return (
    <section className="space-y-5">
      {/* 顶部标题与 SRS 统计 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
              <Layers className="h-4 w-4" /> 心法间隔复习卡片盒
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              温故知新 · 今日待复习牌组
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              自动汇总你收藏的法语（{bookmarkedQuotes.length}）、术语（{bookmarkedTerms.length}）与已读经典（{completedClassics.length}），并融合跨四脉 16 张精选核心卡（共去重纳入 {userCollectedCount} 张个人收藏）。
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetProgress}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{confirmReset ? '再次点击确认重置' : '重置复习进度'}</span>
          </button>
        </div>

        {/* 统计数字 + 熟练度进度条 */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <div className="subtle-surface rounded-2xl p-3 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">今日待复习</div>
            <div className="mt-0.5 font-serif-editorial text-2xl font-bold text-[var(--accent-cinnabar)]">
              {dueCards.length}
            </div>
          </div>
          <div className="subtle-surface rounded-2xl p-3 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">已掌握（7天+）</div>
            <div className="mt-0.5 font-serif-editorial text-2xl font-bold text-[var(--accent-jade)]">
              {masteredCount}
            </div>
          </div>
          <div className="subtle-surface rounded-2xl p-3 text-center">
            <div className="text-[11px] text-[var(--text-muted)]">总牌数</div>
            <div className="mt-0.5 font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              {deck.length}
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span>心法内化熟练度</span>
            <span className="font-semibold text-[var(--accent-jade)]">
              {masteredCount} / {deck.length}（{masteryPct}%）
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${masteryPct}%`,
                background: 'linear-gradient(90deg, var(--accent-jade), var(--accent-amber))',
              }}
            />
          </div>
        </div>

        {lastFeedback && (
          <div className="mt-3 rounded-xl bg-[color-mix(in_srgb,var(--accent-jade)_9%,var(--bg-subtle))] px-3.5 py-2 text-xs text-[var(--accent-jade)]">
            {lastFeedback}
          </div>
        )}
      </div>

      {/* 主体闪卡或收功祝贺卡 */}
      {activeCard ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1 text-xs text-[var(--text-muted)]">
            <span>
              {extraQueueIds !== null ? '加练模式' : '今日复习队列'} · 剩余{' '}
              <strong className="text-[var(--text-primary)]">{remainingInQueue}</strong> 张
            </span>
            <span>本轮已温习 {sessionReviewed} 张</span>
          </div>

          {/* 闪卡主体 */}
          {(() => {
            const kindMeta = getKindMeta(activeCard.kind);
            const KindIcon = kindMeta.icon;
            const trMeta = getTraditionAccent(activeCard.traditionId);
            const cardProg = srsStore[activeCard.id];

            return (
              <div
                className="card-editorial overflow-hidden rounded-3xl transition-all duration-300"
                style={{ borderTop: `3px solid var(${trMeta.colorVar})` }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      setFlipped((f) => !f);
                    }
                  }}
                  aria-label={flipped ? '点击翻回正面' : '点击翻转查看答案'}
                  className="min-h-[260px] cursor-pointer p-6 sm:p-8 transition-colors hover:bg-[color-mix(in_srgb,var(--bg-subtle)_45%,transparent)] focus:outline-none"
                >
                  {/* 徽标栏 */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(${trMeta.colorVar}) 14%, transparent)`,
                          color: `var(${trMeta.colorVar})`,
                        }}
                      >
                        <KindIcon className="h-3 w-3" />
                        {kindMeta.label}
                      </span>
                      <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)]">
                        {trMeta.label}
                      </span>
                      {activeCard.isUserCollected && (
                        <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_12%,transparent)] px-2.5 py-1 text-[11px] font-medium text-[var(--accent-cinnabar)]">
                          个人收藏
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {formatNextDueLabel(cardProg)}
                    </span>
                  </div>

                  {/* 正面 / 背面内容 */}
                  {!flipped ? (
                    <div className="mt-7 space-y-4">
                      <div>
                        <h3 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                          {activeCard.title}
                        </h3>
                        {activeCard.subtitle && (
                          <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">
                            {activeCard.subtitle}
                          </p>
                        )}
                      </div>
                      <p className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {activeCard.prompt}
                      </p>
                      <div className="pt-2 text-center text-xs text-[var(--text-muted)]">
                        轻触卡片或点击下方按钮翻面印证
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 space-y-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                          {activeCard.title}
                        </h3>
                        <span className="text-[11px] text-[var(--text-muted)]">洞见与出处</span>
                      </div>

                      <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 text-sm leading-relaxed text-[var(--text-primary)]">
                        {activeCard.answer}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="subtle-surface rounded-2xl p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          <div className="mb-1 text-[11px] font-semibold text-[var(--text-muted)]">
                            来源出处
                          </div>
                          {activeCard.source}
                        </div>
                        <div className="rounded-2xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                          <div className="mb-1 text-[11px] font-semibold text-[var(--accent-jade)]">
                            实修锚点
                          </div>
                          {activeCard.anchor}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 底部翻转与自评操作条 */}
                <div className="border-t border-[var(--border-color)] bg-[var(--bg-subtle)]/70 px-5 py-4">
                  {!flipped ? (
                    <button
                      type="button"
                      onClick={() => setFlipped(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
                    >
                      <RotateCw className="h-4 w-4" />
                      翻面查看洞见与实修锚点
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="text-center text-[11px] text-[var(--text-muted)]">
                        依据此刻体悟自评，系统自动安排下次复温间隔
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleRate('hard')}
                          className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-cinnabar)_35%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-cinnabar)_9%,var(--bg-surface))] px-3 py-3 text-center transition hover:brightness-95"
                        >
                          <div className="text-sm font-bold text-[var(--accent-cinnabar)]">生疏</div>
                          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">1 天后重温</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRate('good')}
                          className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-amber)_35%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-amber)_10%,var(--bg-surface))] px-3 py-3 text-center transition hover:brightness-95"
                        >
                          <div className="text-sm font-bold text-[var(--accent-amber)]">略悟</div>
                          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">3 天后复温</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRate('easy')}
                          className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-jade)_40%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-jade)_11%,var(--bg-surface))] px-3 py-3 text-center transition hover:brightness-95"
                        >
                          <div className="text-sm font-bold text-[var(--accent-jade)]">透彻</div>
                          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                            {computeNextProgress(cardProg, 'easy').intervalDays} 天后复温
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        /* 收功祝贺卡 */
        <div className="card-editorial rounded-3xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
            今日心法温习圆满
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            待复习牌组已全部收功。学而时习之，愿这些法语与概念在日常起心动念间自然照亮当下。
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStartExtraRound}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" />
              额外练习一轮（5 张）
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

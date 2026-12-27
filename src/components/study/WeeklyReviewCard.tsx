import React, { useEffect, useMemo, useState } from 'react';
import {
  notifyDaoShuLocalMutated,
  SYNC_HYDRATED_EVENT,
} from '../../services/cloudSync';
import {
  Check,
  Copy,
  Download,
  KeyRound,
  RefreshCw,
  ScrollText,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { usePractice } from '../../context/PracticeContext';
import {
  buildWeeklyReviewPrompt,
  callChatCompletion,
  generateOfflineWeeklyReview,
  isAiConfigured,
  loadAiConfig,
  type AiConfig,
  type WeeklyReviewReflectionItem,
  type WeeklyReviewSnapshot,
} from '../../services/aiClient';
import { AiConfigModal } from '../ai/AiConfigModal';
import { TRADITION_MAP } from '../../data/traditions';
import { MASTER_MAP, MASTERS } from '../../data/masters';
import { CLASSIC_CHAPTERS, CLASSIC_MAP } from '../../data/classics';
import { CULTIVATION_PROGRAMS } from '../../data/programs';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';
import { DOSHA_PROFILES, TCM_PROFILES } from '../../data/constitution';
import { evaluateUnlockedSeals, SEALS } from '../../data/alchemy';
import type { PracticeSessionLog } from '../../types/cultivation';

const REVIEW_STORAGE_KEY = 'daoshu_weekly_review_v1';

const LOG_TYPE_LABEL: Record<PracticeSessionLog['type'], string> = {
  meditation: '静坐止观',
  breathing: '呼吸调息',
  reading: '经典细读',
  contemplation: '日常观照',
};

interface StoredWeeklyReview {
  mode: 'offline' | 'ai';
  content: string;
  createdAt: number;
  dateLabel: string;
  model?: string;
}

function loadStoredReview(): StoredWeeklyReview | null {
  try {
    const raw = localStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredWeeklyReview>;
    if (typeof parsed.content !== 'string' || !parsed.content.trim()) return null;
    return {
      mode: parsed.mode === 'ai' ? 'ai' : 'offline',
      content: parsed.content,
      createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : Date.now(),
      dateLabel:
        typeof parsed.dateLabel === 'string'
          ? parsed.dateLabel
          : new Date().toLocaleDateString('zh-CN'),
      model: typeof parsed.model === 'string' ? parsed.model : undefined,
    };
  } catch {
    return null;
  }
}

function saveStoredReview(review: StoredWeeklyReview | null): void {
  try {
    if (!review) {
      localStorage.removeItem(REVIEW_STORAGE_KEY);
    } else {
      localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(review));
    }
    notifyDaoShuLocalMutated();
  } catch {
    // ignore storage errors
  }
}

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getRecent7DaySet(): Set<string> {
  const set = new Set<string>();
  const now = new Date();
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    set.add(formatLocalDate(d));
  }
  return set;
}

function truncateExcerpt(text: string, maxLen = 90): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen)}…`;
}

/** 轻量安全行内渲染：**加粗** 与 `行内码`，绝不原样残留裸 ** 符号 */
function renderInlineText(text: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index).replace(/\*\*/g, '');
      if (plain) parts.push(<React.Fragment key={`${keyPrefix}-t-${idx++}`}>{plain}</React.Fragment>);
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong
          key={`${keyPrefix}-b-${idx++}`}
          className="font-semibold text-[var(--text-primary)]"
        >
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${idx++}`}
          className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--accent-jade)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex).replace(/\*\*/g, '');
    if (tail) parts.push(<React.Fragment key={`${keyPrefix}-t-${idx++}`}>{tail}</React.Fragment>);
  }

  return parts;
}

interface ParsedSection {
  title: string | null;
  lines: string[];
}

function parseMarkdownSections(md: string): ParsedSection[] {
  const sections: ParsedSection[] = [];
  let current: ParsedSection = { title: null, lines: [] };

  for (const rawLine of md.replace(/\r\n/g, '\n').split('\n')) {
    const trimmed = rawLine.trim();
    if (/^#\s+/.test(trimmed)) {
      // 主标题由卡片头部统一承接，跳过重复行
      continue;
    }
    if (/^##\s+/.test(trimmed)) {
      if (current.title !== null || current.lines.length > 0) {
        sections.push(current);
      }
      current = {
        title: trimmed.replace(/^##\s+/, '').replace(/\*\*/g, '').trim(),
        lines: [],
      };
      continue;
    }
    current.lines.push(rawLine);
  }
  if (current.title !== null || current.lines.length > 0) {
    sections.push(current);
  }
  return sections;
}

const SECTION_ACCENTS = [
  'var(--accent-jade)',
  'var(--accent-indigo)',
  'var(--accent-amber)',
  'var(--accent-cinnabar)',
];

const ReviewMarkdownView: React.FC<{ content: string }> = ({ content }) => {
  const sections = useMemo(() => parseMarkdownSections(content), [content]);
  const noteFooterLines: string[] = [];

  const bodySections = sections.filter((s) => s.title !== null || s.lines.some((l) => l.trim()));

  const renderLines = (lines: string[], secIdx: number) => {
    const blocks: React.ReactNode[] = [];
    let bulletBuffer: string[] = [];
    let orderedBuffer: string[] = [];
    let blockKey = 0;

    const flushBullets = () => {
      if (bulletBuffer.length === 0) return;
      blocks.push(
        <ul key={`s${secIdx}-ul-${blockKey++}`} className="space-y-1.5 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          {bulletBuffer.map((item, i) => (
            <li key={i} className="list-disc marker:text-[var(--accent-jade)]">
              {renderInlineText(item, `s${secIdx}-li-${blockKey}-${i}`)}
            </li>
          ))}
        </ul>,
      );
      bulletBuffer = [];
    };

    const flushOrdered = () => {
      if (orderedBuffer.length === 0) return;
      blocks.push(
        <ol key={`s${secIdx}-ol-${blockKey++}`} className="space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          {orderedBuffer.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2"
            >
              <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-jade)] text-[10px] font-bold text-white">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                {renderInlineText(item, `s${secIdx}-ol-${blockKey}-${i}`)}
              </span>
            </li>
          ))}
        </ol>,
      );
      orderedBuffer = [];
    };

    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line === '---') {
        flushBullets();
        flushOrdered();
        continue;
      }
      if (/^###\s+/.test(line)) {
        flushBullets();
        flushOrdered();
        blocks.push(
          <h4
            key={`s${secIdx}-h4-${blockKey++}`}
            className="font-serif-editorial pt-1 text-xs font-bold text-[var(--text-primary)]"
          >
            {renderInlineText(line.replace(/^###\s+/, ''), `s${secIdx}-h4t-${blockKey}`)}
          </h4>,
        );
      } else if (/^>\s?/.test(line)) {
        flushBullets();
        flushOrdered();
        const quoteText = line.replace(/^>\s?/, '');
        if (quoteText.startsWith('注：')) {
          noteFooterLines.push(quoteText);
        } else {
          blocks.push(
            <blockquote
              key={`s${secIdx}-q-${blockKey++}`}
              className="rounded-xl border-l-3 border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_8%,var(--bg-surface))] px-3.5 py-2.5 text-xs italic leading-relaxed text-[var(--text-secondary)]"
            >
              {renderInlineText(quoteText, `s${secIdx}-qt-${blockKey}`)}
            </blockquote>,
          );
        }
      } else if (/^[-*]\s+/.test(line)) {
        flushOrdered();
        bulletBuffer.push(line.replace(/^[-*]\s+/, ''));
      } else if (/^\d+[.)、]\s*/.test(line)) {
        flushBullets();
        orderedBuffer.push(line.replace(/^\d+[.)、]\s*/, ''));
      } else {
        flushBullets();
        flushOrdered();
        blocks.push(
          <p
            key={`s${secIdx}-p-${blockKey++}`}
            className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]"
          >
            {renderInlineText(line, `s${secIdx}-pt-${blockKey}`)}
          </p>,
        );
      }
    }

    flushBullets();
    flushOrdered();
    return blocks;
  };

  const renderedSections = bodySections.map((sec, idx) => {
    const accent = SECTION_ACCENTS[idx % SECTION_ACCENTS.length];
    const blocks = renderLines(sec.lines, idx);
    if (!sec.title) {
      return (
        <div key={`sec-${idx}`} className="space-y-2">
          {blocks}
        </div>
      );
    }
    return (
      <div
        key={`sec-${idx}`}
        className="subtle-surface space-y-2.5 rounded-2xl p-4"
        style={{ borderLeft: `3px solid ${accent}` }}
      >
        <h3
          className="font-serif-editorial text-sm font-bold"
          style={{ color: accent }}
        >
          {sec.title}
        </h3>
        <div className="space-y-2">{blocks}</div>
      </div>
    );
  });

  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        {renderedSections.map((el, i) => (
          <div
            key={i}
            className={
              bodySections[i]?.title?.includes('下周') || bodySections.length === 1
                ? 'md:col-span-2'
                : ''
            }
          >
            {el}
          </div>
        ))}
      </div>
      {noteFooterLines.length > 0 && (
        <p className="pt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
          {noteFooterLines.join(' ')}
        </p>
      )}
    </div>
  );
};

export const WeeklyReviewCard: React.FC = () => {
  const {
    practiceLogs,
    completedMasters,
    completedClassics,
    completedProgramDays,
    pathDiagnosis,
    constitutionResult,
    completedKoans,
    completedAlchemy,
    notes,
    readingAnnotations,
    bookmarkedQuotes,
    totalMinutes,
    streakDays,
    exploredResonanceAudio,
  } = usePractice();

  const [aiConfig, setAiConfig] = useState<AiConfig>(loadAiConfig);
  const [configOpen, setConfigOpen] = useState(false);
  const [review, setReview] = useState<StoredWeeklyReview | null>(loadStoredReview);

  useEffect(() => {
    const onHydrated = () => setReview(loadStoredReview());
    window.addEventListener(SYNC_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(SYNC_HYDRATED_EVENT, onHydrated);
  }, []);
  const [loadingAi, setLoadingAi] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const unlockedSealsCount = useMemo(
    () =>
      evaluateUnlockedSeals({
        completedMastersCount: completedMasters.length,
        completedClassicsCount: completedClassics.length,
        practiceLogsCount: practiceLogs.length,
        totalMinutes,
        streakDays,
        completedProgramDaysCount: completedProgramDays.length,
        hasPathDiagnosis: Boolean(pathDiagnosis),
        completedKoansCount: completedKoans.length,
        completedAlchemyCount: completedAlchemy.length,
        hasConstitutionResult: Boolean(constitutionResult),
        exploredResonanceAudio,
        bookmarkedQuotesCount: bookmarkedQuotes.length,
      }).length,
    [
      completedMasters.length,
      completedClassics.length,
      practiceLogs.length,
      totalMinutes,
      streakDays,
      completedProgramDays.length,
      pathDiagnosis,
      completedKoans.length,
      completedAlchemy.length,
      constitutionResult,
      exploredResonanceAudio,
      bookmarkedQuotes.length,
    ],
  );

  const totalProgramDaysCount = useMemo(
    () => CULTIVATION_PROGRAMS.reduce((sum, p) => sum + (p.durationDays || p.days.length), 0),
    [],
  );

  const snapshot: WeeklyReviewSnapshot = useMemo(() => {
    const recentDays = getRecent7DaySet();
    const recentLogs = practiceLogs.filter((l) => recentDays.has(l.date));
    const recent7DaysMinutes = recentLogs.reduce(
      (sum, l) => sum + (Number(l.durationMinutes) || 0),
      0,
    );
    const recent7DaysTypes: Record<string, number> = {};
    recentLogs.forEach((l) => {
      const label = LOG_TYPE_LABEL[l.type] ?? l.type;
      recent7DaysTypes[label] = (recent7DaysTypes[label] ?? 0) + 1;
    });

    const reflectionCandidates: Array<WeeklyReviewReflectionItem & { ts: number }> = [];
    Object.entries(notes).forEach(([masterId, rec]) => {
      if (!rec.text.trim()) return;
      reflectionCandidates.push({
        source: '随笔',
        label: MASTER_MAP[masterId]?.name ?? masterId,
        excerpt: truncateExcerpt(rec.text),
        ts: rec.updatedAt,
      });
    });
    Object.entries(readingAnnotations).forEach(([key, ann]) => {
      if (!ann.text.trim()) return;
      const [cid] = key.split('::');
      const ch = CLASSIC_MAP[cid];
      reflectionCandidates.push({
        source: '批注',
        label: ch ? `《${ch.workTitle}》` : cid,
        excerpt: truncateExcerpt(ann.text),
        ts: ann.updatedAt,
      });
    });
    practiceLogs.forEach((log) => {
      if (!log.note?.trim()) return;
      reflectionCandidates.push({
        source: '打卡感悟',
        label: `${log.date} · ${LOG_TYPE_LABEL[log.type]}`,
        excerpt: truncateExcerpt(log.note),
        ts: log.timestamp,
      });
    });

    const recentReflections = reflectionCandidates
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 3)
      .map(({ source, label, excerpt }) => ({ source, label, excerpt }));

    const primaryTradition = pathDiagnosis
      ? TRADITION_MAP[pathDiagnosis.primaryTradition]?.name ?? pathDiagnosis.primaryTradition
      : null;
    const secondaryTradition = pathDiagnosis?.secondaryTradition
      ? TRADITION_MAP[pathDiagnosis.secondaryTradition]?.name ?? pathDiagnosis.secondaryTradition
      : null;
    const pathDiagnosisSummary = primaryTradition
      ? `主契合「${primaryTradition}」${secondaryTradition ? `，辅修「${secondaryTradition}」` : ''}`
      : null;

    const tcmProfile = constitutionResult
      ? TCM_PROFILES[constitutionResult.tcmPrimary]
      : undefined;
    const doshaProfile = constitutionResult
      ? DOSHA_PROFILES[constitutionResult.doshaPrimary]
      : undefined;
    const constitutionSummary = constitutionResult
      ? `中医主质「${tcmProfile?.name ?? constitutionResult.tcmPrimary}」，阿育吠陀主导「${doshaProfile?.name ?? constitutionResult.doshaPrimary}」`
      : null;
    const recommendedPatternName = tcmProfile?.recommendedPatternId
      ? BREATHING_PATTERNS.find((p) => p.id === tcmProfile.recommendedPatternId)?.name ?? null
      : null;

    return {
      generatedDate: formatLocalDate(new Date()),
      recent7DaysLogs: recentLogs.length,
      recent7DaysMinutes,
      recent7DaysTypes,
      totalLogs: practiceLogs.length,
      totalMinutes,
      streakDays,
      completedMastersCount: completedMasters.length,
      totalMastersCount: MASTERS.length,
      completedClassicsCount: completedClassics.length,
      totalClassicsCount: CLASSIC_CHAPTERS.length,
      completedProgramDaysCount: completedProgramDays.length,
      totalProgramDaysCount,
      pathDiagnosisSummary,
      primaryTraditionId: pathDiagnosis?.primaryTradition ?? null,
      constitutionSummary,
      tcmPrimaryName: tcmProfile?.name ?? null,
      doshaPrimaryName: doshaProfile?.name ?? null,
      recommendedPatternName,
      completedKoansCount: completedKoans.length,
      completedAlchemyCount: completedAlchemy.length,
      unlockedSealsCount,
      totalSealsCount: SEALS.length,
      bookmarkedQuotesCount: bookmarkedQuotes.length,
      recentReflections,
    };
  }, [
    practiceLogs,
    notes,
    readingAnnotations,
    completedMasters.length,
    completedClassics.length,
    completedProgramDays.length,
    totalProgramDaysCount,
    totalMinutes,
    streakDays,
    pathDiagnosis,
    constitutionResult,
    completedKoans.length,
    completedAlchemy.length,
    unlockedSealsCount,
    bookmarkedQuotes.length,
  ]);

  const handleGenerateOffline = () => {
    setErrorMsg(null);
    const content = generateOfflineWeeklyReview(snapshot);
    const next: StoredWeeklyReview = {
      mode: 'offline',
      content,
      createdAt: Date.now(),
      dateLabel: snapshot.generatedDate,
    };
    setReview(next);
    saveStoredReview(next);
  };

  const handleGenerateAi = async () => {
    if (!isAiConfigured(aiConfig)) {
      setConfigOpen(true);
      return;
    }
    setErrorMsg(null);
    setLoadingAi(true);
    try {
      const content = await callChatCompletion(aiConfig, buildWeeklyReviewPrompt(snapshot));
      const next: StoredWeeklyReview = {
        mode: 'ai',
        content,
        createdAt: Date.now(),
        dateLabel: snapshot.generatedDate,
        model: aiConfig.model,
      };
      setReview(next);
      saveStoredReview(next);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '生成 AI 周报失败，请检查配置或先使用离线周报。');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleCopy = async () => {
    if (!review) return;
    try {
      await navigator.clipboard.writeText(review.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setErrorMsg('当前浏览器环境不支持自动复制，请使用「下载 Markdown」。');
    }
  };

  const handleDownload = () => {
    if (!review) return;
    const blob = new Blob([`${review.content}\n`], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daoshu-weekly-review-${review.dateLabel}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setReview(null);
    setErrorMsg(null);
    saveStoredReview(null);
  };

  const reflectionCount =
    Object.keys(notes).length +
    Object.keys(readingAnnotations).length +
    practiceLogs.filter((l) => l.note?.trim()).length;

  return (
    <section
      id="weekly-review"
      className="card-editorial space-y-5 rounded-3xl p-6"
      style={{
        borderTop: '3px solid var(--accent-indigo)',
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <ScrollText className="h-4.5 w-4.5 text-[var(--accent-indigo)]" />
            <h2 className="font-serif-editorial">私人修学周报</h2>
            <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_12%,transparent)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--accent-indigo)]">
              离线即用 · BYOK 深度复盘
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            自动汇总近 7 天打卡、经典研习、体质诊断与感悟摘要，生成温和务实的阶段复盘与下周微实修建议。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setConfigOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {isAiConfigured(aiConfig) ? 'AI 已就绪' : '配置 AI'}
          </button>
          <button
            type="button"
            disabled={loadingAi}
            onClick={handleGenerateOffline}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-3.5 py-2 text-xs font-semibold text-[var(--accent-jade)] transition hover:bg-[color-mix(in_srgb,var(--accent-jade)_16%,var(--bg-surface))] disabled:opacity-60"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            离线结构化周报
          </button>
          <button
            type="button"
            disabled={loadingAi}
            onClick={handleGenerateAi}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-indigo)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-92 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {loadingAi
              ? '正在生成周报…'
              : 'AI 深度修学周报（BYOK）'}
          </button>
        </div>
      </div>

      {/* 近 7 天修学脉象紧凑数据条 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <div className="subtle-surface rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">近 7 天打卡</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
            {snapshot.recent7DaysLogs} 次 · {snapshot.recent7DaysMinutes} 分
          </div>
        </div>
        <div className="subtle-surface rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">连续修习</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums text-[var(--accent-cinnabar)]">
            {snapshot.streakDays} 天
          </div>
        </div>
        <div className="subtle-surface rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">经典 / 宗师</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
            {snapshot.completedClassicsCount}/{snapshot.totalClassicsCount} · {snapshot.completedMastersCount}/{snapshot.totalMastersCount}
          </div>
        </div>
        <div className="subtle-surface rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">7 日营完课</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums text-[var(--accent-jade)]">
            {snapshot.completedProgramDaysCount} / {snapshot.totalProgramDaysCount} 天
          </div>
        </div>
        <div className="subtle-surface rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">公案 / 炼金 / 印章</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
            {snapshot.completedKoansCount} · {snapshot.completedAlchemyCount} · {snapshot.unlockedSealsCount}/{snapshot.totalSealsCount}
          </div>
        </div>
        <div className="subtle-surface rounded-2xl px-3.5 py-2.5">
          <div className="text-[10px] text-[var(--text-muted)]">感悟留痕</div>
          <div className="mt-0.5 text-sm font-bold tabular-nums text-[var(--accent-amber)]">
            {reflectionCount} 条 · 摘 {snapshot.recentReflections.length} 条
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-[var(--accent-cinnabar)]/40 bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))] px-4 py-3 text-xs text-[var(--accent-cinnabar)]">
          {errorMsg}
        </div>
      )}

      {review ? (
        <div className="animate-fade-up space-y-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor:
                    review.mode === 'ai'
                      ? 'color-mix(in srgb, var(--accent-indigo) 14%, transparent)'
                      : 'color-mix(in srgb, var(--accent-jade) 14%, transparent)',
                  color:
                    review.mode === 'ai'
                      ? 'var(--accent-indigo)'
                      : 'var(--accent-jade)',
                }}
              >
                {review.mode === 'ai'
                  ? `AI 深度周报${review.model ? ` · ${review.model}` : ''}`
                  : '离线结构化周报'}
              </span>
              <span className="text-[var(--text-muted)]">
                生成于 {new Date(review.createdAt).toLocaleString('zh-CN')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--accent-jade)]" /> 已复制
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> 复制全文
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Download className="h-3 w-3" /> 下载 Markdown
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-muted)] hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)]"
              >
                <Trash2 className="h-3 w-3" /> 清除历史
              </button>
            </div>
          </div>

          <ReviewMarkdownView content={review.content} />
        </div>
      ) : (
        <div className="subtle-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-4 text-xs text-[var(--text-muted)]">
          <span>
            尚未生成本周修学周报。点击「离线结构化周报」即可零门槛秒出，或配置 API Key 体验个性化深度复盘。
          </span>
        </div>
      )}

      <AiConfigModal
        open={configOpen}
        config={aiConfig}
        onClose={() => setConfigOpen(false)}
        onSave={setAiConfig}
      />
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Compass,
  FlaskConical,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  EVIDENCE_DOMAINS,
  EVIDENCE_ENTRIES,
  EVIDENCE_TIERS,
  type EvidenceDomain,
  type EvidenceTier,
} from '../../data/evidenceLab';
import { TRADITION_MAP } from '../../data/traditions';

const TRADITION_FALLBACK = {
  label: '现代生命科学',
  accentVar: '--accent-indigo',
};

export const EvidenceMatrix: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState<'all' | EvidenceDomain>('all');
  const [selectedTier, setSelectedTier] = useState<'all' | EvidenceTier>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  const tierMap = useMemo(
    () => Object.fromEntries(EVIDENCE_TIERS.map((t) => [t.id, t])),
    [],
  );
  const domainMap = useMemo(
    () => Object.fromEntries(EVIDENCE_DOMAINS.map((d) => [d.id, d])),
    [],
  );

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EVIDENCE_ENTRIES.filter((entry) => {
      if (selectedDomain !== 'all' && entry.domain !== selectedDomain) return false;
      if (selectedTier !== 'all' && entry.tier !== selectedTier) return false;
      if (!q) return true;
      const haystack = [
        entry.title,
        entry.classicalSource,
        entry.modernFinding,
        entry.stillExploring,
        entry.mythDebunk,
        entry.practicalProtocol,
        entry.representativeStudy,
        entry.tierLabel,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, selectedDomain, selectedTier]);

  const tierCounts = useMemo(() => {
    const counts: Record<EvidenceTier, number> = {
      'rct-meta': 0,
      neuroimaging: 0,
      physiology: 0,
      'classical-phenomenology': 0,
    };
    filteredEntries.forEach((e) => {
      counts[e.tier] = (counts[e.tier] ?? 0) + 1;
    });
    return counts;
  }, [filteredEntries]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const resetFilters = () => {
    setSelectedDomain('all');
    setSelectedTier('all');
    setQuery('');
  };

  const hasFilters = selectedDomain !== 'all' || selectedTier !== 'all' || query.trim() !== '';

  return (
    <div className="space-y-5">
      {/* 顶部标题、搜索、筛选与分布概览 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_12%,transparent)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-jade)]">
              <FlaskConical className="h-3.5 w-3.5" /> 现代实证研究矩阵
            </span>
            <h2 className="mt-2 font-serif-editorial text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              古典法门 × 科学证据分级图谱
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
              既不因古老而盲信，也不因难测而轻慢。逐项对照临床荟萃分析、脑影像证据、生理机制边界与常见夸大误区，建立清醒可验证的修学视角。
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/60 px-3.5 py-2 text-right">
            <p className="text-[10px] text-[var(--text-muted)]">当前匹配条目</p>
            <p className="font-serif-editorial text-xl font-bold tabular-nums text-[var(--text-primary)]">
              {filteredEntries.length}
              <span className="ml-1 text-xs font-normal text-[var(--text-muted)]">
                / {EVIDENCE_ENTRIES.length}
              </span>
            </p>
          </div>
        </div>

        {/* 证据等级分布比例条 */}
        <div className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/45 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold text-[var(--text-primary)]">证据等级分布概览</span>
            <span className="text-[var(--text-muted)]">点击下方等级标签可直接交叉筛选</span>
          </div>
          <div className="mt-2.5 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
            {EVIDENCE_TIERS.map((tier) => {
              const count = tierCounts[tier.id] ?? 0;
              const pct =
                filteredEntries.length > 0 ? (count / filteredEntries.length) * 100 : 0;
              if (pct <= 0) return null;
              return (
                <div
                  key={tier.id}
                  title={`${tier.label}：${count} 项`}
                  className="h-full transition-all duration-300"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: `var(${tier.badgeVar})`,
                  }}
                />
              );
            })}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EVIDENCE_TIERS.map((tier) => {
              const active = selectedTier === tier.id;
              const count = tierCounts[tier.id] ?? 0;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTier(active ? 'all' : tier.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] transition-all ${
                    active
                      ? 'bg-[var(--bg-surface)] shadow-sm'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)]/55 hover:bg-[var(--bg-surface)]'
                  }`}
                  style={
                    active
                      ? {
                          borderColor: `var(${tier.badgeVar})`,
                        }
                      : undefined
                  }
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: `var(${tier.badgeVar})` }}
                    />
                    <span className="truncate font-medium text-[var(--text-secondary)]">
                      {tier.label}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold tabular-nums text-[var(--text-primary)]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 领域筛选 + 关键词搜索 */}
        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDomain('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                selectedDomain === 'all'
                  ? 'bg-[var(--accent-jade)] text-white shadow-sm'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              全部领域
            </button>
            {EVIDENCE_DOMAINS.map((domain) => {
              const active = selectedDomain === domain.id;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => setSelectedDomain(active ? 'all' : domain.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-[var(--accent-jade)] text-white shadow-sm'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {domain.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="检索法门、脑区、误区或关键词..."
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/65 py-2 pl-9 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-jade)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="清空检索词"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <span>已启用筛选条件</span>
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[var(--accent-jade)] hover:underline"
            >
              重置全部筛选
            </button>
          </div>
        )}
      </div>

      {/* 卡片网格：严守 items-start 防止同行卡片被拉伸 */}
      {filteredEntries.length === 0 ? (
        <div className="card-editorial rounded-3xl px-6 py-12 text-center">
          <p className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
            未找到匹配的实证条目
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            可尝试放宽证据等级、切换领域或清空搜索关键词。
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white hover:opacity-92"
          >
            恢复查看全部 {EVIDENCE_ENTRIES.length} 项
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          {filteredEntries.map((entry) => {
            const tier = tierMap[entry.tier];
            const domain = domainMap[entry.domain];
            const badgeVar = tier?.badgeVar ?? '--accent-indigo';
            const traditionInfo =
              entry.traditionId === 'science'
                ? TRADITION_FALLBACK
                : {
                    label: TRADITION_MAP[entry.traditionId]?.name ?? entry.traditionId,
                    accentVar: TRADITION_MAP[entry.traditionId]?.accentVar ?? '--accent-jade',
                  };
            const isExpanded = expandedIds.includes(entry.id);

            return (
              <article
                key={entry.id}
                className="card-editorial rounded-3xl p-5 transition-shadow hover:shadow-md"
              >
                {/* 徽标行 */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${badgeVar}) 14%, transparent)`,
                      color: `var(${badgeVar})`,
                    }}
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {entry.tierLabel || tier?.label}
                  </span>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10.5px] font-medium"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${traditionInfo.accentVar}) 11%, transparent)`,
                      color: `var(${traditionInfo.accentVar})`,
                    }}
                  >
                    {traditionInfo.label}
                  </span>
                  {domain && (
                    <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)]/70 px-2 py-0.5 text-[10.5px] text-[var(--text-muted)]">
                      {domain.label}
                    </span>
                  )}
                </div>

                {/* 标题与古典法门 */}
                <h3 className="mt-3 font-serif-editorial text-lg font-bold leading-snug text-[var(--text-primary)]">
                  {entry.title}
                </h3>
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[var(--text-secondary)]">
                  <BookOpenCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-amber)]" />
                  <span>
                    <strong className="font-semibold text-[var(--text-primary)]">对应古典法门：</strong>
                    {entry.classicalSource}
                  </span>
                </p>

                {/* 核心三分区 */}
                <div className="mt-4 space-y-2.5">
                  <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-jade)_24%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-jade)_7%,transparent)] p-3.5">
                    <h4 className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-jade)]">
                      <Sparkles className="h-3.5 w-3.5" /> 现代已证实发现
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {entry.modernFinding}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-indigo)_24%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-indigo)_6%,transparent)] p-3.5">
                    <h4 className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-indigo)]">
                      <Compass className="h-3.5 w-3.5" /> 尚在探索的科学边界
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {entry.stillExploring}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-cinnabar)_24%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-cinnabar)_6%,transparent)] p-3.5">
                    <h4 className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent-cinnabar)]">
                      <AlertCircle className="h-3.5 w-3.5" /> 常见夸大误区纠偏
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {entry.mythDebunk}
                    </p>
                  </div>
                </div>

                {/* 最低有效剂量与代表研究方向（可折叠详情区，items-start 保证独立展开） */}
                <div className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--text-primary)]">
                      最低有效实修剂量
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleExpand(entry.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-jade)] hover:underline"
                    >
                      {isExpanded ? '收起研究出处' : '查看研究方向'}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {entry.practicalProtocol}
                  </p>
                  {isExpanded && (
                    <div className="mt-3 border-t border-[var(--border-color)] pt-2.5">
                      <p className="text-[10.5px] font-semibold text-[var(--text-muted)]">
                        代表性研究方向 / 学术文献脉络
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {entry.representativeStudy}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

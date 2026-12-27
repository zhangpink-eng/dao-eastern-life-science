import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Filter,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import {
  HEXAGRAM_DYNAMICS,
  SITUATION_FILTERS,
  TRIGRAMS,
  type TrigramModel,
} from '../../data/ichingDynamics';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';

type LabMode = 'both' | 'trigrams' | 'hexagrams';

const LINE_LABELS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'] as const;

const TRIGRAM_COLORS: Record<string, string> = {
  qian: '--accent-indigo',
  kun: '--accent-amber',
  zhen: '--accent-jade',
  xun: '--accent-jade',
  kan: '--accent-indigo',
  li: '--accent-cinnabar',
  gen: '--accent-amber',
  dui: '--accent-lotus',
};

function shortNature(nature: string): string {
  return nature.split('·')[0]?.trim() || nature;
}

/** 矢量绘制三爻经卦（lines 自下而上: 0=阴, 1=阳） */
const TrigramLinesSvg: React.FC<{
  lines: [0 | 1, 0 | 1, 0 | 1];
  cx: number;
  topY: number;
  width: number;
  lineHeight: number;
  gapY: number;
  color: string;
}> = ({ lines, cx, topY, width, lineHeight, gapY, color }) => {
  const half = width / 2;
  const yinGap = Math.max(5, Math.round(width * 0.2));
  const segW = (width - yinGap) / 2;

  // 绘制顺序自上而下：lines[2] -> lines[1] -> lines[0]
  const ordered: (0 | 1)[] = [lines[2], lines[1], lines[0]];
  return (
    <g>
      {ordered.map((val, idx) => {
        const y = topY + idx * gapY;
        const r = lineHeight / 2;
        if (val === 1) {
          return (
            <rect
              key={idx}
              x={cx - half}
              y={y}
              width={width}
              height={lineHeight}
              rx={r}
              fill={color}
            />
          );
        }
        return (
          <g key={idx}>
            <rect
              x={cx - half}
              y={y}
              width={segW}
              height={lineHeight}
              rx={r}
              fill={color}
            />
            <rect
              x={cx + yinGap / 2}
              y={y}
              width={segW}
              height={lineHeight}
              rx={r}
              fill={color}
            />
          </g>
        );
      })}
    </g>
  );
};

/** 列表卡片用的迷你六爻矢量符号 */
const MiniHexagramGlyph: React.FC<{
  lines: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  active?: boolean;
}> = ({ lines, active = false }) => {
  const color = active ? 'var(--accent-indigo)' : 'var(--text-primary)';
  const ordered = [lines[5], lines[4], lines[3], lines[2], lines[1], lines[0]];
  return (
    <svg viewBox="0 0 36 38" className="h-9 w-9 shrink-0" aria-hidden="true">
      {ordered.map((val, idx) => {
        const y = 2 + idx * 6;
        if (val === 1) {
          return (
            <rect
              key={idx}
              x={3}
              y={y}
              width={30}
              height={3.6}
              rx={1.5}
              fill={color}
            />
          );
        }
        return (
          <g key={idx}>
            <rect x={3} y={y} width={12} height={3.6} rx={1.5} fill={color} />
            <rect x={21} y={y} width={12} height={3.6} rx={1.5} fill={color} />
          </g>
        );
      })}
    </svg>
  );
};

export const IchingDynamicsLab: React.FC = () => {
  const [mode, setMode] = useState<LabMode>('both');
  const [selectedTrigramId, setSelectedTrigramId] = useState<string>(
    TRIGRAMS[0]?.id ?? 'qian',
  );
  const [situationFilter, setSituationFilter] = useState<string>('全部');
  const [selectedHexId, setSelectedHexId] = useState<string>(
    HEXAGRAM_DYNAMICS[0]?.id ?? '',
  );

  const trigramMap = useMemo(() => {
    const map: Record<string, TrigramModel> = {};
    for (const t of TRIGRAMS) {
      map[t.id] = t;
    }
    return map;
  }, []);

  const patternNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of BREATHING_PATTERNS) {
      map[p.id] = p.name;
    }
    return map;
  }, []);

  const selectedTrigram = trigramMap[selectedTrigramId] ?? TRIGRAMS[0];
  const selectedTrigramAccent =
    TRIGRAM_COLORS[selectedTrigram?.id ?? 'qian'] ?? '--accent-indigo';

  const filteredHexagrams = useMemo(() => {
    if (situationFilter === '全部') return HEXAGRAM_DYNAMICS;
    return HEXAGRAM_DYNAMICS.filter((h) =>
      h.situationTags.includes(situationFilter),
    );
  }, [situationFilter]);

  const selectedHex = useMemo(() => {
    const found = filteredHexagrams.find((h) => h.id === selectedHexId);
    return found ?? filteredHexagrams[0] ?? HEXAGRAM_DYNAMICS[0];
  }, [filteredHexagrams, selectedHexId]);

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = { 全部: HEXAGRAM_DYNAMICS.length };
    for (const tag of SITUATION_FILTERS) {
      counts[tag] = HEXAGRAM_DYNAMICS.filter((h) =>
        h.situationTags.includes(tag),
      ).length;
    }
    return counts;
  }, []);

  const upperTrigram = trigramMap[selectedHex?.upperTrigramId ?? ''];
  const lowerTrigram = trigramMap[selectedHex?.lowerTrigramId ?? ''];
  const recommendedPatternName =
    patternNameMap[selectedHex?.recommendedPatternId ?? ''] ?? '推荐调息节律';

  const handleSituationClick = (tag: string) => {
    setSituationFilter(tag);
    const matches =
      tag === '全部'
        ? HEXAGRAM_DYNAMICS
        : HEXAGRAM_DYNAMICS.filter((h) => h.situationTags.includes(tag));
    if (matches.length > 0 && !matches.some((h) => h.id === selectedHexId)) {
      setSelectedHexId(matches[0].id);
    }
  };

  const jumpToTrigram = (trigramId: string) => {
    setSelectedTrigramId(trigramId);
    if (mode === 'hexagrams') {
      setMode('both');
    }
  };

  // 八卦圆环 SVG 几何参数（viewBox 520 x 520，圆心 260,260，零重叠验证）
  const ringCx = 260;
  const ringCy = 260;
  const ringR = 176;
  const nodeR = 44;

  return (
    <div className="space-y-6">
      {/* 顶部去占卜化声明与视图模式切换 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-indigo)]/35 bg-[color-mix(in_srgb,var(--accent-indigo)_10%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--accent-indigo)]">
              <ShieldCheck className="h-3.5 w-3.5" /> 系统动力学与处境心法视角 · 去占卜化
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              《易经》八卦身心象数与处境动力学图谱
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              本馆不作吉凶占卜或宿命推演，而是把八卦与重卦视作一套古典「状态机与处境编码」：刻画能量势能、信息反馈、认知偏误与动静进退的稳态调节。
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
            {(
              [
                { id: 'both', label: '双区同览' },
                { id: 'trigrams', label: '八卦身心环' },
                { id: 'hexagrams', label: '处境与重卦' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  mode === opt.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 模块一：八卦身心象数交互环 */}
      {(mode === 'both' || mode === 'trigrams') && selectedTrigram && (
        <section
          className="card-editorial animate-fade-up space-y-5 rounded-3xl p-6 sm:p-7"
          style={{ borderTop: '4px solid var(--accent-indigo)' }}
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-color)] pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
                <Compass className="h-3.5 w-3.5" /> 交互模型一 · 经卦三爻结构
              </div>
              <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                八卦身心象数交互环
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              点击环上任意经卦节点，查看自然象、说卦身象、心理状态与系统角色。
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* 左侧 SVG 圆环 */}
            <div className="lg:col-span-6">
              <div className="mx-auto w-full max-w-[460px]">
                <svg
                  viewBox="0 0 520 520"
                  role="img"
                  aria-label="八卦身心象数交互圆环"
                  className="h-auto w-full select-none"
                >
                  {/* 外圈轨道与辅助八边形虚线 */}
                  <circle
                    cx={ringCx}
                    cy={ringCy}
                    r={ringR}
                    fill="none"
                    stroke="var(--border-color)"
                    strokeWidth="1.2"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx={ringCx}
                    cy={ringCy}
                    r={88}
                    fill="var(--bg-subtle)"
                    stroke="var(--border-color)"
                    strokeWidth="1.2"
                  />

                  {/* 连接中心与八个节点的细辐线 */}
                  {TRIGRAMS.map((trigram, idx) => {
                    const deg = -90 + idx * 45;
                    const rad = (deg * Math.PI) / 180;
                    const sx = ringCx + 88 * Math.cos(rad);
                    const sy = ringCy + 88 * Math.sin(rad);
                    const ex = ringCx + (ringR - nodeR) * Math.cos(rad);
                    const ey = ringCy + (ringR - nodeR) * Math.sin(rad);
                    const isSel = trigram.id === selectedTrigram.id;
                    const accent = TRIGRAM_COLORS[trigram.id] ?? '--accent-indigo';
                    return (
                      <line
                        key={`spoke-${trigram.id}`}
                        x1={sx}
                        y1={sy}
                        x2={ex}
                        y2={ey}
                        stroke={isSel ? `var(${accent})` : 'var(--border-strong)'}
                        strokeWidth={isSel ? 2.4 : 1}
                        strokeOpacity={isSel ? 0.95 : 0.45}
                      />
                    );
                  })}

                  {/* 中心放大预览当前选中经卦 */}
                  <circle
                    cx={ringCx}
                    cy={ringCy}
                    r={76}
                    fill={`color-mix(in srgb, var(${selectedTrigramAccent}) 9%, var(--bg-surface))`}
                    stroke={`var(${selectedTrigramAccent})`}
                    strokeWidth="1.4"
                    strokeOpacity="0.55"
                  />
                  <TrigramLinesSvg
                    lines={selectedTrigram.lines}
                    cx={ringCx}
                    topY={ringCy - 42}
                    width={58}
                    lineHeight={7.5}
                    gapY={13}
                    color={`var(${selectedTrigramAccent})`}
                  />
                  <text
                    x={ringCx}
                    y={ringCy + 16}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="24"
                    fontWeight={700}
                    className="font-serif-editorial"
                    fill="var(--text-primary)"
                  >
                    {selectedTrigram.name}
                  </text>
                  <text
                    x={ringCx}
                    y={ringCy + 42}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="11.5"
                    fontWeight={600}
                    fill={`var(${selectedTrigramAccent})`}
                  >
                    {shortNature(selectedTrigram.nature)}
                  </text>

                  {/* 8 个经卦节点（节点间距 134.7px，直径 88px，留白 46.7px 零重叠） */}
                  {TRIGRAMS.map((trigram, idx) => {
                    const deg = -90 + idx * 45;
                    const rad = (deg * Math.PI) / 180;
                    const nx = ringCx + ringR * Math.cos(rad);
                    const ny = ringCy + ringR * Math.sin(rad);
                    const isSel = trigram.id === selectedTrigram.id;
                    const accent = TRIGRAM_COLORS[trigram.id] ?? '--accent-indigo';

                    return (
                      <g
                        key={trigram.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${trigram.name}卦，${trigram.nature}，点击查看详情`}
                        onClick={() => setSelectedTrigramId(trigram.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTrigramId(trigram.id);
                          }
                        }}
                        style={{ cursor: 'pointer', outline: 'none' }}
                      >
                        {isSel && (
                          <circle
                            cx={nx}
                            cy={ny}
                            r={nodeR + 6}
                            fill={`color-mix(in srgb, var(${accent}) 15%, transparent)`}
                            stroke={`var(${accent})`}
                            strokeWidth="1.2"
                            strokeDasharray="3 3"
                          />
                        )}
                        <circle
                          cx={nx}
                          cy={ny}
                          r={nodeR}
                          fill={
                            isSel
                              ? `color-mix(in srgb, var(${accent}) 16%, var(--bg-surface))`
                              : 'var(--bg-surface)'
                          }
                          stroke={isSel ? `var(${accent})` : 'var(--border-strong)'}
                          strokeWidth={isSel ? 2.4 : 1.2}
                        />
                        <TrigramLinesSvg
                          lines={trigram.lines}
                          cx={nx}
                          topY={ny - 24}
                          width={34}
                          lineHeight={4.2}
                          gapY={7.8}
                          color={isSel ? `var(${accent})` : 'var(--text-primary)'}
                        />
                        <text
                          x={nx}
                          y={ny + 11}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="14.5"
                          fontWeight={700}
                          className="font-serif-editorial"
                          fill={isSel ? `var(${accent})` : 'var(--text-primary)'}
                          style={{ pointerEvents: 'none' }}
                        >
                          {trigram.name}
                        </text>
                        <text
                          x={nx}
                          y={ny + 28}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="10.5"
                          fontWeight={500}
                          fill="var(--text-muted)"
                          style={{ pointerEvents: 'none' }}
                        >
                          {shortNature(trigram.nature)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* 右侧经卦详析 */}
            <div className="space-y-4 lg:col-span-6">
              <div
                className="rounded-2xl border p-5"
                style={{
                  borderColor: `color-mix(in srgb, var(${selectedTrigramAccent}) 40%, var(--border-color))`,
                  backgroundColor: `color-mix(in srgb, var(${selectedTrigramAccent}) 7%, var(--bg-surface))`,
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div
                      className="text-xs font-semibold"
                      style={{ color: `var(${selectedTrigramAccent})` }}
                    >
                      经卦详析 · 自然象「{selectedTrigram.nature}」
                    </div>
                    <h4 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
                      {selectedTrigram.name}卦{' '}
                      <span className="ml-1 text-xl font-normal text-[var(--text-muted)]">
                        {selectedTrigram.symbol}
                      </span>
                    </h4>
                  </div>
                  <svg viewBox="0 0 64 46" className="h-11 w-16 shrink-0" aria-hidden="true">
                    <TrigramLinesSvg
                      lines={selectedTrigram.lines}
                      cx={32}
                      topY={7}
                      width={50}
                      lineHeight={6.5}
                      gapY={12.5}
                      color={`var(${selectedTrigramAccent})`}
                    />
                  </svg>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    说卦身象
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {selectedTrigram.bodyPart}
                  </p>
                </div>
                <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    对应心理状态
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {selectedTrigram.mindState}
                  </p>
                </div>
              </div>

              <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
                  <GitBranch className="h-3.5 w-3.5" /> 系统动力学角色
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selectedTrigram.modernSystemsRole}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--accent-jade)]/30 bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
                  <Sparkles className="h-3.5 w-3.5" /> 调心切入点
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selectedTrigram.cultivationCue}
                </p>
              </div>

              {/* 快速横排小切换（键盘/移动端友好） */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {TRIGRAMS.map((t) => {
                  const active = t.id === selectedTrigram.id;
                  const accent = TRIGRAM_COLORS[t.id] ?? '--accent-indigo';
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTrigramId(t.id)}
                      className="rounded-xl border px-2.5 py-1 text-xs font-semibold transition"
                      style={{
                        borderColor: active ? `var(${accent})` : 'var(--border-color)',
                        backgroundColor: active
                          ? `color-mix(in srgb, var(${accent}) 14%, var(--bg-surface))`
                          : 'var(--bg-surface)',
                        color: active ? `var(${accent})` : 'var(--text-secondary)',
                      }}
                    >
                      {t.symbol} {t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 模块二：当下处境映射器 & 10 大动力学重卦 */}
      {(mode === 'both' || mode === 'hexagrams') && selectedHex && (
        <section
          className="card-editorial animate-fade-up space-y-6 rounded-3xl p-6 sm:p-7"
          style={{ borderTop: '4px solid var(--accent-amber)' }}
        >
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-color)] pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
                <Layers className="h-3.5 w-3.5" /> 交互模型二 · 当下处境映射与六爻拆解
              </div>
              <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                当下处境映射器 & 十大动力学重卦
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              按你此刻身处的系统阶段筛选对应重卦，观察上下卦叠加与偏误预警。
            </p>
          </div>

          {/* 处境标签筛选栏 */}
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <Filter className="h-3.5 w-3.5" /> 选择当下处境标签：
            </div>
            <div className="flex flex-wrap gap-2">
              {['全部', ...SITUATION_FILTERS].map((tag) => {
                const active = situationFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleSituationClick(tag)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_15%,var(--bg-surface))] text-[var(--accent-amber)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{tag}</span>
                    <span className="rounded-full bg-[var(--bg-surface)] px-1.5 py-0.2 text-[10px] text-[var(--text-muted)]">
                      {filterCounts[tag] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 匹配重卦卡片矩阵 */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {filteredHexagrams.map((hex) => {
              const active = hex.id === selectedHex.id;
              const up = trigramMap[hex.upperTrigramId];
              const low = trigramMap[hex.lowerTrigramId];
              return (
                <button
                  key={hex.id}
                  type="button"
                  onClick={() => setSelectedHexId(hex.id)}
                  className="flex flex-col gap-2 rounded-2xl border p-3.5 text-left transition"
                  style={{
                    borderColor: active
                      ? 'var(--accent-indigo)'
                      : 'var(--border-color)',
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--accent-indigo) 10%, var(--bg-surface))'
                      : 'var(--bg-surface)',
                    boxShadow: active ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <MiniHexagramGlyph lines={hex.lines} active={active} />
                    <span className="text-[10px] font-semibold text-[var(--text-muted)]">
                      第 {hex.number} 卦
                    </span>
                  </div>
                  <div>
                    <div
                      className="font-serif-editorial text-base font-bold"
                      style={{
                        color: active
                          ? 'var(--accent-indigo)'
                          : 'var(--text-primary)',
                      }}
                    >
                      {hex.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      上{up?.name ?? ''} · 下{low?.name ?? ''}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {hex.situationTags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 选中重卦详析：左矢量六爻拆解图 + 右深度阐释 */}
          <div className="grid gap-6 border-t border-[var(--border-color)] pt-6 lg:grid-cols-12 items-start">
            {/* 左：大尺寸矢量六爻拆解图 */}
            <div className="subtle-surface rounded-3xl p-5 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                    周易第 {selectedHex.number} 卦 · 矢量六爻拆解
                  </div>
                  <h4 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
                    {selectedHex.name}
                  </h4>
                </div>
                <span className="rounded-full border border-[var(--accent-indigo)]/30 bg-[color-mix(in_srgb,var(--accent-indigo)_10%,var(--bg-surface))] px-3 py-1 text-[11px] font-semibold text-[var(--accent-indigo)]">
                  自下而上 · 初→上
                </span>
              </div>

              <svg
                viewBox="0 0 380 290"
                role="img"
                aria-label={`${selectedHex.name}六爻拆解图`}
                className="h-auto w-full select-none"
              >
                {/* 内外卦分隔虚线（位于四爻与三爻之间） */}
                <line
                  x1={16}
                  y1={144}
                  x2={364}
                  y2={144}
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                />

                {/* 六爻条形：idx 5 (上爻) 在最顶，idx 0 (初爻) 在最底 */}
                {[5, 4, 3, 2, 1, 0].map((lineIdx, rowIdx) => {
                  const val = selectedHex.lines[lineIdx];
                  const isUpper = lineIdx >= 3;
                  const yCenter = 36 + rowIdx * 40 + (isUpper ? 0 : 12);
                  const barY = yCenter - 7;
                  const barX = 72;
                  const barW = 166;
                  const barH = 14;
                  const yinGap = 28;
                  const segW = (barW - yinGap) / 2;
                  const fillColor = isUpper
                    ? 'var(--accent-indigo)'
                    : 'var(--accent-jade)';

                  return (
                    <g key={lineIdx}>
                      {/* 左侧爻位标注 */}
                      <text
                        x={56}
                        y={yCenter}
                        textAnchor="end"
                        dominantBaseline="central"
                        fontSize="11.5"
                        fontWeight={600}
                        fill="var(--text-secondary)"
                      >
                        {LINE_LABELS[lineIdx]}
                      </text>

                      {/* 阳爻整横 / 阴爻断横 */}
                      {val === 1 ? (
                        <rect
                          x={barX}
                          y={barY}
                          width={barW}
                          height={barH}
                          rx={5}
                          fill={fillColor}
                        />
                      ) : (
                        <g>
                          <rect
                            x={barX}
                            y={barY}
                            width={segW}
                            height={barH}
                            rx={5}
                            fill={fillColor}
                          />
                          <rect
                            x={barX + segW + yinGap}
                            y={barY}
                            width={segW}
                            height={barH}
                            rx={5}
                            fill={fillColor}
                          />
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* 右侧上卦（外卦）花括弧 */}
                <path
                  d="M 252 32 L 262 32 L 262 120 L 252 120"
                  fill="none"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1={262}
                  y1={76}
                  x2={272}
                  y2={76}
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.6"
                />
                <text
                  x={279}
                  y={64}
                  dominantBaseline="central"
                  fontSize="10.5"
                  fontWeight={600}
                  fill="var(--accent-indigo)"
                >
                  上卦（外）
                </text>
                <text
                  x={279}
                  y={84}
                  dominantBaseline="central"
                  fontSize="15"
                  fontWeight={700}
                  className="font-serif-editorial"
                  fill="var(--text-primary)"
                >
                  {upperTrigram?.name ?? ''} · {shortNature(upperTrigram?.nature ?? '')}
                </text>

                {/* 右侧下卦（内卦）花括弧 */}
                <path
                  d="M 252 164 L 262 164 L 262 252 L 252 252"
                  fill="none"
                  stroke="var(--accent-jade)"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1={262}
                  y1={208}
                  x2={272}
                  y2={208}
                  stroke="var(--accent-jade)"
                  strokeWidth="1.6"
                />
                <text
                  x={279}
                  y={196}
                  dominantBaseline="central"
                  fontSize="10.5"
                  fontWeight={600}
                  fill="var(--accent-jade)"
                >
                  下卦（内）
                </text>
                <text
                  x={279}
                  y={216}
                  dominantBaseline="central"
                  fontSize="15"
                  fontWeight={700}
                  className="font-serif-editorial"
                  fill="var(--text-primary)"
                >
                  {lowerTrigram?.name ?? ''} · {shortNature(lowerTrigram?.nature ?? '')}
                </text>
              </svg>

              {/* 图例与上下经卦联动跳转 */}
              <div className="mt-3 space-y-2.5 border-t border-[var(--border-color)] pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>整横 = 阳爻（刚/显/动）</span>
                  <span>断横 = 阴爻（柔/隐/承）</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {upperTrigram && (
                    <button
                      type="button"
                      onClick={() => jumpToTrigram(upperTrigram.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--accent-indigo)]/35 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-indigo)] transition hover:opacity-85"
                    >
                      联动上卦：{upperTrigram.symbol} {upperTrigram.name}
                    </button>
                  )}
                  {lowerTrigram && (
                    <button
                      type="button"
                      onClick={() => jumpToTrigram(lowerTrigram.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--accent-jade)]/35 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-jade)] transition hover:opacity-85"
                    >
                      联动下卦：{lowerTrigram.symbol} {lowerTrigram.name}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 右：重卦深度阐释 */}
            <div className="space-y-4 lg:col-span-7">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedHex.situationTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[var(--accent-amber)]/35 bg-[color-mix(in_srgb,var(--accent-amber)_12%,transparent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-amber)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="text-xs font-semibold text-[var(--text-muted)]">
                  系统阶段：
                  <span className="ml-1 text-[var(--text-primary)]">
                    {selectedHex.systemPhase}
                  </span>
                </div>
              </div>

              {/* 核心应对心法 */}
              <div className="rounded-2xl border-l-4 border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_7%,var(--bg-subtle))] p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
                  <Sparkles className="h-3.5 w-3.5" /> 核心应对心法
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-primary)]">
                  {selectedHex.coreWisdom}
                </p>
              </div>

              {/* 易犯心理偏误警示 */}
              <div className="rounded-2xl border border-[var(--accent-cinnabar)]/30 bg-[color-mix(in_srgb,var(--accent-cinnabar)_7%,var(--bg-surface))] p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cinnabar)]">
                  <AlertTriangle className="h-3.5 w-3.5" /> 此时最易犯的心理偏误警示
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selectedHex.psychologicalTrap}
                </p>
              </div>

              {/* 动静进退实操建议 */}
              <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
                  <Wind className="h-3.5 w-3.5" /> 动静进退实操建议
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selectedHex.actionGuide}
                </p>
              </div>

              {/* 现代神经/压力适应互证 */}
              <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Sun className="h-3.5 w-3.5 text-[var(--accent-amber)]" /> 现代神经与压力适应互证
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {selectedHex.lifeScienceLink}
                </p>
              </div>

              {/* 推荐调息直链 */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4">
                <div className="text-xs text-[var(--text-muted)]">
                  稳态调息处方：
                  <span className="ml-1 font-semibold text-[var(--text-primary)]">
                    {recommendedPatternName}
                  </span>
                </div>
                <Link
                  to={`/practice?tab=breathing&pattern=${selectedHex.recommendedPatternId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-indigo)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  前往推荐调息 <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

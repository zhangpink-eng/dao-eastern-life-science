import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Compass,
  CupSoda,
  HeartPulse,
  Leaf,
  LocateFixed,
  ScrollText,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import {
  getCurrentSolarTerm,
  SOLAR_TERMS,
  type SeasonId,
  type SolarTerm,
} from '../../data/solarTerms';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';

const SEASON_META: Record<
  SeasonId,
  {
    label: '春生' | '夏长' | '秋收' | '冬藏';
    accentVar: string;
    shortDesc: string;
  }
> = {
  spring: {
    label: '春生',
    accentVar: '--accent-jade',
    shortDesc: '疏肝升发 · 柔和启藏',
  },
  summer: {
    label: '夏长',
    accentVar: '--accent-cinnabar',
    shortDesc: '养心舒展 · 敛汗清热',
  },
  autumn: {
    label: '秋收',
    accentVar: '--accent-amber',
    shortDesc: '润肺收敛 · 宁神防燥',
  },
  winter: {
    label: '冬藏',
    accentVar: '--accent-indigo',
    shortDesc: '固肾温潜 · 蓄养元气',
  },
};

const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

const CX = 300;
const CY = 300;

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function polarToCartesian(r: number, angleDeg: number): { x: number; y: number } {
  const rad = degToRad(angleDeg);
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  };
}

function describeRingWedge(
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToCartesian(rOuter, startDeg);
  const p2 = polarToCartesian(rOuter, endDeg);
  const p3 = polarToCartesian(rInner, endDeg);
  const p4 = polarToCartesian(rInner, startDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function describeArcPath(r: number, startDeg: number, endDeg: number): string {
  const p1 = polarToCartesian(r, startDeg);
  const p2 = polarToCartesian(r, endDeg);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

function formatShortDate(term: SolarTerm): string {
  return `${term.month}/${term.day}`;
}

export const SolarTermsCompass: React.FC = () => {
  const currentTerm = useMemo(() => getCurrentSolarTerm(), []);
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonId>('all');
  const [selectedId, setSelectedId] = useState<string>(currentTerm.id);

  const patternNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of BREATHING_PATTERNS) {
      map[p.id] = p.name;
    }
    return map;
  }, []);

  const selectedTerm = useMemo(
    () => SOLAR_TERMS.find((t) => t.id === selectedId) ?? currentTerm,
    [selectedId, currentTerm],
  );

  const selectedSeasonMeta = SEASON_META[selectedTerm.season];
  const recommendedPatternName =
    patternNameMap[selectedTerm.recommendedPatternId] ?? '推荐调息节律';

  const handleFilterChange = (next: 'all' | SeasonId) => {
    setSeasonFilter(next);
    if (next !== 'all' && selectedTerm.season !== next) {
      const firstInSeason = SOLAR_TERMS.find((t) => t.season === next);
      if (firstInSeason) {
        setSelectedId(firstInSeason.id);
      }
    }
  };

  const handleBackToCurrent = () => {
    setSeasonFilter('all');
    setSelectedId(currentTerm.id);
  };

  const isSelectedCurrent = selectedTerm.id === currentTerm.id;

  return (
    <div className="space-y-6">
      {/* 顶部控制条：标题、四季快筛、回到当下 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
              <Compass className="h-4 w-4" /> 二十四节气四季罗盘 · 天人光周期节律
            </div>
            <h2 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              顺时调身：从太阳黄经到脏腑与内分泌节律
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              已按当前公历自动定位当下节气：
              <span
                className="mx-1 font-semibold"
                style={{ color: `var(${SEASON_META[currentTerm.season].accentVar})` }}
              >
                {currentTerm.name}（{currentTerm.seasonLabel} · {currentTerm.approxDate}）
              </span>
              ，点击罗盘任意节气扇区即可联动查看养护要点。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
              <button
                type="button"
                onClick={() => handleFilterChange('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  seasonFilter === 'all'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                全部
              </button>
              {SEASON_ORDER.map((sid) => {
                const meta = SEASON_META[sid];
                const active = seasonFilter === sid;
                return (
                  <button
                    key={sid}
                    type="button"
                    onClick={() => handleFilterChange(sid)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition"
                    style={{
                      backgroundColor: active
                        ? `color-mix(in srgb, var(${meta.accentVar}) 16%, var(--bg-surface))`
                        : 'transparent',
                      color: active ? `var(${meta.accentVar})` : 'var(--text-secondary)',
                      boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: `var(${meta.accentVar})` }}
                    />
                    {meta.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleBackToCurrent}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              回到当下节气
            </button>
          </div>
        </div>
      </div>

      {/* 主联动区：左侧 24 节气环形罗盘 + 右侧节气详析卡 */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* 左侧罗盘容器 */}
        <section className="card-editorial rounded-3xl p-4 sm:p-6 lg:col-span-6">
          <div className="relative mx-auto w-full max-w-[540px]">
            <svg
              viewBox="0 0 600 600"
              role="img"
              aria-label="二十四节气环形四季罗盘"
              className="h-auto w-full select-none"
            >
              <defs>
                <filter id="solar-glow" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 外圈装饰细线与刻度环 */}
              <circle
                cx={CX}
                cy={CY}
                r={272}
                fill="none"
                stroke="var(--border-color)"
                strokeWidth="1"
                strokeDasharray="2 6"
              />

              {/* 外圈四季色带弧线 (r = 259) */}
              {SEASON_ORDER.map((sid, sIdx) => {
                const startDeg = -90 + sIdx * 90 + 1.8;
                const endDeg = -90 + (sIdx + 1) * 90 - 1.8;
                const meta = SEASON_META[sid];
                const isDimmed = seasonFilter !== 'all' && seasonFilter !== sid;
                return (
                  <path
                    key={`arc-${sid}`}
                    d={describeArcPath(259, startDeg, endDeg)}
                    fill="none"
                    stroke={`var(${meta.accentVar})`}
                    strokeWidth={seasonFilter === sid ? 9 : 6.5}
                    strokeLinecap="round"
                    opacity={isDimmed ? 0.22 : 0.88}
                    className="transition-all duration-300"
                  />
                );
              })}

              {/* 24 节气主扇区 */}
              {SOLAR_TERMS.map((term) => {
                const startDeg = -90 + term.index * 15;
                const endDeg = startDeg + 15;
                const midDeg = startDeg + 7.5;
                const meta = SEASON_META[term.season];
                const isSelected = term.id === selectedTerm.id;
                const isCurrent = term.id === currentTerm.id;
                const isFilteredOut =
                  seasonFilter !== 'all' && term.season !== seasonFilter;

                // 径向文字坐标与防倒置旋转
                const namePos = polarToCartesian(213, midDeg);
                const datePos = polarToCartesian(171, midDeg);
                const normDeg = ((midDeg % 360) + 360) % 360;
                const flipText = normDeg > 90 && normDeg < 270;
                const textRot = flipText ? midDeg + 180 : midDeg;

                // 外圈节气小刻度点
                const tickIn = polarToCartesian(250, startDeg);
                const tickOut = polarToCartesian(254, startDeg);

                // 当下节气外圈高亮脉冲圆点
                const beaconPos = polarToCartesian(279, midDeg);

                // 选中与常规填充色
                const fillExpr = isSelected
                  ? `var(${meta.accentVar})`
                  : isCurrent
                    ? `color-mix(in srgb, var(${meta.accentVar}) 24%, var(--bg-surface))`
                    : term.index % 2 === 0
                      ? `color-mix(in srgb, var(${meta.accentVar}) 9%, var(--bg-surface))`
                      : `color-mix(in srgb, var(${meta.accentVar}) 4%, var(--bg-surface))`;

                return (
                  <g
                    key={term.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${term.name}，${term.seasonLabel}，${term.approxDate}${isCurrent ? '，当下节气' : ''}`}
                    onClick={() => setSelectedId(term.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(term.id);
                      }
                    }}
                    style={{ cursor: 'pointer', outline: 'none' }}
                    opacity={isFilteredOut ? 0.28 : 1}
                    className="transition-opacity duration-200"
                  >
                    <path
                      d={describeRingWedge(148, 250, startDeg + 0.45, endDeg - 0.45)}
                      fill={fillExpr}
                      stroke={
                        isSelected
                          ? `var(${meta.accentVar})`
                          : isCurrent
                            ? `var(${meta.accentVar})`
                            : 'var(--border-color)'
                      }
                      strokeWidth={isSelected ? 2 : isCurrent ? 1.6 : 0.8}
                    />

                    {/* 外环分割刻度 */}
                    <line
                      x1={tickIn.x}
                      y1={tickIn.y}
                      x2={tickOut.x}
                      y2={tickOut.y}
                      stroke="var(--border-strong)"
                      strokeWidth={term.index % 6 === 0 ? 1.8 : 0.9}
                    />

                    {/* 节气日期小字 (r=171，径向放置，零重叠) */}
                    <text
                      x={datePos.x}
                      y={datePos.y}
                      transform={`rotate(${textRot} ${datePos.x.toFixed(2)} ${datePos.y.toFixed(2)})`}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="9"
                      fontWeight={isSelected || isCurrent ? 700 : 500}
                      fill={
                        isSelected
                          ? 'rgba(255,255,255,0.88)'
                          : 'var(--text-muted)'
                      }
                      style={{ pointerEvents: 'none' }}
                    >
                      {formatShortDate(term)}
                    </text>

                    {/* 节气中文名 (r=213，径向排布，留白充裕零重叠) */}
                    <text
                      x={namePos.x}
                      y={namePos.y}
                      transform={`rotate(${textRot} ${namePos.x.toFixed(2)} ${namePos.y.toFixed(2)})`}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="13.5"
                      fontWeight={isSelected || isCurrent ? 700 : 600}
                      letterSpacing="1.5"
                      className="font-serif-editorial"
                      fill={
                        isSelected
                          ? '#FFFFFF'
                          : isCurrent
                            ? `var(${meta.accentVar})`
                            : 'var(--text-primary)'
                      }
                      style={{ pointerEvents: 'none' }}
                    >
                      {term.name}
                    </text>

                    {/* 当下节气外环脉冲圆点 */}
                    {isCurrent && (
                      <g style={{ pointerEvents: 'none' }}>
                        <circle
                          cx={beaconPos.x}
                          cy={beaconPos.y}
                          r={8}
                          fill={`var(${meta.accentVar})`}
                          opacity={0.28}
                        >
                          <animate
                            attributeName="r"
                            values="5;10;5"
                            dur="2.4s"
                            repeatCount="indefinite"
                          />
                          <animate
                            attributeName="opacity"
                            values="0.5;0.1;0.5"
                            dur="2.4s"
                            repeatCount="indefinite"
                          />
                        </circle>
                        <circle
                          cx={beaconPos.x}
                          cy={beaconPos.y}
                          r={4.2}
                          fill={`var(${meta.accentVar})`}
                          stroke="var(--bg-surface)"
                          strokeWidth="1.5"
                          filter="url(#solar-glow)"
                        />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 内层四季象限环 (r = 104 .. 138) */}
              {SEASON_ORDER.map((sid, sIdx) => {
                const startDeg = -90 + sIdx * 90 + 0.9;
                const endDeg = -90 + (sIdx + 1) * 90 - 0.9;
                const midDeg = -90 + sIdx * 90 + 45;
                const labelPos = polarToCartesian(121, midDeg);
                const meta = SEASON_META[sid];
                const isActiveSeason =
                  seasonFilter === sid ||
                  (seasonFilter === 'all' && selectedTerm.season === sid);
                const isDimmed = seasonFilter !== 'all' && seasonFilter !== sid;

                return (
                  <g
                    key={`season-ring-${sid}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`筛选${meta.label}`}
                    onClick={() =>
                      handleFilterChange(seasonFilter === sid ? 'all' : sid)
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFilterChange(seasonFilter === sid ? 'all' : sid);
                      }
                    }}
                    style={{ cursor: 'pointer', outline: 'none' }}
                    opacity={isDimmed ? 0.3 : 1}
                  >
                    <path
                      d={describeRingWedge(104, 138, startDeg, endDeg)}
                      fill={
                        isActiveSeason
                          ? `color-mix(in srgb, var(${meta.accentVar}) 18%, var(--bg-surface))`
                          : 'var(--bg-subtle)'
                      }
                      stroke={
                        isActiveSeason
                          ? `var(${meta.accentVar})`
                          : 'var(--border-color)'
                      }
                      strokeWidth={isActiveSeason ? 1.4 : 0.8}
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="13.5"
                      fontWeight={700}
                      letterSpacing="2"
                      className="font-serif-editorial"
                      fill={
                        isActiveSeason
                          ? `var(${meta.accentVar})`
                          : 'var(--text-secondary)'
                      }
                      style={{ pointerEvents: 'none' }}
                    >
                      {meta.label}
                    </text>
                  </g>
                );
              })}

              {/* 中心太极印鉴盘 (r = 94) */}
              <circle
                cx={CX}
                cy={CY}
                r={94}
                fill="var(--bg-surface)"
                stroke="var(--border-color)"
                strokeWidth="1.2"
              />
              <circle
                cx={CX}
                cy={CY}
                r={86}
                fill={`color-mix(in srgb, var(${selectedSeasonMeta.accentVar}) 6%, var(--bg-surface))`}
                stroke={`var(${selectedSeasonMeta.accentVar})`}
                strokeWidth="1.2"
                strokeOpacity="0.45"
                strokeDasharray="3 4"
              />

              {/* 中心文字：当前选中节气 */}
              <text
                x={CX}
                y={CY - 38}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="10.5"
                fontWeight={600}
                letterSpacing="1.5"
                fill={`var(${selectedSeasonMeta.accentVar})`}
              >
                {selectedTerm.seasonLabel}
                {isSelectedCurrent ? ' · 当下' : ` · 第${selectedTerm.index + 1}候`}
              </text>
              <text
                x={CX}
                y={CY - 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="31"
                fontWeight={700}
                letterSpacing="3"
                className="font-serif-editorial"
                fill="var(--text-primary)"
              >
                {selectedTerm.name}
              </text>
              <text
                x={CX}
                y={CY + 27}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11"
                letterSpacing="0.8"
                fill="var(--text-muted)"
              >
                {selectedTerm.pinyin}
              </text>
              <text
                x={CX}
                y={CY + 49}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11.5"
                fontWeight={600}
                fill={`var(${selectedSeasonMeta.accentVar})`}
              >
                {selectedTerm.approxDate}
              </text>
            </svg>
          </div>

          {/* 底部图例与四季快览 */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[var(--border-color)] pt-3 text-[11px] text-[var(--text-secondary)]">
            {SEASON_ORDER.map((sid) => (
              <span key={sid} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: `var(${SEASON_META[sid].accentVar})` }}
                />
                <span>{SEASON_META[sid].label}</span>
                <span className="text-[var(--text-muted)]">· {SEASON_META[sid].shortDesc}</span>
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5">
              <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-55"
                  style={{ backgroundColor: `var(${SEASON_META[currentTerm.season].accentVar})` }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{ backgroundColor: `var(${SEASON_META[currentTerm.season].accentVar})` }}
                />
              </span>
              <span>外环脉冲点 = 当下节气（{currentTerm.name}）</span>
            </span>
          </div>
        </section>

        {/* 右侧节气详析卡 */}
        <section
          className="card-editorial animate-fade-up space-y-5 rounded-3xl p-6 sm:p-7 lg:col-span-6"
          style={{ borderTop: `4px solid var(${selectedSeasonMeta.accentVar})` }}
        >
          {/* 标题栏 */}
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-color)] pb-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${selectedSeasonMeta.accentVar}) 14%, transparent)`,
                    color: `var(${selectedSeasonMeta.accentVar})`,
                  }}
                >
                  {selectedTerm.seasonLabel} · 第 {selectedTerm.index + 1} 节气
                </span>
                {isSelectedCurrent && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent-jade)]/40 bg-[color-mix(in_srgb,var(--accent-jade)_10%,transparent)] px-2.5 py-0.5 font-semibold text-[var(--accent-jade)]">
                    <Sparkles className="h-3 w-3" /> 当下所处节气
                  </span>
                )}
              </div>
              <div className="flex items-baseline gap-3">
                <h3 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)]">
                  {selectedTerm.name}
                </h3>
                <span className="text-sm text-[var(--text-muted)]">
                  {selectedTerm.pinyin}
                </span>
              </div>
            </div>

            <div className="subtle-surface inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]">
              <CalendarDays
                className="h-3.5 w-3.5"
                style={{ color: `var(${selectedSeasonMeta.accentVar})` }}
              />
              近似公历 {selectedTerm.approxDate}
            </div>
          </div>

          {/* 古典养生一句 */}
          <blockquote
            className="rounded-2xl border-l-4 px-4 py-3.5"
            style={{
              borderLeftColor: `var(${selectedSeasonMeta.accentVar})`,
              backgroundColor: `color-mix(in srgb, var(${selectedSeasonMeta.accentVar}) 7%, var(--bg-subtle))`,
            }}
          >
            <div className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
              <ScrollText className="h-3.5 w-3.5" /> 古典养生法语
            </div>
            <p className="font-serif-editorial text-base leading-relaxed text-[var(--text-primary)]">
              {selectedTerm.classicalQuote}
            </p>
          </blockquote>

          {/* 分项精解卡片 */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <Leaf
                  className="h-3.5 w-3.5"
                  style={{ color: `var(${selectedSeasonMeta.accentVar})` }}
                />
                气候候应
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedTerm.climateNote}
              </p>
            </div>

            <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <HeartPulse
                  className="h-3.5 w-3.5"
                  style={{ color: `var(${selectedSeasonMeta.accentVar})` }}
                />
                脏腑养护重点
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {selectedTerm.organFocus}
              </p>
            </div>
          </div>

          <div className="subtle-surface rounded-2xl p-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <CupSoda
                className="h-3.5 w-3.5"
                style={{ color: `var(${selectedSeasonMeta.accentVar})` }}
              />
              应季食养与茶饮
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedTerm.dietAndTea}
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--accent-indigo)]/25 bg-[color-mix(in_srgb,var(--accent-indigo)_7%,var(--bg-surface))] p-4 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
              <Sun className="h-3.5 w-3.5" /> 现代光周期与季节内分泌节律
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedTerm.modernChronobiology}
            </p>
          </div>

          <div className="subtle-surface rounded-2xl p-4 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Wind
                className="h-3.5 w-3.5"
                style={{ color: `var(${selectedSeasonMeta.accentVar})` }}
              />
              当季微实修建议
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedTerm.microPractice}
            </p>
          </div>

          {/* 底部直链推荐调息 */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4">
            <div className="text-xs text-[var(--text-muted)]">
              推荐搭配调息：
              <span className="ml-1 font-semibold text-[var(--text-primary)]">
                {recommendedPatternName}
              </span>
            </div>
            <Link
              to={`/practice?tab=breathing&pattern=${selectedTerm.recommendedPatternId}`}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-90"
              style={{ backgroundColor: `var(${selectedSeasonMeta.accentVar})` }}
            >
              前往推荐调息 <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

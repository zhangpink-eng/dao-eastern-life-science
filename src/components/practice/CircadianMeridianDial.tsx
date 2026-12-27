import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Compass,
  Play,
  RotateCcw,
  Sparkles,
  SunMoon,
  Wind,
} from 'lucide-react';
import {
  SHICHEN_SLOTS,
  getShichenForHour,
  type ShichenSlot,
} from '../../data/meridianClock';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';

interface CircadianMeridianDialProps {
  onStartPattern: (patternId: string) => void;
}

const ELEMENT_COLOR_VAR: Record<ShichenSlot['element'], string> = {
  木: '--accent-jade',
  火: '--accent-cinnabar',
  土: '--accent-amber',
  金: '--text-secondary',
  水: '--accent-indigo',
};

const CX = 210;
const CY = 210;
const R_OUT = 178;
const R_IN = 98;
const R_BRANCH = 152;
const R_ORGAN = 123;
const R_DOT = 192;

function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeAnnularSector(
  cx: number,
  cy: number,
  rIn: number,
  rOut: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polar(cx, cy, rOut, startDeg);
  const p2 = polar(cx, cy, rOut, endDeg);
  const p3 = polar(cx, cy, rIn, endDeg);
  const p4 = polar(cx, cy, rIn, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOut} ${rOut} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rIn} ${rIn} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function shortOrganLabel(organ: string): string {
  return organ.replace(/经$/, '').replace(/与.*/, '').trim().slice(0, 2);
}

export const CircadianMeridianDial: React.FC<CircadianMeridianDialProps> = ({
  onStartPattern,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const currentHour = now.getHours();
  const currentSlot = useMemo(() => getShichenForHour(currentHour), [currentHour]);
  const [selectedId, setSelectedId] = useState<string>(() => currentSlot.id);

  const selectedSlot = useMemo(
    () => SHICHEN_SLOTS.find((s) => s.id === selectedId) ?? currentSlot,
    [selectedId, currentSlot],
  );

  const recommendedPattern = useMemo(
    () => BREATHING_PATTERNS.find((p) => p.id === selectedSlot.recommendedPatternId),
    [selectedSlot.recommendedPatternId],
  );

  const isViewingNow = selectedSlot.id === currentSlot.id;
  const selectedAccent = ELEMENT_COLOR_VAR[selectedSlot.element];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return (
    <section className="grid gap-6 lg:grid-cols-[1.02fr_1.08fr] lg:items-center">
      {/* 左侧 12 扇区交互 SVG 子午流注钟盘 */}
      <div className="card-editorial flex flex-col items-center rounded-3xl p-5 sm:p-6">
        <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
              十二时辰 · 子午流注节律盘
            </h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              点击任意时辰扇区，对照古法气血循行与现代昼夜节律
            </p>
          </div>
          {!isViewingNow && (
            <button
              type="button"
              onClick={() => setSelectedId(currentSlot.id)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
            >
              <RotateCcw className="h-3 w-3" /> 回到当下
            </button>
          )}
        </div>

        <div className="relative w-full max-w-[390px]">
          <svg
            viewBox="0 0 420 420"
            className="h-auto w-full select-none"
            role="img"
            aria-label="十二时辰子午流注交互钟盘"
          >
            {/* 外围雅致细圈 */}
            <circle
              cx={CX}
              cy={CY}
              r={R_DOT}
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <circle
              cx={CX}
              cy={CY}
              r={R_OUT + 3}
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="1"
            />

            {/* 12 扇区 */}
            {SHICHEN_SLOTS.map((slot, idx) => {
              const centerDeg = -90 + idx * 30;
              const startDeg = centerDeg - 15;
              const endDeg = centerDeg + 15;
              const isSelected = slot.id === selectedSlot.id;
              const isCurrent = slot.id === currentSlot.id;
              const accent = ELEMENT_COLOR_VAR[slot.element];
              const branchPos = polar(CX, CY, R_BRANCH, centerDeg);
              const organPos = polar(CX, CY, R_ORGAN, centerDeg);
              const dotPos = polar(CX, CY, R_DOT, centerDeg);
              const tickStart = polar(CX, CY, R_OUT, startDeg);
              const tickEnd = polar(CX, CY, R_OUT + 7, startDeg);

              const fillColor = isSelected
                ? `color-mix(in srgb, var(${accent}) 28%, var(--bg-surface))`
                : isCurrent
                  ? `color-mix(in srgb, var(${accent}) 15%, var(--bg-surface))`
                  : `color-mix(in srgb, var(${accent}) 5%, var(--bg-surface))`;

              const strokeColor = isSelected
                ? `var(${accent})`
                : 'var(--border-color)';

              return (
                <g
                  key={slot.id}
                  onClick={() => setSelectedId(slot.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(slot.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  aria-label={`${slot.branch} ${slot.timeRange} ${slot.organ}`}
                  className="cursor-pointer outline-none"
                >
                  <path
                    d={describeAnnularSector(CX, CY, R_IN, R_OUT, startDeg, endDeg)}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 2 : 1}
                    className="transition-colors duration-200"
                  />
                  <line
                    x1={tickStart.x}
                    y1={tickStart.y}
                    x2={tickEnd.x}
                    y2={tickEnd.y}
                    stroke="var(--border-strong)"
                    strokeWidth="1"
                  />

                  {/* 当下时辰外圈指示点 */}
                  {isCurrent && (
                    <>
                      <circle
                        cx={dotPos.x}
                        cy={dotPos.y}
                        r="8"
                        fill="color-mix(in srgb, var(--accent-cinnabar) 24%, transparent)"
                      />
                      <circle
                        cx={dotPos.x}
                        cy={dotPos.y}
                        r="4.2"
                        fill="var(--accent-cinnabar)"
                      />
                    </>
                  )}

                  {/* 地支（子~亥） */}
                  <text
                    x={branchPos.x}
                    y={branchPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-serif-editorial transition-colors"
                    fontSize={isSelected ? 18 : 16}
                    fontWeight={isSelected || isCurrent ? 700 : 600}
                    fill={isSelected ? `var(${accent})` : 'var(--text-primary)'}
                  >
                    {slot.branch.charAt(0)}
                  </text>

                  {/* 对应脏腑简称 */}
                  <text
                    x={organPos.x}
                    y={organPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="10.5"
                    fontWeight={isSelected ? 600 : 400}
                    fill={isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'}
                  >
                    {shortOrganLabel(slot.organ)}
                  </text>
                </g>
              );
            })}

            {/* 中央圆盘 */}
            <circle
              cx={CX}
              cy={CY}
              r={R_IN - 6}
              fill="var(--bg-surface)"
              stroke={`color-mix(in srgb, var(${selectedAccent}) 48%, var(--border-color))`}
              strokeWidth="1.5"
            />
            <text
              x={CX}
              y={CY - 36}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10.5"
              fontWeight="600"
              fill={isViewingNow ? 'var(--accent-cinnabar)' : 'var(--text-muted)'}
            >
              {isViewingNow ? '● 当下时辰' : '正在查阅'}
            </text>
            <text
              x={CX}
              y={CY - 8}
              textAnchor="middle"
              dominantBaseline="central"
              className="font-serif-editorial"
              fontSize="28"
              fontWeight="700"
              fill={`var(${selectedAccent})`}
            >
              {selectedSlot.branch}
            </text>
            <text
              x={CX}
              y={CY + 20}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12"
              fill="var(--text-secondary)"
            >
              {selectedSlot.timeRange}
            </text>
            <text
              x={CX}
              y={CY + 41}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="11.5"
              fontWeight="600"
              fill="var(--text-primary)"
            >
              {selectedSlot.organ} · 五行属{selectedSlot.element}
            </text>
            <text
              x={CX}
              y={CY + 62}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10"
              fill="var(--text-muted)"
            >
              本地时间 {hh}:{mm}
            </text>
          </svg>
        </div>

        {/* 五行色例 */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--text-secondary)]">
          {(['木', '火', '土', '金', '水'] as const).map((el) => (
            <span key={el} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${ELEMENT_COLOR_VAR[el]}) 65%, transparent)`,
                }}
              />
              {el}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 text-[var(--accent-cinnabar)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-cinnabar)]" />
            当下
          </span>
        </div>
      </div>

      {/* 右侧详情卡片 */}
      <article
        className="card-editorial space-y-4 rounded-3xl p-5 sm:p-7"
        style={{ borderTop: `3px solid var(${selectedAccent})` }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${selectedAccent}) 14%, transparent)`,
                  color: `var(${selectedAccent})`,
                }}
              >
                五行 · {selectedSlot.element}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                <Clock className="h-3 w-3" /> {selectedSlot.timeRange}
              </span>
              {isViewingNow && (
                <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-cinnabar)]">
                  当下当令
                </span>
              )}
            </div>
            <h3 className="font-serif-editorial mt-2 text-2xl font-bold text-[var(--text-primary)]">
              {selectedSlot.branch} · {selectedSlot.meridian}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              主理脏腑：{selectedSlot.organ}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="subtle-surface rounded-2xl p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <div className="mb-1.5 inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Compass className="h-3.5 w-3.5" style={{ color: `var(${selectedAccent})` }} />
              古典养生要旨
            </div>
            <p>{selectedSlot.classicalNote}</p>
          </div>

          <div className="subtle-surface rounded-2xl p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <div className="mb-1.5 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-indigo)]">
              <SunMoon className="h-3.5 w-3.5" />
              现代昼夜节律机制
            </div>
            <p>{selectedSlot.circadianScience}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[color-mix(in_srgb,var(--accent-cinnabar)_26%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-cinnabar)_6%,var(--bg-surface))] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-cinnabar)]">
            <AlertCircle className="h-3.5 w-3.5" /> 此时忌讳
          </div>
          <p>{selectedSlot.avoidNote}</p>
        </div>

        <div
          className="rounded-2xl border p-4 space-y-3"
          style={{
            borderColor: `color-mix(in srgb, var(${selectedAccent}) 35%, var(--border-color))`,
            backgroundColor: `color-mix(in srgb, var(${selectedAccent}) 6%, var(--bg-surface))`,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3.5 w-3.5" style={{ color: `var(${selectedAccent})` }} />
              5 分钟微实修 · {selectedSlot.microPracticeTitle}
            </div>
          </div>
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            {selectedSlot.microPracticeGuide}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Wind className="h-3.5 w-3.5" />
              推荐调息：
              <strong className="text-[var(--text-primary)]">
                {recommendedPattern?.name ?? selectedSlot.recommendedPatternId}
              </strong>
            </div>
            <button
              type="button"
              onClick={() => onStartPattern(selectedSlot.recommendedPatternId)}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-92"
              style={{ backgroundColor: `var(${selectedAccent})` }}
            >
              <Play className="h-3.5 w-3.5" /> 开始此调息
            </button>
          </div>
        </div>
      </article>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Eye, EyeOff, Sparkles, Wind } from 'lucide-react';
import { BODY_ZONES, type BodyZoneComparison } from '../../data/bodySystems';

const SVG_W = 420;
const SVG_H = 610;
const CX = 210;

function zoneY(yPercent: number): number {
  return 24 + (yPercent / 100) * 556;
}

export const BodySystemsAnatomyDiagram: React.FC = () => {
  const sortedZones = useMemo<BodyZoneComparison[]>(
    () => [...BODY_ZONES].sort((a, b) => a.yPercent - b.yPercent),
    [],
  );

  const [selectedId, setSelectedId] = useState<string>(
    () => BODY_ZONES.find((z) => z.id === 'heart')?.id ?? BODY_ZONES[0]?.id ?? 'crown',
  );
  const [showTcm, setShowTcm] = useState(true);
  const [showYoga, setShowYoga] = useState(true);
  const [showScience, setShowScience] = useState(true);

  const activeZone =
    sortedZones.find((z) => z.id === selectedId) ?? sortedZones[0] ?? BODY_ZONES[0];

  const zoneCoords = useMemo(
    () =>
      sortedZones.map((zone, idx) => ({
        zone,
        y: zoneY(zone.yPercent),
        side: idx % 2 === 0 ? ('left' as const) : ('right' as const),
      })),
    [sortedZones],
  );

  const topZoneY = zoneCoords[0]?.y ?? 62;
  const rootZoneY = zoneCoords.find((c) => c.zone.id === 'root')?.y ?? 424;
  const soleZoneY = zoneCoords.find((c) => c.zone.id === 'sole')?.y ?? 546;
  const browZoneY = zoneCoords.find((c) => c.zone.id === 'brow')?.y ?? 100;
  const throatZoneY = zoneCoords.find((c) => c.zone.id === 'throat')?.y ?? 156;
  const heartZoneY = zoneCoords.find((c) => c.zone.id === 'heart')?.y ?? 224;
  const solarZoneY = zoneCoords.find((c) => c.zone.id === 'solar')?.y ?? 296;
  const dantianZoneY = zoneCoords.find((c) => c.zone.id === 'lower-dantian')?.y ?? 356;

  // 瑜伽左右脉蛇形路径（自海底轮蜿蜒交错至眉心轮）
  const idaPath = `M ${CX} ${rootZoneY}
    C ${CX - 30} ${(rootZoneY + dantianZoneY) / 2}, ${CX - 30} ${(dantianZoneY + solarZoneY) / 2}, ${CX} ${solarZoneY}
    C ${CX + 30} ${(solarZoneY + heartZoneY) / 2}, ${CX + 30} ${(heartZoneY + throatZoneY) / 2}, ${CX} ${throatZoneY}
    C ${CX - 22} ${(throatZoneY + browZoneY) / 2 + 12}, ${CX - 20} ${browZoneY + 12}, ${CX - 6} ${browZoneY}`;

  const pingalaPath = `M ${CX} ${rootZoneY}
    C ${CX + 30} ${(rootZoneY + dantianZoneY) / 2}, ${CX + 30} ${(dantianZoneY + solarZoneY) / 2}, ${CX} ${solarZoneY}
    C ${CX - 30} ${(solarZoneY + heartZoneY) / 2}, ${CX - 30} ${(heartZoneY + throatZoneY) / 2}, ${CX} ${throatZoneY}
    C ${CX + 22} ${(throatZoneY + browZoneY) / 2 + 12}, ${CX + 20} ${browZoneY + 12}, ${CX + 6} ${browZoneY}`;

  return (
    <div className="space-y-5">
      {/* 三套图层独立开关 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowTcm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              borderColor: showTcm ? 'var(--accent-jade)' : 'var(--border-color)',
              backgroundColor: showTcm
                ? 'color-mix(in srgb, var(--accent-jade) 14%, var(--bg-surface))'
                : 'var(--bg-surface)',
              color: showTcm ? 'var(--accent-jade)' : 'var(--text-muted)',
            }}
          >
            {showTcm ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            中医任督与穴位
          </button>

          <button
            type="button"
            onClick={() => setShowYoga((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              borderColor: showYoga ? 'var(--accent-lotus)' : 'var(--border-color)',
              backgroundColor: showYoga
                ? 'color-mix(in srgb, var(--accent-lotus) 14%, var(--bg-surface))'
                : 'var(--bg-surface)',
              color: showYoga ? 'var(--accent-lotus)' : 'var(--text-muted)',
            }}
          >
            {showYoga ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            瑜伽三脉七轮
          </button>

          <button
            type="button"
            onClick={() => setShowScience((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              borderColor: showScience ? 'var(--accent-indigo)' : 'var(--border-color)',
              backgroundColor: showScience
                ? 'color-mix(in srgb, var(--accent-indigo) 14%, var(--bg-surface))'
                : 'var(--bg-surface)',
              color: showScience ? 'var(--accent-indigo)' : 'var(--text-muted)',
            }}
          >
            {showScience ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            现代神经解剖
          </button>
        </div>

        <span className="text-xs text-[var(--text-muted)]">
          点击人体中轴 8 大关键区或侧边标签，同屏对照三套身心语言
        </span>
      </div>

      {/* 主体两栏布局 */}
      <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
        {/* 左侧矢量人体轮廓 + 三图层叠加 */}
        <div className="subtle-surface flex flex-col items-center justify-center rounded-2xl p-4 sm:p-5">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="h-auto w-full max-w-[390px] select-none"
            role="img"
            aria-label="中医经络、瑜伽三脉七轮与现代神经解剖同屏对照图"
          >
            {/* 人体正面优雅剪影（头部、颈肩、手臂、躯干、骨盆与双腿） */}
            <g fill="color-mix(in srgb, var(--bg-surface) 88%, transparent)" stroke="var(--border-strong)" strokeWidth="1.5" strokeLinejoin="round">
              {/* 头部 */}
              <ellipse cx={CX} cy="92" rx="33" ry="41" />
              {/* 身体轮廓 */}
              <path
                d={`
                  M ${CX - 14} 131
                  L ${CX - 14} 152
                  C ${CX - 46} 156, ${CX - 66} 168, ${CX - 74} 194
                  L ${CX - 88} 298
                  C ${CX - 90} 314, ${CX - 84} 330, ${CX - 74} 332
                  C ${CX - 66} 332, ${CX - 64} 312, ${CX - 62} 294
                  L ${CX - 50} 214
                  C ${CX - 48} 248, ${CX - 44} 280, ${CX - 40} 312
                  C ${CX - 46} 344, ${CX - 52} 376, ${CX - 44} 418
                  L ${CX - 34} 534
                  C ${CX - 38} 548, ${CX - 48} 558, ${CX - 40} 568
                  C ${CX - 28} 574, ${CX - 16} 564, ${CX - 14} 548
                  L ${CX - 6} 418
                  L ${CX + 6} 418
                  L ${CX + 14} 548
                  C ${CX + 16} 564, ${CX + 28} 574, ${CX + 40} 568
                  C ${CX + 48} 558, ${CX + 38} 548, ${CX + 34} 534
                  L ${CX + 44} 418
                  C ${CX + 52} 376, ${CX + 46} 344, ${CX + 40} 312
                  C ${CX + 44} 280, ${CX + 48} 248, ${CX + 50} 214
                  L ${CX + 62} 294
                  C ${CX + 64} 312, ${CX + 66} 332, ${CX + 74} 332
                  C ${CX + 84} 330, ${CX + 90} 314, ${CX + 88} 298
                  L ${CX + 74} 194
                  C ${CX + 66} 168, ${CX + 46} 156, ${CX + 14} 152
                  L ${CX + 14} 131
                  Z
                `}
              />
            </g>

            {/* 柔和中轴定位基准 */}
            <line
              x1={CX}
              y1={topZoneY - 10}
              x2={CX}
              y2={rootZoneY + 10}
              stroke="var(--border-color)"
              strokeWidth="1"
              opacity="0.5"
            />

            {/* 图层 C：现代神经解剖（置于底中层，清晰而不遮盖穴位与脉轮中心） */}
            {showScience && (
              <g opacity="0.88">
                {/* 脑干与皮层柔光 */}
                <ellipse
                  cx={CX}
                  cy="76"
                  rx="22"
                  ry="18"
                  fill="color-mix(in srgb, var(--accent-indigo) 14%, transparent)"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
                {/* 迷走神经双侧分支（下行至咽喉、心脏与肠脑轴） */}
                <path
                  d={`M ${CX - 10} 92 C ${CX - 15} 130, ${CX - 22} 170, ${CX - 24} ${heartZoneY} C ${CX - 26} 262, ${CX - 22} ${solarZoneY}, ${CX - 18} ${dantianZoneY - 10}`}
                  fill="none"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                <path
                  d={`M ${CX + 10} 92 C ${CX + 15} 130, ${CX + 22} 170, ${CX + 24} ${heartZoneY} C ${CX + 26} 262, ${CX + 22} ${solarZoneY}, ${CX + 18} ${dantianZoneY - 10}`}
                  fill="none"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
                {/* 心脏与肠脑神经网细支 */}
                <path
                  d={`M ${CX - 24} ${heartZoneY} C ${CX - 10} ${heartZoneY + 6}, ${CX + 10} ${heartZoneY + 6}, ${CX + 24} ${heartZoneY}`}
                  fill="none"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.2"
                  opacity="0.7"
                />
                <ellipse
                  cx={CX}
                  cy={solarZoneY + 18}
                  rx="23"
                  ry="20"
                  fill="color-mix(in srgb, var(--accent-indigo) 11%, transparent)"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.1"
                  strokeDasharray="2 3"
                />
                {/* 交感链节（两侧竖列小圆点） */}
                {[178, 206, 234, 262, 290, 318, 346, 374].map((sy) => (
                  <g key={sy} fill="var(--accent-indigo)" opacity="0.72">
                    <circle cx={CX - 31} cy={sy} r="2.2" />
                    <circle cx={CX + 31} cy={sy} r="2.2" />
                  </g>
                ))}
                {/* 下肢坐骨/胫神经下行至足底 */}
                <path
                  d={`M ${CX - 18} ${rootZoneY - 14} C ${CX - 24} 466, ${CX - 26} 508, ${CX - 24} ${soleZoneY}`}
                  fill="none"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.65"
                />
                <path
                  d={`M ${CX + 18} ${rootZoneY - 14} C ${CX + 24} 466, ${CX + 26} 508, ${CX + 24} ${soleZoneY}`}
                  fill="none"
                  stroke="var(--accent-indigo)"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.65"
                />
              </g>
            )}

            {/* 图层 B：瑜伽三脉七轮 */}
            {showYoga && (
              <g opacity="0.9">
                {/* 中脉 Sushumna */}
                <line
                  x1={CX}
                  y1={topZoneY}
                  x2={CX}
                  y2={rootZoneY}
                  stroke="var(--accent-lotus)"
                  strokeWidth="2.6"
                  opacity="0.75"
                />
                {/* 左脉 Ida 与右脉 Pingala */}
                <path d={idaPath} fill="none" stroke="var(--accent-lotus)" strokeWidth="1.6" opacity="0.65" />
                <path
                  d={pingalaPath}
                  fill="none"
                  stroke="var(--accent-lotus)"
                  strokeWidth="1.6"
                  strokeDasharray="4 2.5"
                  opacity="0.78"
                />
                {/* 七轮莲环 */}
                {zoneCoords
                  .filter((c) => c.zone.id !== 'sole')
                  .map(({ zone, y }) => {
                    const selected = zone.id === activeZone.id;
                    return (
                      <g key={`chakra-${zone.id}`}>
                        <circle
                          cx={CX}
                          cy={y}
                          r={selected ? 15 : 11}
                          fill={`color-mix(in srgb, var(--accent-lotus) ${selected ? 26 : 12}%, transparent)`}
                          stroke="var(--accent-lotus)"
                          strokeWidth={selected ? 1.8 : 1.1}
                        />
                        <circle
                          cx={CX}
                          cy={y}
                          r={selected ? 19 : 14}
                          fill="none"
                          stroke="var(--accent-lotus)"
                          strokeWidth="0.9"
                          strokeDasharray="2.5 2.5"
                          opacity={selected ? 0.9 : 0.45}
                        />
                      </g>
                    );
                  })}
              </g>
            )}

            {/* 图层 A：中医任督与穴位 */}
            {showTcm && (
              <g>
                {/* 任脉中轴虚线 */}
                <line
                  x1={CX}
                  y1={topZoneY}
                  x2={CX}
                  y2={rootZoneY}
                  stroke="var(--accent-jade)"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
                {/* 督脉侧影微偏移线 */}
                <path
                  d={`M ${CX + 5} ${topZoneY} L ${CX + 5} ${rootZoneY}`}
                  fill="none"
                  stroke="var(--accent-jade)"
                  strokeWidth="1"
                  strokeDasharray="2 5"
                  opacity="0.55"
                />
                {/* 下肢经络至涌泉 */}
                <path
                  d={`M ${CX} ${rootZoneY} L ${CX - 22} ${soleZoneY}`}
                  fill="none"
                  stroke="var(--accent-jade)"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
                <path
                  d={`M ${CX} ${rootZoneY} L ${CX + 22} ${soleZoneY}`}
                  fill="none"
                  stroke="var(--accent-jade)"
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
                {/* 穴位菱形标点 */}
                {zoneCoords.map(({ zone, y }) => {
                  if (zone.id === 'sole') {
                    return (
                      <g key={`tcm-${zone.id}`} fill="var(--accent-jade)">
                        <circle cx={CX - 22} cy={y} r="4" stroke="var(--bg-surface)" strokeWidth="1.4" />
                        <circle cx={CX + 22} cy={y} r="4" stroke="var(--bg-surface)" strokeWidth="1.4" />
                      </g>
                    );
                  }
                  return (
                    <rect
                      key={`tcm-${zone.id}`}
                      x={CX - 3.5}
                      y={y - 3.5}
                      width="7"
                      height="7"
                      rx="1"
                      transform={`rotate(45 ${CX} ${y})`}
                      fill="var(--accent-jade)"
                      stroke="var(--bg-surface)"
                      strokeWidth="1.2"
                    />
                  );
                })}
              </g>
            )}

            {/* 8 个交互区标记点 + 零重叠左右引线标签 */}
            {zoneCoords.map(({ zone, y, side }) => {
              const selected = zone.id === activeZone.id;
              const isLeft = side === 'left';
              const anchorX = zone.id === 'sole' && !isLeft ? CX + 22 : CX;
              const lineEndX = isLeft ? 104 : 316;
              const labelX = isLeft ? 8 : 318;
              const labelW = 94;
              const accent = selected ? 'var(--accent-amber)' : 'var(--text-secondary)';

              return (
                <g
                  key={zone.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(zone.id)}
                >
                  {/* 引线 */}
                  <line
                    x1={anchorX + (isLeft ? -8 : 8)}
                    y1={y}
                    x2={lineEndX}
                    y2={y}
                    stroke={selected ? 'var(--accent-amber)' : 'var(--border-strong)'}
                    strokeWidth={selected ? 1.8 : 1}
                    strokeDasharray={selected ? undefined : '2.5 2.5'}
                  />

                  {/* 选中呼吸光晕 */}
                  {selected && (
                    <circle
                      cx={anchorX}
                      cy={y}
                      r="17"
                      fill="color-mix(in srgb, var(--accent-amber) 24%, transparent)"
                      className="animate-breathe-glow"
                    />
                  )}

                  {/* 中轴点击热区与节点 */}
                  <circle cx={anchorX} cy={y} r="18" fill="transparent" />
                  <circle
                    cx={anchorX}
                    cy={y}
                    r={selected ? 7 : 4.5}
                    fill={selected ? 'var(--accent-amber)' : 'var(--bg-surface)'}
                    stroke={selected ? 'var(--bg-surface)' : 'var(--text-primary)'}
                    strokeWidth={selected ? 2 : 1.6}
                  />

                  {/* 侧边标签胶囊 */}
                  <rect
                    x={labelX}
                    y={y - 13}
                    width={labelW}
                    height="26"
                    rx="8"
                    fill={
                      selected
                        ? 'color-mix(in srgb, var(--accent-amber) 14%, var(--bg-surface))'
                        : 'var(--bg-surface)'
                    }
                    stroke={selected ? 'var(--accent-amber)' : 'var(--border-color)'}
                    strokeWidth={selected ? 1.6 : 1}
                  />
                  <text
                    x={labelX + labelW / 2}
                    y={y + 4}
                    textAnchor="middle"
                    fill={selected ? 'var(--text-primary)' : accent}
                    fontSize="11"
                    fontWeight={selected ? '700' : '500'}
                  >
                    {zone.shortLabel}
                  </text>
                </g>
              );
            })}
          </svg>

          {!showTcm && !showYoga && !showScience && (
            <p className="mt-2 text-center text-xs text-[var(--text-muted)]">
              当前已隐藏全部图层，点击上方按钮即可重新叠加任一体系。
            </p>
          )}
        </div>

        {/* 右侧同屏三栏对照卡片 */}
        <div className="space-y-4">
          {/* 快速切换胶囊 */}
          <div className="flex flex-wrap gap-1.5">
            {sortedZones.map((z) => {
              const selected = z.id === activeZone.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedId(z.id)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                    selected
                      ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_14%,var(--bg-surface))] text-[var(--accent-amber)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {z.shortLabel}
                </button>
              );
            })}
          </div>

          <div
            className="card-editorial space-y-4 rounded-2xl p-5 sm:p-6"
            style={{ borderTop: '3px solid var(--accent-amber)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                  {activeZone.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  纵轴定位：{activeZone.yPercent}%（自百会至涌泉）
                </p>
              </div>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-amber)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-amber)]">
                三重视角同屏互证
              </span>
            </div>

            {/* 同屏三栏卡片 */}
            <div className="grid gap-3 md:grid-cols-3">
              {/* 中医 / 道家 */}
              <div
                className="subtle-surface flex flex-col space-y-2 rounded-xl p-3.5 transition"
                style={{
                  borderTop: '2.5px solid var(--accent-jade)',
                  opacity: showTcm ? 1 : 0.48,
                }}
              >
                <div className="text-xs font-bold text-[var(--accent-jade)]">中医 / 道家语言</div>
                <div className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <div>
                    <span className="text-[var(--text-muted)]">穴位：</span>
                    <strong className="text-[var(--text-primary)]">{activeZone.tcm.acupoint}</strong>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">经脉：</span>
                    {activeZone.tcm.meridian}
                  </div>
                  <p className="pt-1">{activeZone.tcm.role}</p>
                </div>
              </div>

              {/* 瑜伽 */}
              <div
                className="subtle-surface flex flex-col space-y-2 rounded-xl p-3.5 transition"
                style={{
                  borderTop: '2.5px solid var(--accent-lotus)',
                  opacity: showYoga ? 1 : 0.48,
                }}
              >
                <div className="text-xs font-bold text-[var(--accent-lotus)]">瑜伽语言</div>
                <div className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <div>
                    <span className="text-[var(--text-muted)]">轮位：</span>
                    <strong className="text-[var(--text-primary)]">{activeZone.yoga.chakra}</strong>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">脉象：</span>
                    {activeZone.yoga.nadiNote}
                  </div>
                  <p className="pt-1">{activeZone.yoga.role}</p>
                </div>
              </div>

              {/* 现代生命科学 */}
              <div
                className="subtle-surface flex flex-col space-y-2 rounded-xl p-3.5 transition"
                style={{
                  borderTop: '2.5px solid var(--accent-indigo)',
                  opacity: showScience ? 1 : 0.48,
                }}
              >
                <div className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent-indigo)]">
                  <Activity className="h-3.5 w-3.5" /> 现代生命科学实证
                </div>
                <div className="space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <div>
                    <span className="text-[var(--text-muted)]">解剖：</span>
                    <strong className="text-[var(--text-primary)]">{activeZone.science.anatomy}</strong>
                  </div>
                  <div>
                    <span className="text-[var(--text-muted)]">机制：</span>
                    {activeZone.science.physiology}
                  </div>
                  <p className="pt-1 text-[var(--text-muted)]">{activeZone.science.evidence}</p>
                </div>
              </div>
            </div>

            {/* 实修切入点与调息跳转 */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] p-4">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-jade)]">
                  <Sparkles className="h-3.5 w-3.5" /> 实修切入点
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeZone.practiceCue}
                </p>
              </div>
              <Link
                to={`/practice?tab=breathing&pattern=${encodeURIComponent(activeZone.linkedPatternId)}`}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent-jade)] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-92"
              >
                <Wind className="h-3.5 w-3.5" /> 前往对应呼吸调息 <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

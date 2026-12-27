import React, { useMemo, useState } from 'react';
import { CalendarDays, Compass, Sparkles } from 'lucide-react';
import { usePractice } from '../../context/PracticeContext';
import { TRADITIONS } from '../../data/traditions';
import { CLASSIC_CHAPTERS } from '../../data/classics';
import { SCENARIO_QUIZZES } from '../../data/quizzes';
import { KOAN_CASES } from '../../data/koans';
import type { PracticeSessionLog, TraditionId } from '../../types/cultivation';

const TOTAL_WEEKS = 26;
const CELL_SIZE = 13;
const CELL_GAP = 3.5;
const STEP = CELL_SIZE + CELL_GAP;
const LEFT_PAD = 28;
const TOP_PAD = 24;
const RIGHT_PAD = 12;
const BOTTOM_PAD = 10;

const SVG_WIDTH = Math.ceil(LEFT_PAD + TOTAL_WEEKS * STEP - CELL_GAP + RIGHT_PAD);
const SVG_HEIGHT = Math.ceil(TOP_PAD + 7 * STEP - CELL_GAP + BOTTOM_PAD);

const LOG_TYPE_LABEL: Record<PracticeSessionLog['type'], string> = {
  meditation: '静坐止观',
  breathing: '呼吸调息',
  reading: '经典细读',
  contemplation: '日常观照',
};

const WEEKDAY_LABELS: Array<{ row: number; label: string }> = [
  { row: 0, label: '一' },
  { row: 2, label: '三' },
  { row: 4, label: '五' },
];

interface DayCell {
  date: string;
  col: number;
  row: number;
  month: number;
  dayOfMonth: number;
  minutes: number;
  count: number;
  logs: PracticeSessionLog[];
  isFuture: boolean;
  isToday: boolean;
}

interface RadarEntry {
  id: TraditionId;
  shortName: string;
  name: string;
  accentVar: string;
  score: number;
  mastersDone: number;
  mastersTotal: number;
  classicsDone: number;
  classicsTotal: number;
  koansDone: number;
  koansTotal: number;
  scenariosDone: number;
  scenariosTotal: number;
  logsCount: number;
}

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getHeatTier(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 10) return 1;
  if (minutes < 20) return 2;
  if (minutes < 40) return 3;
  return 4;
}

function getHeatFill(tier: 0 | 1 | 2 | 3 | 4): string {
  switch (tier) {
    case 0:
      return 'var(--bg-subtle)';
    case 1:
      return 'color-mix(in srgb, var(--accent-jade) 24%, var(--bg-surface))';
    case 2:
      return 'color-mix(in srgb, var(--accent-jade) 48%, var(--bg-surface))';
    case 3:
      return 'color-mix(in srgb, var(--accent-jade) 74%, var(--bg-surface))';
    case 4:
      return 'var(--accent-jade)';
  }
}

function polygonPoints(values: Array<{ x: number; y: number }>): string {
  return values.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

export const AnnualHeatmapRadar: React.FC = () => {
  const {
    practiceLogs,
    completedMasters,
    completedClassics,
    completedKoans,
    solvedScenarios,
  } = usePractice();

  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);
  const todayStr = useMemo(() => formatLocalDate(today), [today]);

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // 聚合最近 26 周（半年）每日实修记录
  const { cells, monthLabels, activeDaysCount, halfYearMinutes, maxDayMinutes, dayMap } =
    useMemo(() => {
      const logsByDate = new Map<string, PracticeSessionLog[]>();
      for (const log of practiceLogs) {
        const list = logsByDate.get(log.date);
        if (list) {
          list.push(log);
        } else {
          logsByDate.set(log.date, [log]);
        }
      }

      // 将本周周一对齐，共展示 26 列（Mon=0 .. Sun=6），止于今天所在周
      const todayDow = (today.getDay() + 6) % 7;
      const start = new Date(today);
      start.setDate(today.getDate() - todayDow - (TOTAL_WEEKS - 1) * 7);

      const list: DayCell[] = [];
      const map = new Map<string, DayCell>();
      const months: Array<{ col: number; x: number; label: string }> = [];
      let prevMonth = -1;
      let lastLabelX = -999;
      let activeDays = 0;
      let totalMin = 0;
      let maxMin = 0;

      for (let col = 0; col < TOTAL_WEEKS; col += 1) {
        const colFirstDate = new Date(start);
        colFirstDate.setDate(start.getDate() + col * 7);
        const colMonth = colFirstDate.getMonth();
        const x = LEFT_PAD + col * STEP;

        // 当新月份出现在某列（或首列）且与上一标签间距 >= 34px 时标注，避免重叠
        if (colMonth !== prevMonth) {
          if (x - lastLabelX >= 34) {
            months.push({
              col,
              x,
              label: `${colMonth + 1}月`,
            });
            lastLabelX = x;
          }
          prevMonth = colMonth;
        }

        for (let row = 0; row < 7; row += 1) {
          const d = new Date(start);
          d.setDate(start.getDate() + col * 7 + row);
          const dateStr = formatLocalDate(d);
          const isFuture = d.getTime() > today.getTime();
          const dayLogs = isFuture ? [] : (logsByDate.get(dateStr) ?? []);
          const minutes = dayLogs.reduce((sum, l) => sum + (Number(l.durationMinutes) || 0), 0);

          if (!isFuture && dayLogs.length > 0) {
            activeDays += 1;
            totalMin += minutes;
            if (minutes > maxMin) maxMin = minutes;
          }

          const cell: DayCell = {
            date: dateStr,
            col,
            row,
            month: d.getMonth() + 1,
            dayOfMonth: d.getDate(),
            minutes,
            count: dayLogs.length,
            logs: dayLogs,
            isFuture,
            isToday: dateStr === todayStr,
          };
          list.push(cell);
          map.set(dateStr, cell);
        }
      }

      return {
        cells: list,
        monthLabels: months,
        activeDaysCount: activeDays,
        halfYearMinutes: totalMin,
        maxDayMinutes: maxMin,
        dayMap: map,
      };
    }, [practiceLogs, today, todayStr]);

  const selectedCell = dayMap.get(selectedDate) ?? dayMap.get(todayStr);

  // 计算四脉均衡雷达数据（宗师 35 / 经典 25 / 公案 15 / 情景题 15 / 打卡占比 10）
  const { radarEntries, allZero, balanceTip } = useMemo(() => {
    const taggedLogs = practiceLogs.filter(
      (l) =>
        l.traditionId === 'buddhism' ||
        l.traditionId === 'daoism' ||
        l.traditionId === 'confucianism' ||
        l.traditionId === 'yoga',
    );
    const totalTaggedLogs = taggedLogs.length;

    const entries: RadarEntry[] = TRADITIONS.map((t) => {
      const mastersTotal = t.masterIds.length;
      const mastersDone = t.masterIds.filter((id) => completedMasters.includes(id)).length;

      const tClassics = CLASSIC_CHAPTERS.filter((c) => c.traditionId === t.id);
      const classicsTotal = tClassics.length;
      const classicsDone = tClassics.filter((c) => completedClassics.includes(c.id)).length;

      const tKoans = KOAN_CASES.filter((k) => k.traditionId === t.id);
      const koansTotal = tKoans.length;
      const koansDone = tKoans.filter((k) => completedKoans.includes(k.id)).length;

      const tScenarios = SCENARIO_QUIZZES.filter((s) => s.traditionId === t.id);
      const scenariosTotal = tScenarios.length;
      const scenariosDone = tScenarios.filter((s) => solvedScenarios.includes(s.id)).length;

      const logsCount = taggedLogs.filter((l) => l.traditionId === t.id).length;

      const weightedParts: Array<{ weight: number; ratio: number }> = [];
      if (mastersTotal > 0) weightedParts.push({ weight: 35, ratio: mastersDone / mastersTotal });
      if (classicsTotal > 0) weightedParts.push({ weight: 25, ratio: classicsDone / classicsTotal });
      if (koansTotal > 0) weightedParts.push({ weight: 15, ratio: koansDone / koansTotal });
      if (scenariosTotal > 0) weightedParts.push({ weight: 15, ratio: scenariosDone / scenariosTotal });
      if (totalTaggedLogs > 0) {
        weightedParts.push({
          weight: 10,
          ratio: Math.min(1, logsCount / Math.max(1, totalTaggedLogs / 2)),
        });
      }

      const totalWeight = weightedParts.reduce((s, p) => s + p.weight, 0);
      const score =
        totalWeight > 0
          ? Math.round(
              (weightedParts.reduce((s, p) => s + p.weight * p.ratio, 0) / totalWeight) * 100,
            )
          : 0;

      return {
        id: t.id,
        shortName: t.shortName,
        name: t.name,
        accentVar: t.accentVar,
        score,
        mastersDone,
        mastersTotal,
        classicsDone,
        classicsTotal,
        koansDone,
        koansTotal,
        scenariosDone,
        scenariosTotal,
        logsCount,
      };
    });

    const isEmpty = entries.every((e) => e.score === 0);
    const sorted = [...entries].sort((a, b) => b.score - a.score);
    const top = sorted[0];
    const low = sorted[sorted.length - 1];
    const spread = top.score - low.score;

    let tip: string;
    if (isEmpty) {
      tip = '尚未点亮四脉雷达。先精读一位宗师、参究一则公案，或完成一次调息打卡，此处便会映出你的修学气象。';
    } else if (top.score >= 70 && spread <= 18) {
      tip = '四脉并进、气象圆融，佛道儒瑜伽互相印证，可保持当下从容稳健的日课节奏。';
    } else if (spread >= 28) {
      tip = `当前「${top.shortName}」修习尤为扎实（${top.score}%），闲暇时不妨略向「${low.shortName}」（${low.score}%）借力，以刚柔相济、彼此纠偏。`;
    } else {
      tip = `各脉分布温和均衡，可继续以「${top.shortName}」为常课主干，偶以「${low.shortName}」拓展视野与体感。`;
    }

    return {
      radarEntries: entries,
      allZero: isEmpty,
      balanceTip: tip,
    };
  }, [
    practiceLogs,
    completedMasters,
    completedClassics,
    completedKoans,
    solvedScenarios,
  ]);

  // 雷达几何（按上:佛 / 右:道 / 下:儒 / 左:瑜伽）
  const cx = 160;
  const cy = 132;
  const maxR = 72;
  const axisAngles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  const getAxisOrder = () => {
    const order: TraditionId[] = ['buddhism', 'daoism', 'confucianism', 'yoga'];
    return order.map((id) => radarEntries.find((e) => e.id === id) ?? radarEntries[0]);
  };
  const orderedRadar = getAxisOrder();

  const dataPoints = orderedRadar.map((entry, idx) => {
    const ratio = allZero ? 0.16 : Math.max(0.08, entry.score / 100);
    const angle = axisAngles[idx];
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
      entry,
    };
  });

  const labelCoords = [
    { x: cx, y: 26, anchor: 'middle' as const, entry: orderedRadar[0] }, // 上 佛
    { x: cx + maxR + 18, y: cy - 6, anchor: 'start' as const, entry: orderedRadar[1] }, // 右 道
    { x: cx, y: cy + maxR + 24, anchor: 'middle' as const, entry: orderedRadar[2] }, // 下 儒
    { x: cx - maxR - 18, y: cy - 6, anchor: 'end' as const, entry: orderedRadar[3] }, // 左 瑜伽
  ];

  return (
    <section className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.9fr]">
      {/* 左：宣纸玉绿修学半年热力日历 */}
      <div
        className="card-editorial space-y-4 rounded-3xl p-6"
        style={{ borderTop: '3px solid var(--accent-jade)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <CalendarDays className="h-4.5 w-4.5 text-[var(--accent-jade)]" />
              修学半年热力日历
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              近 26 周实修时长映射五档玉绿；点击任意方格查看当日明细。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_12%,transparent)] px-2.5 py-0.5 font-semibold text-[var(--accent-jade)]">
              有痕 {activeDaysCount} 天
            </span>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-medium tabular-nums text-[var(--text-secondary)]">
              共 {halfYearMinutes} 分钟
            </span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="h-auto w-full min-w-[420px]"
            role="img"
            aria-label="近 26 周修学热力日历"
          >
            {/* 月份标签（已防重叠） */}
            {monthLabels.map((m) => (
              <text
                key={`${m.col}-${m.label}`}
                x={m.x}
                y={14}
                fill="var(--text-muted)"
                fontSize="10"
                fontWeight="500"
                textAnchor="start"
              >
                {m.label}
              </text>
            ))}

            {/* 星期纵标：一 / 三 / 五 */}
            {WEEKDAY_LABELS.map((w) => (
              <text
                key={w.row}
                x={11}
                y={TOP_PAD + w.row * STEP + CELL_SIZE / 2}
                fill="var(--text-muted)"
                fontSize="10"
                fontWeight="500"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {w.label}
              </text>
            ))}

            {/* 热力日期格 */}
            {cells.map((cell) => {
              if (cell.isFuture) return null;
              const x = LEFT_PAD + cell.col * STEP;
              const y = TOP_PAD + cell.row * STEP;
              const tier = getHeatTier(cell.minutes);
              const isSelected = selectedCell?.date === cell.date;

              return (
                <g
                  key={cell.date}
                  onClick={() => setSelectedDate(cell.date)}
                  style={{ cursor: 'pointer' }}
                >
                  <title>{`${cell.date} · ${cell.minutes} 分钟 · ${cell.count} 次打卡`}</title>
                  <rect
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    rx={3}
                    fill={getHeatFill(tier)}
                    stroke={
                      isSelected
                        ? 'var(--accent-cinnabar)'
                        : cell.isToday
                          ? 'var(--text-primary)'
                          : 'var(--border-color)'
                    }
                    strokeWidth={isSelected ? 1.8 : cell.isToday ? 1.2 : 0.7}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* 图例与峰值提示 */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
          <span>
            {maxDayMinutes > 0
              ? `半年单日峰值：${maxDayMinutes} 分钟`
              : '提示：完成调息、静坐或阅读打卡后即刻染色'}
          </span>
          <div className="flex items-center gap-1.5">
            <span>少</span>
            {([0, 1, 2, 3, 4] as const).map((tier) => (
              <span
                key={tier}
                title={
                  tier === 0
                    ? '0 分钟'
                    : tier === 1
                      ? '1–9 分钟'
                      : tier === 2
                        ? '10–19 分钟'
                        : tier === 3
                          ? '20–39 分钟'
                          : '40 分钟及以上'
                }
                className="inline-block h-3 w-3 rounded-[3px] border border-[var(--border-color)]"
                style={{ backgroundColor: getHeatFill(tier) }}
              />
            ))}
            <span>多（40m+）</span>
          </div>
        </div>

        {/* 选中日期实修明细 */}
        {selectedCell && (
          <div className="subtle-surface space-y-2 rounded-2xl p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif-editorial text-sm font-bold tabular-nums text-[var(--text-primary)]">
                  {selectedCell.date}
                </span>
                {selectedCell.isToday && (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_12%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-cinnabar)]">
                    今日
                  </span>
                )}
              </div>
              <span className="font-semibold tabular-nums text-[var(--accent-jade)]">
                {selectedCell.minutes} 分钟 · {selectedCell.count} 次打卡
              </span>
            </div>

            {selectedCell.logs.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {selectedCell.logs.map((log) => (
                  <span
                    key={log.id}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]"
                  >
                    <strong className="font-medium text-[var(--text-primary)]">
                      {LOG_TYPE_LABEL[log.type]}
                    </strong>
                    <span className="tabular-nums text-[var(--accent-jade)]">
                      {log.durationMinutes}分
                    </span>
                    {log.note && (
                      <span className="max-w-[140px] truncate text-[var(--text-muted)]">
                        · {log.note}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[var(--text-muted)]">
                当日暂无打卡记录。一盏茶工夫的深呼吸，也足以点亮一颗玉绿印记。
              </p>
            )}
          </div>
        )}
      </div>

      {/* 右：佛·道·儒·瑜伽四脉均衡雷达图 */}
      <div
        className="card-editorial space-y-4 rounded-3xl p-6"
        style={{ borderTop: '3px solid var(--accent-cinnabar)' }}
      >
        <div className="space-y-1">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <Compass className="h-4.5 w-4.5 text-[var(--accent-cinnabar)]" />
            四脉均衡雷达
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            综合宗师、经典、公案、情景题与打卡占比（归一化 0–100%）。
          </p>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox="0 0 320 268"
            className="h-auto w-full max-w-[320px]"
            role="img"
            aria-label="佛道儒瑜伽四脉均衡雷达图"
          >
            {/* 同心菱形网格 */}
            {[0.25, 0.5, 0.75, 1].map((level) => {
              const pts = axisAngles.map((a) => ({
                x: cx + Math.cos(a) * maxR * level,
                y: cy + Math.sin(a) * maxR * level,
              }));
              return (
                <polygon
                  key={level}
                  points={polygonPoints(pts)}
                  fill={level === 1 ? 'var(--bg-subtle)' : 'none'}
                  fillOpacity={level === 1 ? 0.5 : 0}
                  stroke="var(--border-strong)"
                  strokeWidth={level === 1 ? 1.1 : 0.7}
                  strokeDasharray={level === 1 ? undefined : '3 3'}
                  opacity={level === 1 ? 0.9 : 0.55}
                />
              );
            })}

            {/* 十字坐标轴 */}
            {axisAngles.map((a, idx) => (
              <line
                key={idx}
                x1={cx}
                y1={cy}
                x2={cx + Math.cos(a) * maxR}
                y2={cy + Math.sin(a) * maxR}
                stroke="var(--border-strong)"
                strokeWidth="0.8"
                opacity="0.65"
              />
            ))}

            {/* 数据多边形（空态呈轻柔虚线默认底环） */}
            <polygon
              points={polygonPoints(dataPoints)}
              fill={
                allZero
                  ? 'color-mix(in srgb, var(--accent-jade) 10%, transparent)'
                  : 'color-mix(in srgb, var(--accent-jade) 26%, transparent)'
              }
              stroke={allZero ? 'var(--accent-jade)' : 'var(--accent-cinnabar)'}
              strokeWidth={allZero ? 1.3 : 1.9}
              strokeDasharray={allZero ? '4 3' : undefined}
              strokeLinejoin="round"
            />

            {/* 顶点色圆 */}
            {dataPoints.map((pt) => (
              <circle
                key={pt.entry.id}
                cx={pt.x}
                cy={pt.y}
                r={allZero ? 3.5 : 4.5}
                fill={`var(${pt.entry.accentVar})`}
                stroke="var(--bg-surface)"
                strokeWidth="1.5"
              />
            ))}

            {/* 四轴文字与百分比标签（坐标充足、零重叠） */}
            {labelCoords.map((lbl) => (
              <g key={lbl.entry.id}>
                <text
                  x={lbl.x}
                  y={lbl.y}
                  fill="var(--text-primary)"
                  fontSize="12.5"
                  fontWeight="700"
                  textAnchor={lbl.anchor}
                  dominantBaseline="central"
                  fontFamily="'Noto Serif SC', 'Songti SC', serif"
                >
                  {lbl.entry.shortName}
                </text>
                <text
                  x={lbl.x}
                  y={lbl.y + 16}
                  fill={`var(${lbl.entry.accentVar})`}
                  fontSize="11.5"
                  fontWeight="700"
                  textAnchor={lbl.anchor}
                  dominantBaseline="central"
                >
                  {lbl.entry.score}%
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* 温和的均衡度提示 */}
        <div
          className="flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]"
          style={{
            borderColor: 'color-mix(in srgb, var(--accent-jade) 30%, var(--border-color))',
            backgroundColor: 'color-mix(in srgb, var(--accent-jade) 6%, var(--bg-surface))',
          }}
        >
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-jade)]" />
          <span>{balanceTip}</span>
        </div>

        {/* 四脉细项汇总 */}
        <div className="grid grid-cols-2 gap-2">
          {radarEntries.map((e) => (
            <div
              key={e.id}
              className="subtle-surface flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[11px]"
              style={{ borderLeft: `3px solid var(${e.accentVar})` }}
            >
              <span className="font-semibold text-[var(--text-primary)]">{e.shortName}</span>
              <span className="tabular-nums text-[var(--text-muted)]">
                师{e.mastersDone} · 经{e.classicsDone} · 案{e.koansDone}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

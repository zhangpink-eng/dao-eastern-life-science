import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  notifyDaoShuLocalMutated,
  SYNC_HYDRATED_EVENT,
} from '../../services/cloudSync';
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { usePractice } from '../../context/PracticeContext';
import { playBreathCue, playSingingBowl, playWoodenFish } from '../../services/soundEngine';

const STORAGE_KEY = 'daoshu_bio_experiments_v1';
const TARGET_TAPS = 10; // 10 次轻点 = 9 个心跳间隔
const TRANSITION_BREATH_SEC = 60;

type LabTab = 'bpm' | 'bolt' | 'focus';
type BpmSlot = 'baseline' | 'post';

interface BpmSessionRecord {
  id: string;
  timestamp: number;
  dateLabel: string;
  baselineBpm: number | null;
  baselineVariabilityPct: number | null;
  postBpm: number | null;
  postVariabilityPct: number | null;
  deltaBpm: number | null;
}

interface BoltRecord {
  id: string;
  timestamp: number;
  dateLabel: string;
  seconds: number;
}

interface FocusRecord {
  id: string;
  timestamp: number;
  dateLabel: string;
  durationSec: number;
  wanderingTimestamps: number[];
  wanderCount: number;
  avgFocusSec: number;
  longestFocusSec: number;
}

interface BioExperimentStore {
  bpmSessions: BpmSessionRecord[];
  boltRecords: BoltRecord[];
  focusRecords: FocusRecord[];
}

const DEFAULT_STORE: BioExperimentStore = {
  bpmSessions: [],
  boltRecords: [],
  focusRecords: [],
};

function formatShortTime(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

function formatMMSS(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function loadStore(): BioExperimentStore {
  if (typeof window === 'undefined') return DEFAULT_STORE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STORE;
    const parsed = JSON.parse(raw) as Partial<BioExperimentStore>;
    return {
      bpmSessions: Array.isArray(parsed.bpmSessions) ? parsed.bpmSessions : [],
      boltRecords: Array.isArray(parsed.boltRecords) ? parsed.boltRecords : [],
      focusRecords: Array.isArray(parsed.focusRecords) ? parsed.focusRecords : [],
    };
  } catch {
    return DEFAULT_STORE;
  }
}

function computeTapMetrics(timestamps: number[]): {
  bpm: number;
  variabilityPct: number;
  avgIntervalMs: number;
  validIntervals: number;
} | null {
  if (timestamps.length < 3) return null;
  const rawIntervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    const diff = timestamps[i] - timestamps[i - 1];
    // 过滤明显误触 (<300ms => >200bpm) 与中断 (>2000ms => <30bpm)
    if (diff >= 300 && diff <= 2000) {
      rawIntervals.push(diff);
    }
  }
  if (rawIntervals.length < 2) return null;

  const sorted = [...rawIntervals].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  // 轻度去除极端离群间隔
  const filtered = rawIntervals.filter((v) => Math.abs(v - median) / median <= 0.35);
  const used = filtered.length >= 2 ? filtered : rawIntervals;

  const mean = used.reduce((sum, v) => sum + v, 0) / used.length;
  const variance = used.reduce((sum, v) => sum + (v - mean) ** 2, 0) / used.length;
  const stdDev = Math.sqrt(variance);
  const bpm = Math.round(60000 / mean);
  const variabilityPct = Math.round((stdDev / mean) * 1000) / 10;

  return {
    bpm,
    variabilityPct,
    avgIntervalMs: Math.round(mean),
    validIntervals: used.length,
  };
}

function getBoltTier(seconds: number): {
  label: string;
  range: string;
  color: string;
  summary: string;
  tip: string;
} {
  if (seconds < 15) {
    return {
      label: '敏锐浅快区间',
      range: '< 15 秒',
      color: 'var(--accent-cinnabar)',
      summary: '二氧化碳化学感受器较敏感，日常可能存在不自觉胸式浅呼吸或轻度交感张力偏高。',
      tip: '日常练习鼻吸鼻呼与柔和腹式慢呼（吸 4 秒、呼 6 秒），避免刻意深吸憋气。',
    };
  }
  if (seconds < 25) {
    return {
      label: '常见基线区间',
      range: '15 – 25 秒',
      color: 'var(--accent-amber)',
      summary: '处于现代久坐人群常见区间，安静时呼吸基本平稳，但面对压力时节律容易加快。',
      tip: '每日 5 分钟慢呼调息配合轻度有氧经行，观察 2–4 周后自然闭气秒数变化。',
    };
  }
  if (seconds < 40) {
    return {
      label: '稳健良好区间',
      range: '25 – 40 秒',
      color: 'var(--accent-jade)',
      summary: '化学感受器耐受度良好，呼吸中枢从容稳定，具备较扎实的副交感调节弹性。',
      tip: '可结合站桩、八段锦或安般念观息，巩固深长细匀的自然呼吸惯性。',
    };
  }
  return {
    label: '高效从容区间',
    range: '> 40 秒',
    color: 'var(--accent-indigo)',
    summary: '二氧化碳耐受与通气效率表现优异，静息状态下常见呼吸频率偏低且心肺衔接柔和。',
    tip: '继续保持松静自然，切忌把屏息秒数当成竞技指标；以舒适、无憋闷感为最高准则。',
  };
}

function getVariabilityNote(pct: number): string {
  if (pct <= 6) return '节奏非常均匀';
  if (pct <= 12) return '自然平稳起伏';
  if (pct <= 20) return '轻度呼吸波动（提示 RSA 起伏或轻微手抖）';
  return '间隔波动较大，可放缓情绪重新轻点测算';
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

/* ============================================================================
 * SVG 图表组件
 * ========================================================================== */

const BpmTrendChart: React.FC<{ sessions: BpmSessionRecord[] }> = ({ sessions }) => {
  const recent = useMemo(() => [...sessions].slice(0, 10).reverse(), [sessions]);
  if (recent.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/40 px-4 py-8 text-center text-xs text-[var(--text-muted)]">
        尚未保存心率对照记录。完成一次「练习前基线」与「练习后复测」并保存后，这里将绘制变化趋势图。
      </div>
    );
  }

  const width = 560;
  const height = 210;
  const padL = 44;
  const padR = 24;
  const padT = 26;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = recent.flatMap((s) =>
    [s.baselineBpm, s.postBpm].filter((v): v is number => typeof v === 'number'),
  );
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const minY = Math.max(40, Math.floor((rawMin - 6) / 5) * 5);
  const maxY = Math.min(130, Math.ceil((rawMax + 6) / 5) * 5);
  const rangeY = Math.max(10, maxY - minY);

  const getX = (idx: number) =>
    recent.length === 1 ? padL + plotW / 2 : padL + (idx / (recent.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - ((val - minY) / rangeY) * plotH;

  const baselinePoints = recent
    .map((s, i) => (s.baselineBpm !== null ? `${getX(i)},${getY(s.baselineBpm)}` : null))
    .filter((p): p is string => Boolean(p))
    .join(' ');
  const postPoints = recent
    .map((s, i) => (s.postBpm !== null ? `${getX(i)},${getY(s.postBpm)}` : null))
    .filter((p): p is string => Boolean(p))
    .join(' ');

  const ticks = [minY, Math.round((minY + maxY) / 2), maxY];

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 p-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block h-auto w-full min-w-[320px] max-w-[580px]"
        role="img"
        aria-label="调息前后静息心率对照折线图"
      >
        {/* 图例 */}
        <g transform={`translate(${padL}, 12)`}>
          <circle cx="5" cy="0" r="4" fill="var(--accent-amber)" />
          <text x="14" y="4" fontSize="10.5" fill="var(--text-secondary)">
            练习前基线
          </text>
          <circle cx="94" cy="0" r="4" fill="var(--accent-jade)" />
          <text x="103" y="4" fontSize="10.5" fill="var(--text-secondary)">
            练习后复测
          </text>
        </g>

        {/* 横向网格与 Y 轴 */}
        {ticks.map((t) => {
          const y = getY(t);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--border-color)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="var(--text-muted)"
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* 前后差值连线 */}
        {recent.map((s, i) => {
          if (s.baselineBpm === null || s.postBpm === null) return null;
          const x = getX(i);
          return (
            <line
              key={`diff-${s.id}`}
              x1={x}
              y1={getY(s.baselineBpm)}
              x2={x}
              y2={getY(s.postBpm)}
              stroke="var(--border-strong)"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
          );
        })}

        {/* 折线 */}
        {recent.length > 1 && baselinePoints && (
          <polyline
            fill="none"
            stroke="var(--accent-amber)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={baselinePoints}
          />
        )}
        {recent.length > 1 && postPoints && (
          <polyline
            fill="none"
            stroke="var(--accent-jade)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={postPoints}
          />
        )}

        {/* 数据点与 X 轴标签 */}
        {recent.map((s, i) => {
          const x = getX(i);
          const shortDate = s.dateLabel.split(' ')[0] ?? s.dateLabel;
          return (
            <g key={s.id}>
              {s.baselineBpm !== null && (
                <>
                  <circle
                    cx={x}
                    cy={getY(s.baselineBpm)}
                    r="4.2"
                    fill="var(--bg-surface)"
                    stroke="var(--accent-amber)"
                    strokeWidth="2.2"
                  />
                  <text
                    x={x}
                    y={getY(s.baselineBpm) - 9}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="var(--accent-amber)"
                  >
                    {s.baselineBpm}
                  </text>
                </>
              )}
              {s.postBpm !== null && (
                <>
                  <circle
                    cx={x}
                    cy={getY(s.postBpm)}
                    r="4.2"
                    fill="var(--bg-surface)"
                    stroke="var(--accent-jade)"
                    strokeWidth="2.2"
                  />
                  <text
                    x={x}
                    y={getY(s.postBpm) + 15}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="var(--accent-jade)"
                  >
                    {s.postBpm}
                  </text>
                </>
              )}
              <text
                x={x}
                y={height - 12}
                textAnchor="middle"
                fontSize="9.5"
                fill="var(--text-muted)"
              >
                {shortDate}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const BoltTrendChart: React.FC<{ records: BoltRecord[] }> = ({ records }) => {
  const recent = useMemo(() => [...records].slice(0, 12).reverse(), [records]);
  if (recent.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/40 px-4 py-8 text-center text-xs text-[var(--text-muted)]">
        暂无 BOLT 记录。按照安全提示完成第一次测量后，这里会跟踪你的 CO₂ 耐受变化曲线。
      </div>
    );
  }

  const width = 560;
  const height = 215;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxSec = Math.max(45, Math.ceil(Math.max(...recent.map((r) => r.seconds)) / 10) * 10);
  const slotW = plotW / Math.max(1, recent.length);
  const barW = Math.min(28, Math.max(10, slotW * 0.52));
  const getX = (i: number) => padL + i * slotW + slotW / 2;
  const getY = (val: number) => padT + plotH - (Math.min(maxSec, val) / maxSec) * plotH;

  const linePoints = recent.map((r, i) => `${getX(i)},${getY(r.seconds)}`).join(' ');
  const refLines = [15, 25, 40].filter((v) => v <= maxSec);

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 p-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block h-auto w-full min-w-[320px] max-w-[580px]"
        role="img"
        aria-label="BOLT 屏息耐受度进步趋势图"
      >
        {refLines.map((sec) => {
          const y = getY(sec);
          return (
            <g key={sec}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--border-color)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={padL - 8}
                y={y + 3.5}
                textAnchor="end"
                fontSize="9.5"
                fill="var(--text-muted)"
              >
                {sec}s
              </text>
            </g>
          );
        })}

        {/* 基线 */}
        <line
          x1={padL}
          y1={padT + plotH}
          x2={width - padR}
          y2={padT + plotH}
          stroke="var(--border-strong)"
          strokeWidth="1.2"
        />

        {/* 柱条 */}
        {recent.map((r, i) => {
          const x = getX(i);
          const y = getY(r.seconds);
          const barH = Math.max(2, padT + plotH - y);
          const tier = getBoltTier(r.seconds);
          return (
            <g key={r.id}>
              <rect
                x={x - barW / 2}
                y={y}
                width={barW}
                height={barH}
                rx="5"
                fill={tier.color}
                fillOpacity="0.28"
                stroke={tier.color}
                strokeWidth="1.2"
              />
              <text
                x={x}
                y={Math.max(13, y - 6)}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="600"
                fill="var(--text-secondary)"
              >
                {r.seconds.toFixed(1)}
              </text>
              <text
                x={x}
                y={height - 12}
                textAnchor="middle"
                fontSize="9"
                fill="var(--text-muted)"
              >
                {r.dateLabel.split(' ')[0] ?? r.dateLabel}
              </text>
            </g>
          );
        })}

        {/* 趋势折线 */}
        {recent.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--accent-indigo)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.75"
            points={linePoints}
          />
        )}
      </svg>
    </div>
  );
};

const FocusTimelineChart: React.FC<{
  durationSec: number;
  wanderingTimestamps: number[];
}> = ({ durationSec, wanderingTimestamps }) => {
  const safeDuration = Math.max(1, durationSec);
  const marks = [...wanderingTimestamps]
    .filter((t) => t > 0 && t <= safeDuration)
    .sort((a, b) => a - b);

  // 构建专注区间
  const segments: Array<{ start: number; end: number }> = [];
  let cursor = 0;
  for (const t of marks) {
    if (t > cursor) segments.push({ start: cursor, end: t });
    cursor = t;
  }
  if (safeDuration > cursor) {
    segments.push({ start: cursor, end: safeDuration });
  }

  const width = 560;
  const height = 132;
  const padL = 26;
  const padR = 26;
  const barY = 52;
  const barH = 28;
  const plotW = width - padL - padR;
  const toX = (sec: number) => padL + (sec / safeDuration) * plotW;

  const tickCount = 4;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Math.round((safeDuration * i) / tickCount),
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 p-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="mx-auto block h-auto w-full min-w-[320px] max-w-[580px]"
        role="img"
        aria-label="止观专注时段与走神觉察分布时间轴"
      >
        <g transform={`translate(${padL}, 18)`}>
          <rect x="0" y="-8" width="12" height="10" rx="3" fill="var(--accent-jade)" opacity="0.72" />
          <text x="17" y="1" fontSize="10.5" fill="var(--text-secondary)">
            连续安住时段
          </text>
          <circle cx="116" cy="-3" r="4" fill="var(--accent-amber)" />
          <text x="125" y="1" fontSize="10.5" fill="var(--text-secondary)">
            走神被觉察的瞬间
          </text>
        </g>

        {/* 底轨 */}
        <rect
          x={padL}
          y={barY}
          width={plotW}
          height={barH}
          rx="8"
          fill="var(--bg-surface)"
          stroke="var(--border-color)"
        />

        {/* 专注区间块 */}
        {segments.map((seg, idx) => {
          const x = toX(seg.start);
          const w = Math.max(2, toX(seg.end) - x);
          const shade = idx % 2 === 0 ? 0.65 : 0.48;
          return (
            <rect
              key={`${seg.start}-${seg.end}-${idx}`}
              x={x + 1}
              y={barY + 3}
              width={Math.max(1, w - 2)}
              height={barH - 6}
              rx="5"
              fill="var(--accent-jade)"
              opacity={shade}
            />
          );
        })}

        {/* 走神觉察节点 */}
        {marks.map((t, idx) => {
          const x = toX(t);
          return (
            <g key={`mark-${t}-${idx}`}>
              <line
                x1={x}
                y1={barY - 8}
                x2={x}
                y2={barY + barH + 5}
                stroke="var(--accent-amber)"
                strokeWidth="2"
              />
              <circle
                cx={x}
                cy={barY - 9}
                r="4"
                fill="var(--accent-amber)"
                stroke="var(--bg-surface)"
                strokeWidth="1.5"
              />
            </g>
          );
        })}

        {/* 时间刻度 */}
        {ticks.map((sec, idx) => {
          const x = toX(sec);
          return (
            <g key={`tick-${idx}-${sec}`}>
              <line
                x1={x}
                y1={barY + barH + 2}
                x2={x}
                y2={barY + barH + 8}
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <text
                x={x}
                y={barY + barH + 24}
                textAnchor={idx === 0 ? 'start' : idx === ticks.length - 1 ? 'end' : 'middle'}
                fontSize="10"
                fill="var(--text-muted)"
              >
                {formatMMSS(sec)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ============================================================================
 * 主组件
 * ========================================================================== */

export const BioSelfExperimentLab: React.FC = () => {
  const { addPracticeLog } = usePractice();
  const [tab, setTab] = useState<LabTab>('bpm');
  const [store, setStore] = useState<BioExperimentStore>(() => loadStore());
  const hasMountedStoreRef = useRef(false);
  const skipNextNotifyRef = useRef(false);

  // 监听云同步完成事件，刷新本地实验数据
  useEffect(() => {
    const onHydrated = () => {
      skipNextNotifyRef.current = true;
      setStore(loadStore());
    };
    window.addEventListener(SYNC_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(SYNC_HYDRATED_EVENT, onHydrated);
  }, []);

  // 持久化 localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore quota/private mode errors
    }
    if (!hasMountedStoreRef.current) {
      hasMountedStoreRef.current = true;
      return;
    }
    if (skipNextNotifyRef.current) {
      skipNextNotifyRef.current = false;
      return;
    }
    notifyDaoShuLocalMutated();
  }, [store]);

  /* ---------------- 实验 1：调息前后静息心率 Tap-to-Measure ---------------- */
  const [bpmSlot, setBpmSlot] = useState<BpmSlot>('baseline');
  const [taps, setTaps] = useState<number[]>([]);
  const [baselineRes, setBaselineRes] = useState<{
    bpm: number;
    variabilityPct: number;
    validIntervals: number;
  } | null>(null);
  const [postRes, setPostRes] = useState<{
    bpm: number;
    variabilityPct: number;
    validIntervals: number;
  } | null>(null);
  const [tapPulse, setTapPulse] = useState(false);
  const [tapHint, setTapHint] = useState('');
  const [bpmSaved, setBpmSaved] = useState(false);
  const [bpmLogged, setBpmLogged] = useState(false);

  // 60 秒慢呼过渡倒计时
  const [breathRunning, setBreathRunning] = useState(false);
  const [breathSecLeft, setBreathSecLeft] = useState(TRANSITION_BREATH_SEC);
  const [breathSound, setBreathSound] = useState(true);
  const breathTimerRef = useRef<number | null>(null);
  const tapPulseTimerRef = useRef<number | null>(null);

  const liveTapMetrics = useMemo(() => computeTapMetrics(taps), [taps]);

  const handleResetTaps = useCallback(() => {
    setTaps([]);
    setTapHint('');
  }, []);

  const handleBpmTap = useCallback(() => {
    const now = performance.now();
    setTapPulse(true);
    if (tapPulseTimerRef.current !== null) window.clearTimeout(tapPulseTimerRef.current);
    tapPulseTimerRef.current = window.setTimeout(() => setTapPulse(false), 160);

    setTaps((prev) => {
      if (prev.length >= TARGET_TAPS) return prev;
      if (prev.length > 0) {
        const gap = now - prev[prev.length - 1];
        if (gap < 280) {
          setTapHint('轻点过快，请随脉搏平稳轻触。');
          return prev;
        }
        if (gap > 2600) {
          setTapHint('停顿超过 2.6 秒，已为你重新开始计数。');
          return [now];
        }
      }
      setTapHint('');
      const next = [...prev, now];
      if (next.length >= TARGET_TAPS) {
        const metrics = computeTapMetrics(next);
        if (metrics) {
          if (bpmSlot === 'baseline') {
            setBaselineRes({
              bpm: metrics.bpm,
              variabilityPct: metrics.variabilityPct,
              validIntervals: metrics.validIntervals,
            });
          } else {
            setPostRes({
              bpm: metrics.bpm,
              variabilityPct: metrics.variabilityPct,
              validIntervals: metrics.validIntervals,
            });
          }
          setBpmSaved(false);
          setBpmLogged(false);
          setTapHint(`已完成 ${TARGET_TAPS} 次采样，结果已写入「${bpmSlot === 'baseline' ? '练习前基线' : '练习后复测'}」。`);
        } else {
          setTapHint('有效间隔不足，请重新轻点测算。');
        }
      }
      return next;
    });
  }, [bpmSlot]);

  const applyPartialTapResult = () => {
    const metrics = computeTapMetrics(taps);
    if (!metrics) return;
    const payload = {
      bpm: metrics.bpm,
      variabilityPct: metrics.variabilityPct,
      validIntervals: metrics.validIntervals,
    };
    if (bpmSlot === 'baseline') setBaselineRes(payload);
    else setPostRes(payload);
    setBpmSaved(false);
    setBpmLogged(false);
    setTaps([]);
    setTapHint(`已采信 ${metrics.validIntervals} 个有效间隔并记录。`);
  };

  // 60s 慢呼倒计时
  const stopTransitionBreath = useCallback((reset = false) => {
    if (breathTimerRef.current !== null) {
      window.clearInterval(breathTimerRef.current);
      breathTimerRef.current = null;
    }
    setBreathRunning(false);
    if (reset) setBreathSecLeft(TRANSITION_BREATH_SEC);
  }, []);

  useEffect(() => {
    if (!breathRunning) return;
    const elapsedStart = TRANSITION_BREATH_SEC - breathSecLeft;
    if (breathSound && elapsedStart % 10 === 0) {
      playBreathCue('inhale', 0.16);
    }

    breathTimerRef.current = window.setInterval(() => {
      setBreathSecLeft((prev) => {
        if (prev <= 1) {
          stopTransitionBreath(false);
          if (breathSound) playSingingBowl({ pitch: 261.63, duration: 3.6, volume: 0.22 });
          setBpmSlot('post');
          setTaps([]);
          setTapHint('60 秒慢呼已完成，请静坐片刻后轻点测算「练习后复测」心率。');
          return 0;
        }
        const nextLeft = prev - 1;
        const elapsed = TRANSITION_BREATH_SEC - nextLeft;
        const phasePos = elapsed % 10;
        if (breathSound) {
          if (phasePos === 0) playBreathCue('inhale', 0.16);
          else if (phasePos === 4) playBreathCue('exhale', 0.16);
        }
        return nextLeft;
      });
    }, 1000);

    return () => {
      if (breathTimerRef.current !== null) {
        window.clearInterval(breathTimerRef.current);
        breathTimerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [breathRunning, breathSound]);

  const breathPhasePos = (TRANSITION_BREATH_SEC - breathSecLeft) % 10;
  const breathPhaseLabel =
    breathSecLeft === 0
      ? '慢呼完成'
      : breathPhasePos < 4
        ? `鼻吸 ${4 - breathPhasePos}s`
        : `缓呼 ${10 - breathPhasePos}s`;

  const deltaBpm =
    baselineRes && postRes ? postRes.bpm - baselineRes.bpm : null;

  const handleSaveBpmSession = () => {
    if (!baselineRes && !postRes) return;
    const now = Date.now();
    const record: BpmSessionRecord = {
      id: `bpm_${now}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now,
      dateLabel: formatShortTime(now),
      baselineBpm: baselineRes?.bpm ?? null,
      baselineVariabilityPct: baselineRes?.variabilityPct ?? null,
      postBpm: postRes?.bpm ?? null,
      postVariabilityPct: postRes?.variabilityPct ?? null,
      deltaBpm: baselineRes && postRes ? postRes.bpm - baselineRes.bpm : null,
    };
    setStore((prev) => ({
      ...prev,
      bpmSessions: [record, ...prev.bpmSessions].slice(0, 30),
    }));
    setBpmSaved(true);
  };

  const handleLogBpmToStudy = () => {
    if (bpmLogged || (!baselineRes && !postRes)) return;
    const noteParts = ['身心微实验 · 心率轻点对照'];
    if (baselineRes && postRes) {
      noteParts.push(
        `（基线 ${baselineRes.bpm} → 复测 ${postRes.bpm} BPM，Δ${postRes.bpm - baselineRes.bpm >= 0 ? '+' : ''}${postRes.bpm - baselineRes.bpm}）`,
      );
    } else if (baselineRes) {
      noteParts.push(`（基线 ${baselineRes.bpm} BPM）`);
    } else if (postRes) {
      noteParts.push(`（复测 ${postRes.bpm} BPM）`);
    }
    addPracticeLog({
      type: 'breathing',
      durationMinutes: 2,
      traditionId: 'science',
      note: noteParts.join(' '),
    });
    setBpmLogged(true);
  };

  /* ---------------- 实验 2：BOLT 屏息耐受度 ---------------- */
  const [boltRunning, setBoltRunning] = useState(false);
  const [boltElapsed, setBoltElapsed] = useState(0);
  const [boltLastSec, setBoltLastSec] = useState<number | null>(null);
  const [boltLogged, setBoltLogged] = useState(false);
  const boltStartRef = useRef<number>(0);
  const boltTimerRef = useRef<number | null>(null);

  const stopBolt = useCallback((save = true) => {
    if (boltTimerRef.current !== null) {
      window.clearInterval(boltTimerRef.current);
      boltTimerRef.current = null;
    }
    setBoltRunning(false);
    const sec = Math.max(0.5, Math.round(((performance.now() - boltStartRef.current) / 1000) * 10) / 10);
    if (!save || boltStartRef.current === 0) return;
    setBoltElapsed(sec);
    setBoltLastSec(sec);
    setBoltLogged(false);
    const now = Date.now();
    const record: BoltRecord = {
      id: `bolt_${now}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: now,
      dateLabel: formatShortTime(now),
      seconds: sec,
    };
    setStore((prev) => ({
      ...prev,
      boltRecords: [record, ...prev.boltRecords].slice(0, 30),
    }));
  }, []);

  const startBolt = useCallback(() => {
    if (boltTimerRef.current !== null) window.clearInterval(boltTimerRef.current);
    boltStartRef.current = performance.now();
    setBoltElapsed(0);
    setBoltRunning(true);
    boltTimerRef.current = window.setInterval(() => {
      const sec = (performance.now() - boltStartRef.current) / 1000;
      setBoltElapsed(Math.round(sec * 10) / 10);
    }, 50);
  }, []);

  const toggleBolt = useCallback(() => {
    if (boltRunning) stopBolt(true);
    else startBolt();
  }, [boltRunning, startBolt, stopBolt]);

  const handleLogBoltToStudy = () => {
    if (boltLogged || boltLastSec === null) return;
    addPracticeLog({
      type: 'breathing',
      durationMinutes: 1,
      traditionId: 'science',
      note: `身心微实验 · BOLT 耐受测试 ${boltLastSec.toFixed(1)} 秒`,
    });
    setBoltLogged(true);
  };

  /* ---------------- 实验 3：止观走神追踪实验 ---------------- */
  const [focusDurationMin, setFocusDurationMin] = useState<2 | 3 | 5>(3);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusFinished, setFocusFinished] = useState(false);
  const [focusElapsedSec, setFocusElapsedSec] = useState(0);
  const [focusMarks, setFocusMarks] = useState<number[]>([]);
  const [focusFishSound, setFocusFishSound] = useState(true);
  const [focusLogged, setFocusLogged] = useState(false);
  const [focusPulse, setFocusPulse] = useState(false);
  const focusTimerRef = useRef<number | null>(null);
  const focusStartRef = useRef<number>(0);
  const focusMarksRef = useRef<number[]>([]);
  const focusPulseTimerRef = useRef<number | null>(null);
  const focusTotalSec = focusDurationMin * 60;

  const finalizeFocus = useCallback(
    (finalElapsed: number, saveRecord: boolean) => {
      if (focusTimerRef.current !== null) {
        window.clearInterval(focusTimerRef.current);
        focusTimerRef.current = null;
      }
      setFocusRunning(false);
      setFocusFinished(true);
      const safeDur = Math.max(1, Math.round(finalElapsed));
      setFocusElapsedSec(safeDur);

      if (saveRecord && safeDur >= 15) {
        const marks = [...focusMarksRef.current].filter((t) => t > 0 && t <= safeDur).sort((a, b) => a - b);
        const spans: number[] = [];
        let cursor = 0;
        for (const t of marks) {
          spans.push(Math.max(0.5, t - cursor));
          cursor = t;
        }
        spans.push(Math.max(0.5, safeDur - cursor));
        const avg = Math.round((spans.reduce((a, b) => a + b, 0) / spans.length) * 10) / 10;
        const longest = Math.round(Math.max(...spans) * 10) / 10;

        const now = Date.now();
        const record: FocusRecord = {
          id: `focus_${now}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: now,
          dateLabel: formatShortTime(now),
          durationSec: safeDur,
          wanderingTimestamps: marks,
          wanderCount: marks.length,
          avgFocusSec: avg,
          longestFocusSec: longest,
        };
        setStore((prev) => ({
          ...prev,
          focusRecords: [record, ...prev.focusRecords].slice(0, 20),
        }));
      }
      playSingingBowl({ pitch: 220, duration: 4.5, volume: 0.24 });
    },
    [],
  );

  const startFocus = useCallback(() => {
    if (focusTimerRef.current !== null) window.clearInterval(focusTimerRef.current);
    focusStartRef.current = performance.now();
    focusMarksRef.current = [];
    setFocusMarks([]);
    setFocusElapsedSec(0);
    setFocusFinished(false);
    setFocusLogged(false);
    setFocusRunning(true);

    focusTimerRef.current = window.setInterval(() => {
      const elapsed = (performance.now() - focusStartRef.current) / 1000;
      if (elapsed >= focusTotalSec) {
        finalizeFocus(focusTotalSec, true);
      } else {
        setFocusElapsedSec(elapsed);
      }
    }, 100);
  }, [finalizeFocus, focusTotalSec]);

  const markWandering = useCallback(() => {
    if (!focusRunning) return;
    const elapsed = Math.min(focusTotalSec, Math.round(((performance.now() - focusStartRef.current) / 1000) * 10) / 10);
    if (elapsed <= 0.3) return;
    // 防抖避免连按
    const last = focusMarksRef.current[focusMarksRef.current.length - 1] ?? 0;
    if (elapsed - last < 0.8) return;
    focusMarksRef.current = [...focusMarksRef.current, elapsed];
    setFocusMarks(focusMarksRef.current);
    if (focusFishSound) playWoodenFish({ pitch: 540, volume: 0.2 });

    setFocusPulse(true);
    if (focusPulseTimerRef.current !== null) window.clearTimeout(focusPulseTimerRef.current);
    focusPulseTimerRef.current = window.setTimeout(() => setFocusPulse(false), 260);
  }, [focusFishSound, focusRunning, focusTotalSec]);

  const resetFocus = () => {
    if (focusTimerRef.current !== null) {
      window.clearInterval(focusTimerRef.current);
      focusTimerRef.current = null;
    }
    setFocusRunning(false);
    setFocusFinished(false);
    setFocusElapsedSec(0);
    setFocusMarks([]);
    focusMarksRef.current = [];
    setFocusLogged(false);
  };

  const focusSummary = useMemo(() => {
    const dur = Math.max(1, focusFinished ? focusElapsedSec : focusTotalSec);
    const marks = [...focusMarks].filter((t) => t > 0 && t <= dur).sort((a, b) => a - b);
    const spans: number[] = [];
    let cursor = 0;
    for (const t of marks) {
      spans.push(Math.max(0.5, t - cursor));
      cursor = t;
    }
    spans.push(Math.max(0.5, dur - cursor));
    const avg = Math.round((spans.reduce((a, b) => a + b, 0) / spans.length) * 10) / 10;
    const longest = Math.round(Math.max(...spans) * 10) / 10;
    return { dur, marks, avg, longest };
  }, [focusElapsedSec, focusFinished, focusMarks, focusTotalSec]);

  const handleLogFocusToStudy = () => {
    if (focusLogged || !focusFinished) return;
    const mins = Math.max(1, Math.round(focusElapsedSec / 60));
    addPracticeLog({
      type: 'meditation',
      durationMinutes: mins,
      traditionId: 'buddhism',
      note: `止观走神追踪：${formatMMSS(focusElapsedSec)}，觉察走神 ${focusMarks.length} 次，最长安住 ${focusSummary.longest}s`,
    });
    setFocusLogged(true);
  };

  /* ---------------- 空格键全局监听与卸载清理 ---------------- */
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableTarget(e.target)) return;

      if (tab === 'bpm' && taps.length < TARGET_TAPS) {
        e.preventDefault();
        handleBpmTap();
      } else if (tab === 'bolt') {
        e.preventDefault();
        toggleBolt();
      } else if (tab === 'focus' && focusRunning) {
        e.preventDefault();
        markWandering();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [focusRunning, handleBpmTap, markWandering, tab, taps.length, toggleBolt]);

  useEffect(() => {
    return () => {
      if (breathTimerRef.current !== null) window.clearInterval(breathTimerRef.current);
      if (boltTimerRef.current !== null) window.clearInterval(boltTimerRef.current);
      if (focusTimerRef.current !== null) window.clearInterval(focusTimerRef.current);
      if (tapPulseTimerRef.current !== null) window.clearTimeout(tapPulseTimerRef.current);
      if (focusPulseTimerRef.current !== null) window.clearTimeout(focusPulseTimerRef.current);
    };
  }, []);

  const tabs: Array<{ id: LabTab; label: string; desc: string; icon: React.ReactNode }> = [
    {
      id: 'bpm',
      label: '心率轻点对照',
      desc: '调息前后 ΔBPM',
      icon: <HeartPulse className="h-4 w-4" />,
    },
    {
      id: 'bolt',
      label: 'BOLT 耐受测试',
      desc: 'CO₂ 闭气秒数',
      icon: <Wind className="h-4 w-4" />,
    },
    {
      id: 'focus',
      label: '止观走神追踪',
      desc: '安住时间轴',
      icon: <Brain className="h-4 w-4" />,
    },
  ];

  const boltTier = boltLastSec !== null ? getBoltTier(boltLastSec) : null;

  return (
    <div className="space-y-5">
      {/* 顶部介绍与实验切换 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_12%,transparent)] px-3 py-1 text-[11px] font-semibold text-[var(--accent-indigo)]">
              <Activity className="h-3.5 w-3.5" /> 可观测身心微实验 · 离线记录
            </span>
            <h2 className="mt-2 font-serif-editorial text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              用自己的身体数据验证修行体感
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
              无需手环或传感器，借由脉搏轻点、CO₂ 自然耐受秒数与走神觉察打点，把“好像静下来了”转化为可长期追踪的个人基线。所有记录仅保存在本地浏览器。
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] text-[var(--text-muted)]">
            <span className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1">
              心率对照 {store.bpmSessions.length} 次
            </span>
            <span className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1">
              BOLT {store.boltRecords.length} 次
            </span>
            <span className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1">
              止观追踪 {store.focusRecords.length} 次
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                  active
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] shadow-sm'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                    active
                      ? 'bg-[var(--accent-jade)] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {item.icon}
                </span>
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-semibold ${
                      active ? 'text-[var(--accent-jade)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= 实验 1：调息前后静息心率轻点测算 ================= */}
      {tab === 'bpm' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* 左侧轻点测算区 */}
            <div className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setBpmSlot('baseline');
                      handleResetTaps();
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      bpmSlot === 'baseline'
                        ? 'bg-[var(--accent-amber)] text-white shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    练习前基线 {baselineRes ? `(${baselineRes.bpm})` : ''}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBpmSlot('post');
                      handleResetTaps();
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      bpmSlot === 'post'
                        ? 'bg-[var(--accent-jade)] text-white shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    练习后复测 {postRes ? `(${postRes.bpm})` : ''}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleResetTaps}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> 重新采样
                </button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                将食指与中指指腹轻按手腕桡动脉或颈侧脉搏，静坐 10 秒后，随每一次搏动<strong>点击下方圆按钮或按空格键</strong>。连续采满 {TARGET_TAPS} 次（9 个心跳间隔）自动结算准确 BPM 与节律平稳度。
              </p>

              {/* 大轻点按钮 */}
              <div className="my-6 flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleBpmTap}
                  disabled={taps.length >= TARGET_TAPS}
                  className={`relative flex h-44 w-44 flex-col items-center justify-center rounded-full border-4 transition-transform duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent-jade)]/35 disabled:cursor-default ${
                    tapPulse ? 'scale-95' : 'scale-100 hover:scale-[1.02]'
                  }`}
                  style={{
                    borderColor:
                      bpmSlot === 'baseline' ? 'var(--accent-amber)' : 'var(--accent-jade)',
                    backgroundColor:
                      bpmSlot === 'baseline'
                        ? 'color-mix(in srgb, var(--accent-amber) 12%, var(--bg-surface))'
                        : 'color-mix(in srgb, var(--accent-jade) 12%, var(--bg-surface))',
                    boxShadow: tapPulse
                      ? '0 0 0 14px color-mix(in srgb, var(--accent-jade) 14%, transparent)'
                      : 'var(--shadow-card)',
                  }}
                >
                  <HeartPulse
                    className={`h-8 w-8 transition-transform ${tapPulse ? 'scale-125' : ''}`}
                    style={{
                      color:
                        bpmSlot === 'baseline' ? 'var(--accent-amber)' : 'var(--accent-jade)',
                    }}
                  />
                  <span className="mt-2 font-serif-editorial text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                    {liveTapMetrics ? `${liveTapMetrics.bpm} BPM` : `${taps.length} / ${TARGET_TAPS}`}
                  </span>
                  <span className="mt-1 text-[11px] font-medium text-[var(--text-secondary)]">
                    {taps.length >= TARGET_TAPS
                      ? '采样已完成'
                      : taps.length === 0
                        ? '随脉搏轻点 / 空格键'
                        : `已采 ${taps.length}/${TARGET_TAPS} 次`}
                  </span>
                </button>

                {/* 进度条 */}
                <div className="mt-4 h-1.5 w-full max-w-[260px] overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, (taps.length / TARGET_TAPS) * 100)}%`,
                      backgroundColor:
                        bpmSlot === 'baseline' ? 'var(--accent-amber)' : 'var(--accent-jade)',
                    }}
                  />
                </div>

                {tapHint && (
                  <p className="mt-2.5 text-center text-xs text-[var(--text-secondary)]">
                    {tapHint}
                  </p>
                )}

                {taps.length >= 6 && taps.length < TARGET_TAPS && liveTapMetrics && (
                  <button
                    type="button"
                    onClick={applyPartialTapResult}
                    className="mt-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                  >
                    提前采信当前 {liveTapMetrics.validIntervals} 个间隔（{liveTapMetrics.bpm} BPM）
                  </button>
                )}
              </div>

              {/* 实时间隔指标 */}
              {liveTapMetrics && (
                <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3 text-center">
                  <div>
                    <p className="text-[10px] text-[var(--text-muted)]">估算心率</p>
                    <p className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
                      {liveTapMetrics.bpm} BPM
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--text-muted)]">平均间隔</p>
                    <p className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
                      {liveTapMetrics.avgIntervalMs} ms
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[var(--text-muted)]">轻点变异度</p>
                    <p className="mt-0.5 text-sm font-bold tabular-nums text-[var(--text-primary)]">
                      {liveTapMetrics.variabilityPct}%
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* 右侧：60s 慢呼过渡与 ΔBPM 结果 */}
            <div className="space-y-4 lg:col-span-5">
              {/* 60 秒快速慢呼过渡 */}
              <div className="card-editorial rounded-3xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    <Wind className="h-4 w-4 text-[var(--accent-jade)]" /> 60 秒慢呼过渡
                  </h3>
                  <button
                    type="button"
                    onClick={() => setBreathSound((v) => !v)}
                    aria-label="切换慢呼音阶提示"
                    className="rounded-lg border border-[var(--border-color)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {breathSound ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                  </button>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  测完基线后点这里，跟随 6 轮「吸 4 秒 · 呼 6 秒」慢呼吸（约 6 次/分共振节律），完成后自动切到复测。
                </p>

                <div className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--accent-jade)]">
                      {breathRunning ? breathPhaseLabel : breathSecLeft === 0 ? '已完成，可复测' : '就绪 · 6 轮慢呼'}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                      {formatMMSS(breathSecLeft)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-500"
                      style={{
                        width: `${((TRANSITION_BREATH_SEC - breathSecLeft) / TRANSITION_BREATH_SEC) * 100}%`,
                      }}
                    />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (breathRunning) {
                          stopTransitionBreath(false);
                        } else {
                          if (breathSecLeft === 0) setBreathSecLeft(TRANSITION_BREATH_SEC);
                          setBreathRunning(true);
                        }
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-3 py-2 text-xs font-semibold text-white hover:opacity-92"
                    >
                      {breathRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {breathRunning ? '暂停过渡' : breathSecLeft === 0 ? '再来 60 秒' : '开始 60 秒慢呼'}
                    </button>
                    <button
                      type="button"
                      onClick={() => stopTransitionBreath(true)}
                      aria-label="重置 60 秒倒计时"
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* 本次对比与保存 */}
              <div className="card-editorial rounded-3xl p-5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">本次前后对照</h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/50 p-3">
                    <p className="text-[10px] text-[var(--text-muted)]">基线</p>
                    <p className="mt-1 font-serif-editorial text-xl font-bold tabular-nums text-[var(--accent-amber)]">
                      {baselineRes ? baselineRes.bpm : '—'}
                    </p>
                    {baselineRes && (
                      <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                        {getVariabilityNote(baselineRes.variabilityPct).slice(0, 6)}
                      </p>
                    )}
                  </div>
                  <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/50 p-3">
                    <p className="text-[10px] text-[var(--text-muted)]">复测</p>
                    <p className="mt-1 font-serif-editorial text-xl font-bold tabular-nums text-[var(--accent-jade)]">
                      {postRes ? postRes.bpm : '—'}
                    </p>
                    {postRes && (
                      <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                        {getVariabilityNote(postRes.variabilityPct).slice(0, 6)}
                      </p>
                    )}
                  </div>
                  <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/50 p-3">
                    <p className="text-[10px] text-[var(--text-muted)]">ΔBPM</p>
                    <p
                      className="mt-1 font-serif-editorial text-xl font-bold tabular-nums"
                      style={{
                        color:
                          deltaBpm === null
                            ? 'var(--text-muted)'
                            : deltaBpm <= -1
                              ? 'var(--accent-jade)'
                              : deltaBpm >= 2
                                ? 'var(--accent-cinnabar)'
                                : 'var(--accent-indigo)',
                      }}
                    >
                      {deltaBpm === null ? '—' : `${deltaBpm > 0 ? '+' : ''}${deltaBpm}`}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">次/分</p>
                  </div>
                </div>

                {deltaBpm !== null && (
                  <p className="mt-3 rounded-xl bg-[var(--bg-subtle)]/65 p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {deltaBpm <= -3
                      ? `呼气延长的迷走神经刹车效应已显现：心率下降 ${Math.abs(deltaBpm)} BPM，提示副交感神经张力短时抬升、心肺进入省能平稳态。`
                      : deltaBpm < 0
                        ? `心率温和回落 ${Math.abs(deltaBpm)} BPM。一次 60 秒慢呼已带来微弱放松趋势，连续练习 5–10 分钟通常更显著。`
                        : '本次心率波动在正常生理范围内，可能与环境温度、刚改变坐姿或手动轻点时机差异有关；多测几轮取趋势更可靠。'}
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={(!baselineRes && !postRes) || bpmSaved}
                    onClick={handleSaveBpmSession}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-indigo)] px-3 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-92 disabled:opacity-45"
                  >
                    {bpmSaved ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                    {bpmSaved ? '已保存至趋势图' : '保存本次对照'}
                  </button>
                  <button
                    type="button"
                    disabled={(!baselineRes && !postRes) || bpmLogged}
                    onClick={handleLogBpmToStudy}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-45"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
                    {bpmLogged ? '已写入修学书房' : '写入实修打卡'}
                  </button>
                </div>
                <p className="mt-2.5 text-[10px] leading-relaxed text-[var(--text-muted)]">
                  注：轻点变异度仅用于提示脉搏采样均匀度，不等同于临床级 HRV（心率变异性）检测。
                </p>
              </div>
            </div>
          </div>

          {/* 历史趋势图 */}
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                历史静息心率对照趋势（最近 10 次）
              </h3>
              {store.bpmSessions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStore((s) => ({ ...s, bpmSessions: [] }))}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                >
                  <Trash2 className="h-3 w-3" /> 清空心率记录
                </button>
              )}
            </div>
            <BpmTrendChart sessions={store.bpmSessions} />
          </div>
        </div>
      )}

      {/* ================= 实验 2：BOLT 屏息耐受度测试 ================= */}
      {tab === 'bolt' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <div className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <div className="flex items-start gap-2.5 rounded-2xl border border-[color-mix(in_srgb,var(--accent-amber)_35%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-amber)_10%,transparent)] p-3.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  <strong className="text-[var(--text-primary)]">安全提示（务必遵守）：</strong>
                  先保持 2–3 轮自然静息呼吸，在一次<strong>正常呼气末</strong>轻轻闭气，同时开始计时。<strong>一旦出现第一次自然想吸气的微弱信号</strong>（如喉部微紧、胸腹轻动），请立刻点击停止。<strong>严禁憋气逞强</strong>；孕期、严重心血管或呼吸系统疾病者请跳过。
                </div>
              </div>

              <div className="my-7 flex flex-col items-center">
                <button
                  type="button"
                  onClick={toggleBolt}
                  className={`flex h-48 w-48 flex-col items-center justify-center rounded-full border-4 transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent-indigo)]/35 ${
                    boltRunning ? 'scale-[1.03]' : 'hover:scale-[1.02]'
                  }`}
                  style={{
                    borderColor: boltRunning ? 'var(--accent-amber)' : 'var(--accent-indigo)',
                    backgroundColor: boltRunning
                      ? 'color-mix(in srgb, var(--accent-amber) 12%, var(--bg-surface))'
                      : 'color-mix(in srgb, var(--accent-indigo) 10%, var(--bg-surface))',
                    boxShadow: boltRunning
                      ? '0 0 0 12px color-mix(in srgb, var(--accent-amber) 12%, transparent)'
                      : 'var(--shadow-card)',
                  }}
                >
                  <Clock
                    className="h-6 w-6"
                    style={{
                      color: boltRunning ? 'var(--accent-amber)' : 'var(--accent-indigo)',
                    }}
                  />
                  <span className="mt-2 font-mono text-4xl font-bold tabular-nums text-[var(--text-primary)]">
                    {boltElapsed.toFixed(1)}
                    <span className="ml-0.5 text-base font-medium text-[var(--text-muted)]">s</span>
                  </span>
                  <span className="mt-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                    {boltRunning ? '有吸气冲动即点停止' : '呼气末轻闭气 · 点击开始'}
                  </span>
                </button>
                <p className="mt-3 text-[11px] text-[var(--text-muted)]">
                  也可按 <strong>空格键</strong> 快速开始 / 停止计时
                </p>
              </div>

              {/* 区间参考表 */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { range: '< 15s', label: '敏锐浅快', color: 'var(--accent-cinnabar)' },
                  { range: '15–25s', label: '常见基线', color: 'var(--accent-amber)' },
                  { range: '25–40s', label: '稳健良好', color: 'var(--accent-jade)' },
                  { range: '> 40s', label: '高效从容', color: 'var(--accent-indigo)' },
                ].map((b) => (
                  <div
                    key={b.range}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 px-3 py-2 text-center"
                  >
                    <p className="text-xs font-bold tabular-nums" style={{ color: b.color }}>
                      {b.range}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">{b.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 右侧：评估与打卡 */}
            <div className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-5">
              <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                生理评估解读
              </h3>
              {boltTier && boltLastSec !== null ? (
                <div className="mt-3 space-y-3">
                  <div
                    className="rounded-2xl border p-4"
                    style={{
                      borderColor: `color-mix(in srgb, ${boltTier.color} 40%, var(--border-color))`,
                      backgroundColor: `color-mix(in srgb, ${boltTier.color} 9%, transparent)`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold" style={{ color: boltTier.color }}>
                        {boltTier.label}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                        本次 {boltLastSec.toFixed(1)}s（{boltTier.range}）
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {boltTier.summary}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">调息建议：</span>
                    {boltTier.tip}
                  </div>
                  <button
                    type="button"
                    disabled={boltLogged}
                    onClick={handleLogBoltToStudy}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-92 disabled:opacity-45"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {boltLogged ? '已写入修学书房' : '将本次测试写入实修打卡'}
                  </button>
                </div>
              ) : (
                <p className="mt-3 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/40 p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                  完成一次正常呼气末闭气测试后，这里会自动给出你的二氧化碳耐受区间评估与练习建议。测试结果会自动保存至本地。
                </p>
              )}

              <div className="mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/40 p-3.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                <strong className="text-[var(--text-secondary)]">为什么不是“憋气越久越好”？</strong>
                BOLT（Body Oxygen Level Test）测的不是意志力极限，而是身体对二氧化碳轻度升高的安静耐受阈值。一旦测试结束需要猛喘一口气，说明已经过界，下次请更早停下。
              </div>
            </div>
          </div>

          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                BOLT 耐受进步趋势（最近 12 次）
              </h3>
              {store.boltRecords.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStore((s) => ({ ...s, boltRecords: [] }))}
                  className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                >
                  <Trash2 className="h-3 w-3" /> 清空 BOLT 记录
                </button>
              )}
            </div>
            <BoltTrendChart records={store.boltRecords} />
          </div>
        </div>
      )}

      {/* ================= 实验 3：止观走神追踪实验 ================= */}
      {tab === 'focus' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            <div className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
                  {([2, 3, 5] as const).map((min) => (
                    <button
                      key={min}
                      type="button"
                      disabled={focusRunning}
                      onClick={() => {
                        setFocusDurationMin(min);
                        setFocusFinished(false);
                        setFocusElapsedSec(0);
                        setFocusMarks([]);
                        focusMarksRef.current = [];
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:opacity-50 ${
                        focusDurationMin === min
                          ? 'bg-[var(--accent-jade)] text-white shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {min} 分钟
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFocusFishSound((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    {focusFishSound ? (
                      <Volume2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                    轻木鱼
                  </button>
                  <button
                    type="button"
                    onClick={resetFocus}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> 重置
                  </button>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                轻闭双目或垂帘观鼻息。每当你<strong>发现念头飘走、开始计划或回忆</strong>时，不加责备，温柔轻点大圆或按空格键记录一次“已觉察”，随即重新回到呼吸。
              </p>

              <div className="my-6 flex flex-col items-center">
                {focusRunning ? (
                  <>
                    <button
                      type="button"
                      onClick={markWandering}
                      className={`flex h-48 w-48 flex-col items-center justify-center rounded-full border-4 border-[var(--accent-jade)] transition-transform duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent-jade)]/35 ${
                        focusPulse ? 'scale-95' : 'scale-100 hover:scale-[1.02]'
                      }`}
                      style={{
                        backgroundColor: focusPulse
                          ? 'color-mix(in srgb, var(--accent-amber) 18%, var(--bg-surface))'
                          : 'color-mix(in srgb, var(--accent-jade) 10%, var(--bg-surface))',
                        boxShadow: focusPulse
                          ? '0 0 0 14px color-mix(in srgb, var(--accent-amber) 14%, transparent)'
                          : 'var(--shadow-card)',
                      }}
                    >
                      <Brain className="h-7 w-7 text-[var(--accent-jade)]" />
                      <span className="mt-2 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                        {formatMMSS(Math.max(0, focusTotalSec - focusElapsedSec))}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-[var(--accent-jade)]">
                        觉察走神 · 轻点归息
                      </span>
                      <span className="mt-1 text-[11px] text-[var(--text-muted)]">
                        已觉察 {focusMarks.length} 次
                      </span>
                    </button>

                    <div className="mt-4 h-1.5 w-full max-w-[280px] overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-150"
                        style={{
                          width: `${Math.min(100, (focusElapsedSec / focusTotalSec) * 100)}%`,
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => finalizeFocus(focusElapsedSec, focusElapsedSec >= 15)}
                      className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
                    >
                      提前收功并生成时间轴
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={startFocus}
                    className="flex h-48 w-48 flex-col items-center justify-center rounded-full border-4 border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] shadow-sm transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--accent-jade)]/35"
                  >
                    <Play className="h-8 w-8 text-[var(--accent-jade)]" />
                    <span className="mt-2 font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                      {focusFinished ? '再做一轮' : `开始 ${focusDurationMin} 分钟`}
                    </span>
                    <span className="mt-1 text-[11px] text-[var(--text-secondary)]">
                      运行时按空格键记下走神
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* 右侧：统计与天台止观反馈 */}
            <div className="card-editorial rounded-3xl p-5 sm:p-6 lg:col-span-5">
              <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                止观觉察小结
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3">
                  <p className="text-[10px] text-[var(--text-muted)]">觉察次数</p>
                  <p className="mt-1 font-serif-editorial text-xl font-bold tabular-nums text-[var(--accent-amber)]">
                    {focusMarks.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3">
                  <p className="text-[10px] text-[var(--text-muted)]">平均安住</p>
                  <p className="mt-1 font-serif-editorial text-xl font-bold tabular-nums text-[var(--accent-jade)]">
                    {focusFinished || focusMarks.length > 0 ? `${focusSummary.avg}s` : '—'}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3">
                  <p className="text-[10px] text-[var(--text-muted)]">最长连续</p>
                  <p className="mt-1 font-serif-editorial text-xl font-bold tabular-nums text-[var(--accent-indigo)]">
                    {focusFinished || focusMarks.length > 0 ? `${focusSummary.longest}s` : '—'}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-[color-mix(in_srgb,var(--accent-jade)_30%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-jade)_8%,transparent)] p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">天台止观 · 察觉本身即是清醒：</strong>
                {focusFinished
                  ? focusMarks.length === 0
                    ? '整段观息未记录走神标记。若确为朗然安住，可享受这份澄明；若中途忘了按，也无妨——下一次察觉同样宝贵。'
                    : `本次你成功在 ${focusMarks.length} 个念头飘散的刹那“醒了过来”。在修持中，每一次温柔发现走神并带回呼吸，正是强化前额叶元认知与正念回路的关键练习。`
                  : '不要追求“零走神”。只要念头起时你看见了它，当下便已由自动散乱转入清醒的止观。'}
              </div>

              {focusFinished && (
                <button
                  type="button"
                  disabled={focusLogged}
                  onClick={handleLogFocusToStudy}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-92 disabled:opacity-45"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {focusLogged ? '已写入修学书房' : '将本次止观写入实修打卡'}
                </button>
              )}

              {focusMarks.length > 0 && (
                <div className="mt-4">
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    本次觉察时间点
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {focusMarks.map((t, idx) => (
                      <span
                        key={`${t}-${idx}`}
                        className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-secondary)]"
                      >
                        {formatMMSS(t)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 专注时段分布时间轴 */}
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                专注时段分布时间轴{focusFinished ? '（本次实修）' : '（实时预览）'}
              </h3>
              {store.focusRecords.length > 0 && (
                <span className="text-[11px] text-[var(--text-muted)]">
                  历史累计 {store.focusRecords.length} 次追踪
                </span>
              )}
            </div>
            <FocusTimelineChart
              durationSec={focusFinished ? focusElapsedSec : focusTotalSec}
              wanderingTimestamps={focusMarks}
            />

            {store.focusRecords.length > 0 && (
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    近期追踪档案
                  </span>
                  <button
                    type="button"
                    onClick={() => setStore((s) => ({ ...s, focusRecords: [] }))}
                    className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                  >
                    <Trash2 className="h-3 w-3" /> 清空
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {store.focusRecords.slice(0, 6).map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/45 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                        <span>{r.dateLabel}</span>
                        <span>{formatMMSS(r.durationSec)}</span>
                      </div>
                      <p className="mt-1 font-medium text-[var(--text-primary)]">
                        觉察 {r.wanderCount} 次 · 最长 {r.longestFocusSec}s · 均 {r.avgFocusSec}s
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

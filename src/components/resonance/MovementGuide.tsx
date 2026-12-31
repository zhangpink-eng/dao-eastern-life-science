import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  ListChecks,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { MOVEMENT_PRACTICES, type MovementPractice } from '../../data/resonanceArt';
import { playSingingBowl, playWoodenFish } from '../../services/soundEngine';
import { naturalAudio } from '../../services/naturalAudio';
import { usePractice } from '../../context/PracticeContext';

const PACE_OPTIONS = [
  { seconds: 6, label: '6s 轻快' },
  { seconds: 10, label: '10s 舒缓' },
  { seconds: 14, label: '14s 深沉' },
] as const;

const TRANSITION_SECONDS = 3;

type RoutineId = 'baduanjin-4' | 'full-6' | 'single';

interface RoutineDef {
  id: RoutineId;
  label: string;
  shortLabel: string;
  description: string;
  moveIds: string[];
}

const BADUANJIN_IDS = [
  'move-hold-sky',
  'move-draw-bow',
  'move-separate-heaven',
  'move-shake-head',
];

const MOVEMENT_ROUTINES: RoutineDef[] = [
  {
    id: 'baduanjin-4',
    label: '八段锦四式连播',
    shortLabel: '八段锦四式',
    description: '托天理三焦 → 左右开弓 → 单举脾胃 → 摇头去火',
    moveIds: BADUANJIN_IDS,
  },
  {
    id: 'full-6',
    label: '东方动功全套六式',
    shortLabel: '全套六式',
    description: '八段锦四式 → 无极混元桩 → 拜日式流导引',
    moveIds: [...BADUANJIN_IDS, 'move-taiji-standing', 'move-sun-salutation'],
  },
  {
    id: 'single',
    label: '单式精练',
    shortLabel: '单式精练',
    description: '仅循环练习当前选中的单个招式',
    moveIds: [],
  },
];

const FLOW_MOVE_DEMOS: Record<string, { mp4: string; poster: string; label: string }> = {
  'move-hold-sky': {
    mp4: './video/daoshu-move-hold-sky.mp4',
    poster: './video/daoshu-move-hold-sky.jpg',
    label: '双手托天理三焦 · 同师慢动',
  },
  'move-draw-bow': {
    mp4: './video/daoshu-move-draw-bow.mp4',
    poster: './video/daoshu-move-draw-bow.jpg',
    label: '左右开弓似射雕 · 同师慢动',
  },
  'move-separate-heaven': {
    mp4: './video/daoshu-move-separate-heaven.mp4',
    poster: './video/daoshu-move-separate-heaven.jpg',
    label: '调理脾胃须单举 · 同师慢动',
  },
  'move-shake-head': {
    mp4: './video/daoshu-move-shake-head.mp4',
    poster: './video/daoshu-move-shake-head.jpg',
    label: '摇头摆尾去心火 · 同师慢动',
  },
  'move-taiji-standing': {
    mp4: './video/daoshu-move-taiji-standing.mp4',
    poster: './video/daoshu-move-taiji-standing.jpg',
    label: '无极混元桩 · 同师示范',
  },
  'move-sun-salutation': {
    mp4: './video/daoshu-move-sun-salutation.mp4',
    poster: './video/daoshu-move-sun-salutation.jpg',
    label: '拜日式流导引 · 同师慢动',
  },
};

function getMoveShortKey(moveId: string): string {
  return moveId.replace(/^move-/, '');
}

function getTransitionCueText(practice: MovementPractice): string {
  if (practice.id === 'move-taiji-standing') {
    return `下一式，${practice.name}，请松肩沉胯，准备立定。`;
  }
  if (practice.id === 'move-sun-salutation') {
    return `下一式，${practice.name}，请双足立稳，合十蓄息。`;
  }
  return `下一式，${practice.name}，请松肩蓄势，准备起势。`;
}

function formatDurationMMSS(totalSeconds: number): string {
  const sec = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function cancelSpeechSafely(): void {
  naturalAudio.stopNarration();
}

function speakMovementVoice(voiceId: string, fallbackText: string): void {
  void naturalAudio.playNarration(voiceId, fallbackText, { cadence: 'meditative' });
}

function getBreathCoachPrompt(breath: string, progress: number): string {
  switch (breath) {
    case '吸气':
      return progress < 0.65 ? '缓缓吸气，展开胸肋' : '气满微停，松肩沉肘';
    case '呼气':
      return progress < 0.7 ? '绵长呼气，气沉丹田' : '呼尽松沉，周身归静';
    case '微屏':
      return '轻柔微屏，切勿憋气用力';
    default:
      return '自然呼吸，专注筋骨节律';
  }
}

const BREATH_BADGE: Record<string, { bg: string; color: string }> = {
  吸气: {
    bg: 'color-mix(in srgb, var(--accent-jade) 16%, transparent)',
    color: 'var(--accent-jade)',
  },
  呼气: {
    bg: 'color-mix(in srgb, var(--accent-amber) 16%, transparent)',
    color: 'var(--accent-amber)',
  },
  微屏: {
    bg: 'color-mix(in srgb, var(--accent-lotus) 16%, transparent)',
    color: 'var(--accent-lotus)',
  },
  自然呼吸: {
    bg: 'color-mix(in srgb, var(--accent-indigo) 16%, transparent)',
    color: 'var(--accent-indigo)',
  },
};

const PoseIllustration: React.FC<{
  poseKey: MovementPractice['svgPoseKey'];
  breath: string;
  stepNumber: number;
}> = ({ poseKey, breath, stepNumber }) => {
  const isInhale = breath === '吸气';
  const isExhale = breath === '呼气';
  const breathColor = isInhale
    ? 'var(--accent-jade)'
    : isExhale
      ? 'var(--accent-amber)'
      : breath === '微屏'
        ? 'var(--accent-lotus)'
        : 'var(--accent-indigo)';

  const renderPose = () => {
    switch (poseKey) {
      case 'hold-sky':
        return (
          <g>
            {/* 头与躯干 */}
            <circle cx="180" cy="108" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <line x1="180" y1="123" x2="180" y2="196" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 上托双臂 */}
            <path d="M180 136 L146 98 L154 58 L176 58" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 136 L214 98 L206 58 L184 58" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* 掌心托天横线 */}
            <line x1="152" y1="53" x2="208" y2="53" stroke={breathColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* 双腿微立 */}
            <path d="M180 196 L163 238 L160 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M180 196 L197 238 L200 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <line x1="150" y1="264" x2="168" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="192" y1="264" x2="210" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            {/* 气脉升提箭头 */}
            <path d="M126 196 L126 62" stroke={breathColor} strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#moveArrow)" />
            <path d="M234 62 L234 196" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="5 4" opacity={isExhale ? 1 : 0.45} markerEnd="url(#moveArrowAmber)" />
            {/* 丹田微光 */}
            <circle cx="180" cy="184" r="6" fill={breathColor} opacity="0.28" />
            <circle cx="180" cy="184" r="2.8" fill={breathColor} />
          </g>
        );

      case 'draw-bow':
        return (
          <g>
            {/* 头与挺直躯干 */}
            <circle cx="180" cy="118" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <line x1="180" y1="133" x2="180" y2="200" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 左侧推掌开弓 */}
            <path d="M180 148 L128 148 L96 142" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 右侧拉弦屈肘 */}
            <path d="M180 148 L222 146 L206 164" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 虚拟弓弦方向 */}
            <line x1="94" y1="142" x2="226" y2="142" stroke={breathColor} strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#moveArrow)" />
            {/* 马步双腿 */}
            <path d="M180 200 L142 222 L134 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 200 L218 222 L226 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="122" y1="264" x2="146" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="214" y1="264" x2="238" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            {/* 视线向左侧 */}
            <path d="M158 118 L108 118" stroke={breathColor} strokeWidth="1.6" strokeDasharray="3 3" markerEnd="url(#moveArrow)" />
            <text x="86" y="132" textAnchor="end" fontSize="11" fill="var(--text-muted)">
              开胸
            </text>
            <text x="242" y="146" textAnchor="start" fontSize="11" fill="var(--text-muted)">
              拉弦
            </text>
          </g>
        );

      case 'separate-heaven':
        return (
          <g>
            {/* 头与躯干 */}
            <circle cx="180" cy="110" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <line x1="180" y1="125" x2="180" y2="196" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 左掌上举 */}
            <path d="M180 138 L152 104 L156 62" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <line x1="145" y1="58" x2="167" y2="58" stroke="var(--accent-jade)" strokeWidth="2.5" strokeLinecap="round" />
            {/* 右掌下按 */}
            <path d="M180 138 L210 164 L218 202" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <line x1="206" y1="206" x2="230" y2="206" stroke="var(--accent-amber)" strokeWidth="2.5" strokeLinecap="round" />
            {/* 双腿稳立 */}
            <path d="M180 196 L160 236 L158 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M180 196 L200 236 L202 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* 对拉箭头 */}
            <path d="M132 130 L132 62" stroke="var(--accent-jade)" strokeWidth="1.8" strokeDasharray="4 4" markerEnd="url(#moveArrow)" />
            <path d="M242 150 L242 216" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="4 4" markerEnd="url(#moveArrowAmber)" />
            <text x="122" y="96" textAnchor="end" fontSize="11" fill="var(--accent-jade)">
              升清
            </text>
            <text x="252" y="186" textAnchor="start" fontSize="11" fill="var(--accent-amber)">
              降浊
            </text>
          </g>
        );

      case 'shake-head':
        return (
          <g>
            {/* 倾斜放松躯干 */}
            <circle cx="152" cy="126" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <path d="M158 140 Q174 172 180 202" stroke="var(--text-primary)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            {/* 双手扶膝 */}
            <path d="M164 156 L142 192 L138 220" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M170 158 L206 190 L222 220" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 宽马步 */}
            <path d="M180 202 L140 220 L132 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 202 L220 220 L228 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* 摇头摆尾弧形导引 */}
            <path
              d="M126 102 Q180 76 234 102"
              stroke={breathColor}
              strokeWidth="2"
              fill="none"
              strokeDasharray="5 4"
              markerEnd="url(#moveArrow)"
            />
            <path
              d="M212 206 Q180 226 148 206"
              stroke="var(--accent-amber)"
              strokeWidth="1.6"
              fill="none"
              strokeDasharray="4 4"
            />
            <text x="180" y="76" textAnchor="middle" fontSize="11" fill={breathColor}>
              俯身摇摆 · 降心火
            </text>
          </g>
        );

      case 'taiji-standing':
        return (
          <g>
            {/* 头顶虚领 */}
            <circle cx="180" cy="108" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <path d="M180 86 L180 62" stroke="var(--accent-jade)" strokeWidth="1.6" strokeDasharray="3 3" markerEnd="url(#moveArrow)" />
            <text x="180" y="52" textAnchor="middle" fontSize="11" fill="var(--accent-jade)">
              百会上领
            </text>
            {/* 中正脊柱 */}
            <line x1="180" y1="123" x2="180" y2="200" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 抱球双臂 */}
            <path d="M180 140 Q126 148 134 176 Q142 190 166 184" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M180 140 Q234 148 226 176 Q218 190 194 184" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 怀抱气球虚圆 */}
            <circle cx="180" cy="176" r="24" stroke={breathColor} strokeWidth="1.5" strokeDasharray="4 4" fill={breathColor} fillOpacity="0.09" />
            {/* 微屈桩腿 */}
            <path d="M180 200 L158 228 L156 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 200 L202 228 L204 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* 涌泉沉降箭头 */}
            <path d="M138 232 L138 264" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#moveArrowAmber)" />
            <path d="M222 232 L222 264" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#moveArrowAmber)" />
            <text x="128" y="254" textAnchor="end" fontSize="11" fill="var(--accent-amber)">
              沉肩
            </text>
            <text x="232" y="254" textAnchor="start" fontSize="11" fill="var(--accent-amber)">
              坠肘
            </text>
          </g>
        );

      case 'sun-salutation':
      default:
        return (
          <g>
            {/* 柔和太阳光环 */}
            <circle cx="180" cy="74" r="24" fill="var(--accent-amber)" opacity="0.16" />
            <circle cx="180" cy="74" r="14" stroke="var(--accent-amber)" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
            {/* 后弯展胸姿态 */}
            <circle cx="164" cy="112" r="14" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <path d="M168 126 Q188 156 180 198" stroke="var(--text-primary)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M174 138 Q152 106 138 74" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M178 138 Q166 104 156 72" stroke="var(--text-primary)" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" />
            {/* 弓步前后腿 */}
            <path d="M180 198 L168 232 L168 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M180 198 L206 232 L214 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* 展开气脉弧线 */}
            <path d="M120 190 Q116 118 148 70" stroke={breathColor} strokeWidth="1.8" fill="none" strokeDasharray="5 4" markerEnd="url(#moveArrow)" />
            <text x="114" y="138" textAnchor="end" fontSize="11" fill={breathColor}>
              展胸
            </text>
          </g>
        );
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3">
      <svg
        viewBox="0 0 360 320"
        className="mx-auto block h-auto w-full max-w-[360px]"
        role="img"
        aria-label="动功导引身形与呼吸示意图"
      >
        <defs>
          <marker
            id="moveArrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill={breathColor} />
          </marker>
          <marker
            id="moveArrowAmber"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent-amber)" />
          </marker>
        </defs>

        {/* 背景同心圆韵 */}
        <circle cx="180" cy="158" r="118" fill="var(--bg-surface)" opacity="0.65" />
        <circle
          cx="180"
          cy="158"
          r="98"
          fill="none"
          stroke="var(--border-color)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* 地面水平线 */}
        <line
          x1="70"
          y1="266"
          x2="290"
          y2="266"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* 身体中脉参考虚线 */}
        <line
          x1="180"
          y1="88"
          x2="180"
          y2="264"
          stroke={breathColor}
          strokeWidth="1"
          strokeDasharray="3 5"
          opacity="0.35"
        />

        {/* 当前步骤徽标 */}
        <rect
          x="16"
          y="16"
          width="66"
          height="24"
          rx="12"
          fill="var(--bg-surface)"
          stroke="var(--border-color)"
        />
        <text
          x="49"
          y="32"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="var(--text-secondary)"
        >
          第 {stepNumber} 步
        </text>

        {/* 右上呼吸提示 */}
        <rect
          x="270"
          y="16"
          width="74"
          height="24"
          rx="12"
          fill={breathColor}
          fillOpacity="0.16"
        />
        <text
          x="307"
          y="32"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={breathColor}
        >
          {breath}
        </text>

        {renderPose()}

        {/* 底部图例，独立留白零重叠 */}
        <text x="180" y="294" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          实线：筋骨身形　·　虚线箭头：呼吸与气机导引方向
        </text>
      </svg>
    </div>
  );
};

export const MovementGuide: React.FC = () => {
  const { addPracticeLog } = usePractice();
  const [searchParams] = useSearchParams();

  const initialMoveId = useMemo(() => {
    const param = searchParams.get('move');
    if (param && MOVEMENT_PRACTICES.some((p) => p.id === param)) return param;
    return MOVEMENT_PRACTICES[0]?.id ?? '';
  }, [searchParams]);

  const initialRoutineId = useMemo<RoutineId>(() => {
    const param = searchParams.get('move');
    if (param && !BADUANJIN_IDS.includes(param) && MOVEMENT_PRACTICES.some((p) => p.id === param)) {
      return 'single';
    }
    return 'baduanjin-4';
  }, [searchParams]);

  const [routineId, setRoutineId] = useState<RoutineId>(initialRoutineId);
  const [selectedId, setSelectedId] = useState<string>(initialMoveId);
  const [stepIdx, setStepIdx] = useState(0);
  const [visualMode, setVisualMode] = useState<'flow' | 'svg'>('flow');

  // 实时节奏跟练与整套连播状态
  const [coachRunning, setCoachRunning] = useState(false);
  const [coachHasStarted, setCoachHasStarted] = useState(false);
  const [coachFinished, setCoachFinished] = useState(false);
  const [paceSeconds, setPaceSeconds] = useState<number>(10);
  const [stepElapsedSec, setStepElapsedSec] = useState(0);
  const [transitionSecRemaining, setTransitionSecRemaining] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [fishEnabled, setFishEnabled] = useState(true);
  const [coachLogged, setCoachLogged] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const coachTimerRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);
  const stepElapsedRef = useRef(0);
  const transitionRef = useRef(0);
  const selectedIdRef = useRef(selectedId);
  const routineQueueRef = useRef<string[]>([]);
  const voiceRef = useRef(voiceEnabled);
  const fishRef = useRef(fishEnabled);

  const activeRoutine = useMemo(
    () => MOVEMENT_ROUTINES.find((r) => r.id === routineId) ?? MOVEMENT_ROUTINES[0],
    [routineId],
  );

  const routineQueueIds = useMemo(
    () => (routineId === 'single' ? [selectedId] : activeRoutine.moveIds),
    [activeRoutine.moveIds, routineId, selectedId],
  );

  useEffect(() => {
    voiceRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    fishRef.current = fishEnabled;
  }, [fishEnabled]);

  useEffect(() => {
    stepIdxRef.current = stepIdx;
  }, [stepIdx]);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    routineQueueRef.current = routineQueueIds;
  }, [routineQueueIds]);

  const practice = useMemo(
    () => MOVEMENT_PRACTICES.find((p) => p.id === selectedId) ?? MOVEMENT_PRACTICES[0],
    [selectedId],
  );

  const demo = FLOW_MOVE_DEMOS[practice?.id ?? ''];

  // 视频播放与自动跟练暂停/恢复联动（非跟练浏览态保持自动慢循环预览）
  useEffect(() => {
    const el = videoRef.current;
    if (!el || visualMode !== 'flow') return;
    if (coachHasStarted && !coachRunning && !coachFinished) {
      el.pause();
    } else {
      void el.play().catch(() => {
        // 静音自动播放被浏览器拦截时保持海报静帧
      });
    }
  }, [coachFinished, coachHasStarted, coachRunning, demo?.mp4, visualMode]);

  const stopCoachTimer = useCallback(() => {
    if (coachTimerRef.current !== null) {
      window.clearInterval(coachTimerRef.current);
      coachTimerRef.current = null;
    }
  }, []);

  const announceStep = useCallback(
    (targetPractice: MovementPractice | undefined, stepIndex: number) => {
      const step = targetPractice?.steps[stepIndex];
      if (!targetPractice || !step) return;
      if (fishRef.current) {
        playWoodenFish({ pitch: 500, volume: 0.22 });
      }
      if (voiceRef.current) {
        const moveKey = getMoveShortKey(targetPractice.id);
        speakMovementVoice(
          `mv::mv-${moveKey}-${step.step}`,
          `第 ${step.step} 步，${step.title}。${step.breath}。${step.postureCue}`,
        );
      }
    },
    [],
  );

  const announceTransition = useCallback((nextPractice: MovementPractice) => {
    if (fishRef.current) {
      playWoodenFish({ pitch: 440, volume: 0.26 });
    }
    if (voiceRef.current) {
      const moveKey = getMoveShortKey(nextPractice.id);
      speakMovementVoice(`mv::mv-trans-${moveKey}`, getTransitionCueText(nextPractice));
    }
  }, []);

  const resetCoach = useCallback(
    (resetToQueueStart = false) => {
      stopCoachTimer();
      cancelSpeechSafely();
      setCoachRunning(false);
      setCoachHasStarted(false);
      setCoachFinished(false);
      setCoachLogged(false);
      setStepIdx(0);
      stepIdxRef.current = 0;
      setStepElapsedSec(0);
      stepElapsedRef.current = 0;
      setTransitionSecRemaining(0);
      transitionRef.current = 0;
      if (resetToQueueStart && routineQueueRef.current.length > 0) {
        const firstId = routineQueueRef.current[0];
        selectedIdRef.current = firstId;
        setSelectedId(firstId);
      }
    },
    [stopCoachTimer],
  );

  // 卸载时清理定时器与语音播报
  useEffect(() => {
    return () => {
      stopCoachTimer();
      cancelSpeechSafely();
    };
  }, [stopCoachTimer]);

  // 跟练与整套连续播放主计时循环
  useEffect(() => {
    if (!coachRunning) {
      stopCoachTimer();
      return;
    }

    coachTimerRef.current = window.setInterval(() => {
      // 1) 换式 3 秒过渡倒计时
      if (transitionRef.current > 0) {
        const nextTrans = Math.round((transitionRef.current - 0.1) * 10) / 10;
        if (nextTrans > 0) {
          transitionRef.current = nextTrans;
          setTransitionSecRemaining(nextTrans);
          return;
        }
        // 换式过渡结束，进入当前新招式第 1 步
        transitionRef.current = 0;
        setTransitionSecRemaining(0);
        stepIdxRef.current = 0;
        setStepIdx(0);
        stepElapsedRef.current = 0;
        setStepElapsedSec(0);
        const curPractice = MOVEMENT_PRACTICES.find((p) => p.id === selectedIdRef.current);
        announceStep(curPractice, 0);
        return;
      }

      const curPractice = MOVEMENT_PRACTICES.find((p) => p.id === selectedIdRef.current);
      if (!curPractice || curPractice.steps.length === 0) return;

      // 2) 当前步骤计时推进
      const nextElapsed = Math.round((stepElapsedRef.current + 0.1) * 10) / 10;
      if (nextElapsed < paceSeconds) {
        stepElapsedRef.current = nextElapsed;
        setStepElapsedSec(nextElapsed);
        return;
      }

      // 3) 进入本式下一步
      const nextStepIdx = stepIdxRef.current + 1;
      if (nextStepIdx < curPractice.steps.length) {
        stepIdxRef.current = nextStepIdx;
        setStepIdx(nextStepIdx);
        stepElapsedRef.current = 0;
        setStepElapsedSec(0);
        announceStep(curPractice, nextStepIdx);
        return;
      }

      // 4) 本式结束，检查套路队列中是否还有下一式
      const queue = routineQueueRef.current;
      const curQueueIdx = queue.indexOf(selectedIdRef.current);
      const hasNextMove = curQueueIdx >= 0 && curQueueIdx + 1 < queue.length;

      if (hasNextMove) {
        const nextMoveId = queue[curQueueIdx + 1];
        const nextPractice = MOVEMENT_PRACTICES.find((p) => p.id === nextMoveId);
        if (nextPractice) {
          selectedIdRef.current = nextMoveId;
          setSelectedId(nextMoveId);
          stepIdxRef.current = 0;
          setStepIdx(0);
          stepElapsedRef.current = 0;
          setStepElapsedSec(0);
          transitionRef.current = TRANSITION_SECONDS;
          setTransitionSecRemaining(TRANSITION_SECONDS);
          announceTransition(nextPractice);
          return;
        }
      }

      // 5) 全套 / 单式圆满收功
      stopCoachTimer();
      stepElapsedRef.current = paceSeconds;
      setStepElapsedSec(paceSeconds);
      transitionRef.current = 0;
      setTransitionSecRemaining(0);
      setCoachRunning(false);
      setCoachFinished(true);
      playSingingBowl({ pitch: 220, duration: 5.2, volume: 0.26 });
      if (voiceRef.current) {
        if (queue.length > 1) {
          speakMovementVoice(
            'mv::mv-done-routine',
            '整套动功导引圆满收功，请缓收双掌归于丹田，静立片刻，感受周身温润通达。',
          );
        } else {
          speakMovementVoice(
            'mv::mv-done-single',
            '本式动功圆满收功，请缓收双掌，静立片刻。',
          );
        }
      }
    }, 100);

    return stopCoachTimer;
  }, [announceStep, announceTransition, coachRunning, paceSeconds, stopCoachTimer]);

  if (!practice) return null;

  const isRoutineMode = routineId !== 'single';
  const currentQueueIdx = Math.max(0, routineQueueIds.indexOf(practice.id));
  const currentStep = practice.steps[Math.min(stepIdx, practice.steps.length - 1)] ?? practice.steps[0];
  const badgeStyle = BREATH_BADGE[currentStep.breath] ?? BREATH_BADGE['自然呼吸'];

  // 总时长与总进度计算（含换式 3 秒衔接）
  const perMoveSeconds = (moveId: string) => {
    const p = MOVEMENT_PRACTICES.find((m) => m.id === moveId);
    return (p?.steps.length ?? 4) * paceSeconds;
  };
  const routineTotalSec = routineQueueIds.reduce(
    (sum, id, idx) => sum + perMoveSeconds(id) + (idx > 0 ? TRANSITION_SECONDS : 0),
    0,
  );
  const completedBeforeCurrentMoveSec = routineQueueIds
    .slice(0, currentQueueIdx)
    .reduce((sum, id, idx) => sum + perMoveSeconds(id) + (idx > 0 ? TRANSITION_SECONDS : 0), 0);
  const transitionElapsedForCurrent =
    currentQueueIdx > 0 ? Math.max(0, TRANSITION_SECONDS - transitionSecRemaining) : 0;
  const completedSec = coachFinished
    ? routineTotalSec
    : Math.min(
        routineTotalSec,
        completedBeforeCurrentMoveSec +
          transitionElapsedForCurrent +
          (transitionSecRemaining > 0 ? 0 : stepIdx * paceSeconds + stepElapsedSec),
      );
  const routineProgressPct = routineTotalSec > 0 ? Math.min(100, (completedSec / routineTotalSec) * 100) : 0;
  const stepProgress = Math.min(1, stepElapsedSec / Math.max(1, paceSeconds));
  const stepRemainingSec = Math.max(0, Math.ceil(paceSeconds - stepElapsedSec));
  const totalRemainingSec = Math.max(0, Math.ceil(routineTotalSec - completedSec));

  const handleSelectRoutine = (nextRoutineId: RoutineId) => {
    if (nextRoutineId === routineId) return;
    stopCoachTimer();
    cancelSpeechSafely();
    setRoutineId(nextRoutineId);
    setCoachRunning(false);
    setCoachHasStarted(false);
    setCoachFinished(false);
    setCoachLogged(false);
    setStepIdx(0);
    stepIdxRef.current = 0;
    setStepElapsedSec(0);
    stepElapsedRef.current = 0;
    setTransitionSecRemaining(0);
    transitionRef.current = 0;

    if (nextRoutineId !== 'single') {
      const targetDef = MOVEMENT_ROUTINES.find((r) => r.id === nextRoutineId);
      if (targetDef && !targetDef.moveIds.includes(selectedId)) {
        const firstId = targetDef.moveIds[0];
        selectedIdRef.current = firstId;
        setSelectedId(firstId);
      }
    }
  };

  const handleSelectPractice = (id: string) => {
    const keepRunning = coachRunning && isRoutineMode && routineQueueIds.includes(id);
    if (keepRunning) {
      selectedIdRef.current = id;
      setSelectedId(id);
      stepIdxRef.current = 0;
      setStepIdx(0);
      stepElapsedRef.current = 0;
      setStepElapsedSec(0);
      transitionRef.current = 0;
      setTransitionSecRemaining(0);
      setCoachFinished(false);
      setCoachLogged(false);
      const nextP = MOVEMENT_PRACTICES.find((p) => p.id === id);
      announceStep(nextP, 0);
      return;
    }

    stopCoachTimer();
    cancelSpeechSafely();
    setCoachRunning(false);
    setCoachHasStarted(false);
    setCoachFinished(false);
    setCoachLogged(false);
    setStepIdx(0);
    stepIdxRef.current = 0;
    setStepElapsedSec(0);
    stepElapsedRef.current = 0;
    setTransitionSecRemaining(0);
    transitionRef.current = 0;
    selectedIdRef.current = id;
    setSelectedId(id);

    // 在连播模式下若点选了队列外的动作，自动切换至单式精练避免错位
    if (isRoutineMode && !activeRoutine.moveIds.includes(id)) {
      setRoutineId('single');
    }
  };

  const handleToggleCoach = () => {
    if (coachRunning) {
      setCoachRunning(false);
      cancelSpeechSafely();
      return;
    }
    if (coachFinished) {
      const startId = isRoutineMode ? routineQueueIds[0] : selectedId;
      const startPractice = MOVEMENT_PRACTICES.find((p) => p.id === startId);
      selectedIdRef.current = startId;
      setSelectedId(startId);
      setCoachFinished(false);
      setCoachLogged(false);
      setCoachHasStarted(true);
      setStepIdx(0);
      stepIdxRef.current = 0;
      setStepElapsedSec(0);
      stepElapsedRef.current = 0;
      setTransitionSecRemaining(0);
      transitionRef.current = 0;
      setCoachRunning(true);
      announceStep(startPractice, 0);
      return;
    }
    setCoachHasStarted(true);
    setCoachRunning(true);
    if (transitionRef.current <= 0 && stepElapsedRef.current === 0) {
      announceStep(practice, stepIdxRef.current);
    }
  };

  const handleManualStep = (nextIdx: number) => {
    const bounded = Math.max(0, Math.min(practice.steps.length - 1, nextIdx));
    setStepIdx(bounded);
    stepIdxRef.current = bounded;
    setStepElapsedSec(0);
    stepElapsedRef.current = 0;
    setTransitionSecRemaining(0);
    transitionRef.current = 0;
    setCoachFinished(false);
    setCoachLogged(false);
    if (coachRunning) {
      announceStep(practice, bounded);
    }
  };

  const handleChangePace = (seconds: number) => {
    setPaceSeconds(seconds);
    setStepElapsedSec(0);
    stepElapsedRef.current = 0;
    if (coachFinished) {
      setCoachFinished(false);
      setCoachLogged(false);
    }
  };

  const handleLogCoachPractice = () => {
    if (coachLogged) return;
    addPracticeLog({
      type: 'contemplation',
      durationMinutes: Math.max(1, Math.round(routineTotalSec / 60)),
      traditionId: practice.traditionId,
      note: isRoutineMode ? `动功整套连播：${activeRoutine.label}` : `动功跟练：${practice.name}`,
    });
    setCoachLogged(true);
  };

  return (
    <div className="space-y-5">
      {/* 6 套动功切换条 */}
      <div className="card-editorial rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h2 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              动功导引 · 同师示范 × 整套连播 × 呼吸口令
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              全部 6 套导引均由同一位静修堂导师真人示范，支持八段锦四式或全套六式无缝连续跟练。
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">
            <Sparkles className="h-3 w-3 text-[var(--accent-jade)]" /> 6/6 同师真人示范
          </span>
        </div>

        <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {MOVEMENT_PRACTICES.map((item) => {
            const active = item.id === practice.id;
            const inQueue = isRoutineMode && routineQueueIds.includes(item.id);
            const queueOrder = inQueue ? routineQueueIds.indexOf(item.id) + 1 : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPractice(item.id)}
                className={`relative rounded-2xl border px-3 py-2.5 text-left transition-all ${
                  active
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] shadow-sm'
                    : inQueue
                      ? 'border-[color-mix(in_srgb,var(--accent-jade)_32%,var(--border-color))] bg-[var(--bg-subtle)]/75 hover:bg-[var(--bg-elevated)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <p className="truncate text-[10px] font-medium text-[var(--text-muted)]">
                    {item.traditionLabel.split('·')[0].trim()}
                  </p>
                  {queueOrder !== null && (
                    <span
                      className={`inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                        active
                          ? 'bg-[var(--accent-jade)] text-white'
                          : 'bg-[color-mix(in_srgb,var(--accent-jade)_16%,transparent)] text-[var(--accent-jade)]'
                      }`}
                    >
                      {queueOrder}
                    </span>
                  )}
                </div>
                <p
                  className={`mt-0.5 truncate text-xs font-semibold ${
                    active ? 'text-[var(--accent-jade)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {item.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 套路连播与实时节奏教练控制栏 */}
      <div className="card-editorial rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3">
          {/* 第一行：套路模式切换 */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)]">
                <ListChecks className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 套路模式
              </span>
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
                {MOVEMENT_ROUTINES.map((r) => {
                  const active = r.id === routineId;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleSelectRoutine(r.id)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-jade)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              {activeRoutine.description}
            </span>
          </div>

          {/* 第二行：主控按钮、节奏与音效 */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleCoach}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-92"
              >
                {coachRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {coachRunning
                  ? isRoutineMode
                    ? '暂停连播'
                    : '暂停跟练'
                  : coachFinished
                    ? isRoutineMode
                      ? '再练一整套'
                      : '再练一轮'
                    : isRoutineMode
                      ? '开始整套连播'
                      : '开始自动跟练'}
              </button>
              <button
                type="button"
                onClick={() => resetCoach(isRoutineMode)}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> 重置
              </button>
              <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">
                {isRoutineMode
                  ? `全套共 ${routineQueueIds.length} 式 · 约 ${formatDurationMMSS(routineTotalSec)}`
                  : `一轮约 ${routineTotalSec} 秒（${practice.steps.length} 步）`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* 单步节奏切换 */}
              <div className="flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1">
                {PACE_OPTIONS.map((opt) => {
                  const active = paceSeconds === opt.seconds;
                  return (
                    <button
                      key={opt.seconds}
                      type="button"
                      onClick={() => handleChangePace(opt.seconds)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-jade)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* 神经语音口令开关 */}
              <button
                type="button"
                onClick={() => {
                  setVoiceEnabled((v) => {
                    const next = !v;
                    if (!next) cancelSpeechSafely();
                    return next;
                  });
                }}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                  voiceEnabled
                    ? 'border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_12%,transparent)] text-[var(--accent-indigo)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {voiceEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                神经口令
              </button>

              {/* 换式木鱼轻敲开关 */}
              <button
                type="button"
                onClick={() => setFishEnabled((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-all ${
                  fishEnabled
                    ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_12%,transparent)] text-[var(--accent-amber)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {fishEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                换式木鱼
              </button>
            </div>
          </div>
        </div>

        {/* 整套连播队列胶囊（多式模式始终可见，方便一目了然与跳招） */}
        {isRoutineMode && (
          <div className="mt-3.5 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/45 px-3 py-2.5">
            {routineQueueIds.map((id, idx) => {
              const p = MOVEMENT_PRACTICES.find((m) => m.id === id);
              if (!p) return null;
              const isDone = coachFinished || idx < currentQueueIdx;
              const isActive = !coachFinished && idx === currentQueueIdx;
              return (
                <React.Fragment key={id}>
                  <button
                    type="button"
                    onClick={() => handleSelectPractice(id)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                      isActive
                        ? 'border-[var(--accent-jade)] bg-[var(--accent-jade)] text-white shadow-xs'
                        : isDone
                          ? 'border-[color-mix(in_srgb,var(--accent-jade)_35%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-jade)_12%,transparent)] text-[var(--accent-jade)]'
                          : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                    ) : (
                      <span className="text-[10px] opacity-80">{idx + 1}.</span>
                    )}
                    <span className="whitespace-nowrap">{p.name}</span>
                  </button>
                  {idx < routineQueueIds.length - 1 && (
                    <ChevronRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {/* 运行进度条与换式过渡提示 */}
        {(coachRunning || coachHasStarted || stepElapsedSec > 0 || transitionSecRemaining > 0 || coachFinished) && (
          <div className="mt-3.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">
                  {coachFinished
                    ? isRoutineMode
                      ? `圆满收功 · 已连续完成全部 ${routineQueueIds.length} 式`
                      : `圆满收功 · 已完成全部 ${practice.steps.length} 步`
                    : transitionSecRemaining > 0
                      ? `换式衔接 · 准备进入「${practice.name}」`
                      : isRoutineMode
                        ? `第 ${currentQueueIdx + 1}/${routineQueueIds.length} 式 · ${practice.name}（第 ${stepIdx + 1}/${practice.steps.length} 步）`
                        : `第 ${stepIdx + 1} / ${practice.steps.length} 步 · ${currentStep.title}`}
                </span>
                {!coachFinished && transitionSecRemaining > 0 && (
                  <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-amber)_16%,transparent)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-amber)]">
                    {Math.ceil(transitionSecRemaining)}s 后起势
                  </span>
                )}
                {!coachFinished && transitionSecRemaining <= 0 && (
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
                  >
                    {getBreathCoachPrompt(currentStep.breath, stepProgress)}
                  </span>
                )}
              </div>
              <span className="font-mono text-[11px] font-semibold tabular-nums text-[var(--text-secondary)]">
                {coachFinished
                  ? `用时 ${formatDurationMMSS(routineTotalSec)}`
                  : transitionSecRemaining > 0
                    ? `衔接剩 ${Math.ceil(transitionSecRemaining)}s · 全套剩 ${formatDurationMMSS(totalRemainingSec)}`
                    : `本步剩 ${stepRemainingSec}s · ${isRoutineMode ? '全套' : '总'}剩 ${formatDurationMMSS(totalRemainingSec)}`}
              </span>
            </div>

            {/* 本步进度条 */}
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${
                    coachFinished
                      ? 100
                      : transitionSecRemaining > 0
                        ? Math.min(100, ((TRANSITION_SECONDS - transitionSecRemaining) / TRANSITION_SECONDS) * 100)
                        : Math.min(100, stepProgress * 100)
                  }%`,
                  backgroundColor: coachFinished
                    ? 'var(--accent-jade)'
                    : transitionSecRemaining > 0
                      ? 'var(--accent-amber)'
                      : badgeStyle.color,
                }}
              />
            </div>

            {/* 全套总进度细条 */}
            {isRoutineMode && (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="shrink-0 text-[10px] text-[var(--text-muted)]">全套总进度</span>
                <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--bg-surface)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-200"
                    style={{ width: `${routineProgressPct}%` }}
                  />
                </div>
                <span className="shrink-0 font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                  {Math.round(routineProgressPct)}%
                </span>
              </div>
            )}

            {coachFinished && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color-mix(in_srgb,var(--accent-jade)_32%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-jade)_10%,transparent)] px-3.5 py-2.5">
                <span className="text-xs text-[var(--text-secondary)]">
                  颂钵已鸣，缓收双掌归丹田。可将本次 {Math.max(1, Math.round(routineTotalSec / 60))} 分钟
                  {isRoutineMode ? `${activeRoutine.shortLabel}连播` : '动功跟练'}记入修学书房。
                </span>
                <button
                  type="button"
                  disabled={coachLogged}
                  onClick={handleLogCoachPractice}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-92 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {coachLogged ? '已写入实修打卡' : '写入实修打卡'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 主体：左同师真人示范/SVG，右分步演练 */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="card-editorial rounded-3xl p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                {practice.name}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{practice.subtitle}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
              <Clock className="h-3 w-3" /> {practice.durationHint}
            </span>
          </div>

          {demo ? (
            <div className="space-y-3">
              <div className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setVisualMode('flow')}
                  className={`rounded-lg px-3 py-1 transition ${
                    visualMode === 'flow'
                      ? 'bg-[var(--accent-jade)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  真人示范（同师）
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('svg')}
                  className={`rounded-lg px-3 py-1 transition ${
                    visualMode === 'svg'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  经络图解（SVG）
                </button>
              </div>

              {visualMode === 'flow' ? (
                <div className="relative overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]">
                  <video
                    ref={videoRef}
                    key={demo.mp4}
                    src={demo.mp4}
                    poster={demo.poster}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    className="aspect-[16/10] w-full object-cover"
                    aria-label={demo.label}
                  />
                  <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                    道枢同师示范
                  </div>
                  {transitionSecRemaining > 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 px-4 text-center text-white backdrop-blur-[2px]">
                      <span className="text-[11px] font-medium tracking-wider opacity-90">
                        换式衔接
                      </span>
                      <p className="mt-1 font-serif-editorial text-lg font-bold">
                        {practice.name}
                      </p>
                      <span className="mt-1.5 rounded-full bg-[var(--accent-jade)] px-3 py-0.5 text-xs font-semibold">
                        {Math.ceil(transitionSecRemaining)} 秒后起势
                      </span>
                    </div>
                  )}
                  <p className="px-3 py-2 text-center text-[11px] text-[var(--text-muted)]">
                    {demo.label} · 静音慢动循环（{coachHasStarted && !coachRunning && !coachFinished ? '已随跟练暂停' : '随切招自动切换'}）
                  </p>
                </div>
              ) : (
                <PoseIllustration
                  poseKey={practice.svgPoseKey}
                  breath={currentStep.breath}
                  stepNumber={currentStep.step}
                />
              )}
            </div>
          ) : (
            <PoseIllustration
              poseKey={practice.svgPoseKey}
              breath={currentStep.breath}
              stepNumber={currentStep.step}
            />
          )}
        </div>

        <div className="space-y-4 lg:col-span-7">
          {/* 分步演练卡片 */}
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {practice.steps.map((s, idx) => {
                  const isActive = idx === stepIdx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => handleManualStep(idx)}
                      className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[var(--accent-jade)] text-white shadow-sm'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {s.step}. {s.title}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => handleManualStep(stepIdx - 1)}
                  aria-label="上一步"
                  className="rounded-lg border border-[var(--border-color)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={stepIdx >= practice.steps.length - 1}
                  onClick={() => handleManualStep(stepIdx + 1)}
                  aria-label="下一步"
                  className="rounded-lg border border-[var(--border-color)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  第 {currentStep.step} 步 · {currentStep.title}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
                >
                  <Wind className="h-3 w-3" /> {currentStep.breath}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                  <h4 className="text-xs font-semibold text-[var(--text-primary)]">身形要领</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {currentStep.postureCue}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Compass className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 意守焦点
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {currentStep.focusPoint}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 机制与注意事项 */}
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold text-[var(--accent-jade)]">经络 / 脉轮通路</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {practice.meridianOrChakra}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[var(--accent-indigo)]">
                  筋膜力学与自主神经机制
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {practice.physiologyMechanism}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--accent-amber)_30%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-amber)_9%,transparent)] p-3.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">安全提示：</span>
                {practice.caution}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

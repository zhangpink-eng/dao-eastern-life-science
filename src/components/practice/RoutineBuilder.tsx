import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  notifyDaoShuLocalMutated,
  SYNC_HYDRATED_EVENT,
} from '../../services/cloudSync';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  FastForward,
  ListChecks,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Square,
  Timer,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  playSessionBell,
  playSingingBowl,
  playWoodenFish,
  SOUNDSCAPE_PRESETS,
  soundscapeEngine,
} from '../../services/soundEngine';
import { mapSoundscapePresetToBgm, naturalAudio } from '../../services/naturalAudio';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';
import { usePractice } from '../../context/PracticeContext';
import type { BreathPhaseType } from '../../types/cultivation';

const ROUTINES_STORAGE_KEY = 'daoshu_custom_routines_v1';

export type RoutineStepType = 'breathing' | 'meditation' | 'contemplation';

export interface RoutineStep {
  id: string;
  type: RoutineStepType;
  title: string;
  minutes: number;
  patternId?: string;
  soundscapePresetId: string; // 'none' | SOUNDSCAPE_PRESETS[i].id
  prompt: string;
}

export interface RitualRoutine {
  id: string;
  name: string;
  subtitle: string;
  isBuiltin?: boolean;
  steps: RoutineStep[];
}

function createStepId(): string {
  return `step_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function createRoutineId(): string {
  return `routine_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

const DEFAULT_ROUTINES: RitualRoutine[] = [
  {
    id: 'builtin-morning',
    name: '清晨醒神早课',
    subtitle: '调息唤醒 · 松风定心 · 《大学》定静观照',
    isBuiltin: true,
    steps: [
      {
        id: 'morning-s1',
        type: 'breathing',
        title: '4-4-6-2 瑜伽平衡调息',
        minutes: 3,
        patternId: 'breath-4462-yoga',
        soundscapePresetId: 'pine-stream',
        prompt: '端坐调直脊柱，跟随 4-4-6-2 节奏吸、住、呼、空，唤醒清醒而不亢奋的晨间精力。',
      },
      {
        id: 'morning-s2',
        type: 'meditation',
        title: '松风听溪静坐',
        minutes: 5,
        soundscapePresetId: 'pine-stream',
        prompt: '轻垂眼帘，伴随松涛与山涧声景安住鼻端呼吸，念头来去如云过空山，不追不拒。',
      },
      {
        id: 'morning-s3',
        type: 'contemplation',
        title: '《大学》定静观照',
        minutes: 2,
        soundscapePresetId: 'none',
        prompt: '默念：“知止而后有定，定而后能静，静而后能安，安而后能虑，虑而后能得。”为今日定下中正锚点。',
      },
    ],
  },
  {
    id: 'builtin-evening',
    name: '安神归根晚课',
    subtitle: '副交感降噪 · 雨夜观心 · 睡前返观内省',
    isBuiltin: true,
    steps: [
      {
        id: 'evening-s1',
        type: 'breathing',
        title: '4-7-8 副交感安神调息',
        minutes: 3,
        patternId: 'breath-478-science',
        soundscapePresetId: 'rainy-night',
        prompt: '舌尖轻抵上齿龈后，慢呼气如吹细烛，启动迷走神经刹车，柔和卸下白日紧绷。',
      },
      {
        id: 'evening-s2',
        type: 'meditation',
        title: '雨夜观心静坐',
        minutes: 7,
        soundscapePresetId: 'rainy-night',
        prompt: '在细雨打蕉与偶拨清琴中，逐段放松眉心、下颌、双肩与小腹，让浮气缓缓归根。',
      },
      {
        id: 'evening-s3',
        type: 'contemplation',
        title: '睡前返观内省',
        minutes: 2,
        soundscapePresetId: 'none',
        prompt: '轻问自己：“今日何事令心起波？此刻是否可以全部放下？”愿未竟之事留待明日，今夜安然归眠。',
      },
    ],
  },
];

function cloneDefaultRoutines(): RitualRoutine[] {
  return DEFAULT_ROUTINES.map((r) => ({
    ...r,
    steps: r.steps.map((s) => ({ ...s })),
  }));
}

function loadRoutines(): RitualRoutine[] {
  try {
    const raw = localStorage.getItem(ROUTINES_STORAGE_KEY);
    if (!raw) return cloneDefaultRoutines();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return cloneDefaultRoutines();
    const valid = parsed.filter((item): item is RitualRoutine => {
      if (!item || typeof item !== 'object') return false;
      const r = item as Partial<RitualRoutine>;
      return typeof r.id === 'string' && typeof r.name === 'string' && Array.isArray(r.steps) && r.steps.length > 0;
    });
    return valid.length > 0 ? valid : cloneDefaultRoutines();
  } catch {
    return cloneDefaultRoutines();
  }
}

function saveRoutines(routines: RitualRoutine[]): void {
  try {
    localStorage.setItem(ROUTINES_STORAGE_KEY, JSON.stringify(routines));
    notifyDaoShuLocalMutated();
  } catch {
    // ignore storage errors
  }
}

const STEP_TYPE_META: Record<
  RoutineStepType,
  { label: string; icon: React.FC<{ className?: string }>; accentVar: string }
> = {
  breathing: { label: '呼吸调息', icon: Wind, accentVar: '--accent-jade' },
  meditation: { label: '静坐声景', icon: Timer, accentVar: '--accent-indigo' },
  contemplation: { label: '观照一句', icon: Eye, accentVar: '--accent-amber' },
};

const PHASE_LABEL: Record<BreathPhaseType, string> = {
  inhale: '吸气',
  holdIn: '屏息',
  exhale: '呼气',
  holdOut: '留白',
};

function getSoundscapeLabel(presetId: string): string {
  if (presetId === 'none') return '静音纯粹';
  return SOUNDSCAPE_PRESETS.find((p) => p.id === presetId)?.name ?? presetId;
}

function getBreathPhaseAtSecond(patternId: string | undefined, elapsedSec: number) {
  const pattern = BREATHING_PATTERNS.find((p) => p.id === patternId) ?? BREATHING_PATTERNS[0];
  if (!pattern) return null;
  const totalCycle = pattern.phases.reduce((sum, ph) => sum + ph.seconds, 0);
  if (totalCycle <= 0) return null;
  let offset = elapsedSec % totalCycle;
  for (const ph of pattern.phases) {
    if (offset < ph.seconds) {
      return {
        patternName: pattern.name,
        phase: ph.phase,
        label: ph.label || PHASE_LABEL[ph.phase],
        remainSec: Math.max(1, ph.seconds - offset),
        cue: ph.cue,
      };
    }
    offset -= ph.seconds;
  }
  return null;
}

function getTotalMinutes(routine: RitualRoutine): number {
  return routine.steps.reduce((sum, s) => sum + Math.max(1, Math.round(s.minutes || 1)), 0);
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(safe / 60)).padStart(2, '0');
  const ss = String(safe % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const RoutineBuilder: React.FC = () => {
  const { addPracticeLog } = usePractice();
  const [routines, setRoutines] = useState<RitualRoutine[]>(() => loadRoutines());

  useEffect(() => {
    const onHydrated = () => setRoutines(loadRoutines());
    window.addEventListener(SYNC_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(SYNC_HYDRATED_EVENT, onHydrated);
  }, []);
  const [selectedId, setSelectedId] = useState<string>(() => loadRoutines()[0]?.id ?? DEFAULT_ROUTINES[0].id);

  // 执行器状态
  const [mode, setMode] = useState<'edit' | 'run' | 'done'>('edit');
  const [stepIndex, setStepIndex] = useState(0);
  const [stepRemainingSec, setStepRemainingSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 10>(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [logged, setLogged] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);

  const activeRoutine = useMemo(
    () => routines.find((r) => r.id === selectedId) ?? routines[0],
    [routines, selectedId],
  );

  // 持久化
  useEffect(() => {
    saveRoutines(routines);
  }, [routines]);

  // 组件卸载时彻底停止声景（由下方 cleanup effect 统一清理）

  // 应用当前步骤声景
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const pendingAdvanceRef = useRef<number | null>(null);

  const clearPendingAdvance = () => {
    if (pendingAdvanceRef.current !== null) {
      window.clearTimeout(pendingAdvanceRef.current);
      pendingAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPendingAdvance();
      soundscapeEngine.stopAll();
      naturalAudio.pauseBgm();
    };
  }, []);

  const applyStepAudio = (step: RoutineStep | undefined, isFirst: boolean) => {
    soundscapeEngine.stopAll();
    if (!step || !soundEnabledRef.current) {
      naturalAudio.pauseBgm();
      return;
    }

    if (step.soundscapePresetId && step.soundscapePresetId !== 'none') {
      void naturalAudio.playBgm(mapSoundscapePresetToBgm(step.soundscapePresetId));
    } else {
      naturalAudio.pauseBgm();
    }

    if (isFirst) {
      playSingingBowl({ pitch: 220, duration: 4.5, volume: 0.28 });
    } else if (step.type === 'breathing') {
      playWoodenFish({ pitch: 520, volume: 0.25 });
    } else {
      playSingingBowl({ pitch: 261.63, duration: 4.0, volume: 0.24 });
    }
  };

  // 启动仪式
  const startRitual = () => {
    if (!activeRoutine || activeRoutine.steps.length === 0) return;
    clearPendingAdvance();
    const first = activeRoutine.steps[0];
    setMode('run');
    setStepIndex(0);
    setStepRemainingSec(Math.max(1, Math.round(first.minutes)) * 60);
    setPaused(false);
    setLogged(false);
    applyStepAudio(first, true);
  };

  // 停止退出
  const stopRitual = () => {
    clearPendingAdvance();
    soundscapeEngine.stopAll();
    naturalAudio.pauseBgm();
    setPaused(false);
    setMode('edit');
  };

  // 切换至指定步骤或完成
  const advanceToNextStep = () => {
    clearPendingAdvance();
    if (!activeRoutine) return;
    const nextIdx = stepIndex + 1;
    if (nextIdx >= activeRoutine.steps.length) {
      soundscapeEngine.stopAll();
      naturalAudio.pauseBgm();
      if (soundEnabledRef.current) {
        playSessionBell('end', 0.3);
      }
      setPaused(false);
      setMode('done');
      return;
    }
    const nextStep = activeRoutine.steps[nextIdx];
    setStepIndex(nextIdx);
    setStepRemainingSec(Math.max(1, Math.round(nextStep.minutes)) * 60);
    applyStepAudio(nextStep, false);
  };

  const advanceRef = useRef(advanceToNextStep);
  advanceRef.current = advanceToNextStep;

  // 倒计时核心（支持 1x 实修 / 10x 快速演示）
  useEffect(() => {
    if (mode !== 'run' || paused) return;
    const tickMs = speedMultiplier === 10 ? 100 : 1000;
    const timer = window.setInterval(() => {
      setStepRemainingSec((prev) => {
        if (prev <= 1) {
          clearPendingAdvance();
          pendingAdvanceRef.current = window.setTimeout(() => {
            pendingAdvanceRef.current = null;
            advanceRef.current();
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [mode, paused, speedMultiplier, stepIndex]);

  // 开关声音时实时同步声景
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (mode === 'run') {
      if (!next) {
        soundscapeEngine.stopAll();
        naturalAudio.pauseBgm();
      } else {
        const curStep = activeRoutine?.steps[stepIndex];
        if (curStep && curStep.soundscapePresetId !== 'none') {
          void naturalAudio.playBgm(mapSoundscapePresetToBgm(curStep.soundscapePresetId));
        }
      }
    }
  };

  // --- 编辑操作 ---
  const updateRoutine = (id: string, updater: (r: RitualRoutine) => RitualRoutine) => {
    setRoutines((prev) => prev.map((r) => (r.id === id ? updater(r) : r)));
  };

  const handleCreateRoutine = () => {
    const newRoutine: RitualRoutine = {
      id: createRoutineId(),
      name: `自定义仪式 ${routines.length + 1}`,
      subtitle: '自由编排 · 调息 · 静坐 · 观照',
      steps: [
        {
          id: createStepId(),
          type: 'breathing',
          title: '安般念数息调息',
          minutes: 3,
          patternId: 'breath-4262-buddhism',
          soundscapePresetId: 'deep-alpha',
          prompt: '轻柔数息，令散乱心意归于安定。',
        },
        {
          id: createStepId(),
          type: 'meditation',
          title: '松静深潜静坐',
          minutes: 5,
          soundscapePresetId: 'deep-alpha',
          prompt: '安住呼吸起伏与身躯重量，感受当下的澄明。',
        },
      ],
    };
    setRoutines((prev) => [...prev, newRoutine]);
    setSelectedId(newRoutine.id);
    setMode('edit');
  };

  const handleDeleteRoutine = (id: string) => {
    if (routines.length <= 1) return;
    const nextList = routines.filter((r) => r.id !== id);
    setRoutines(nextList);
    if (selectedId === id) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleRestoreDefaults = () => {
    if (!confirmRestore) {
      setConfirmRestore(true);
      return;
    }
    const defaults = cloneDefaultRoutines();
    setRoutines(defaults);
    setSelectedId(defaults[0].id);
    setConfirmRestore(false);
    setMode('edit');
  };

  const handleAddStep = (type: RoutineStepType) => {
    if (!activeRoutine) return;
    const newStep: RoutineStep =
      type === 'breathing'
        ? {
            id: createStepId(),
            type: 'breathing',
            title: '箱式稳心呼吸',
            minutes: 3,
            patternId: 'breath-4444-confucianism',
            soundscapePresetId: 'pine-stream',
            prompt: '四段等长呼吸，重建中正平衡的身心节律。',
          }
        : type === 'meditation'
          ? {
              id: createStepId(),
              type: 'meditation',
              title: '声景静坐止观',
              minutes: 5,
              soundscapePresetId: 'rainy-night',
              prompt: '放下评判，如实观照呼吸与身体感受的细微流动。',
            }
          : {
              id: createStepId(),
              type: 'contemplation',
              title: '日常观照一句',
              minutes: 2,
              soundscapePresetId: 'none',
              prompt: '轻念一句触动你的经典法语，静思它如何映照今日行事。',
            };
    updateRoutine(activeRoutine.id, (r) => ({ ...r, steps: [...r.steps, newStep] }));
  };

  const handleUpdateStep = (stepId: string, patch: Partial<RoutineStep>) => {
    if (!activeRoutine) return;
    updateRoutine(activeRoutine.id, (r) => ({
      ...r,
      steps: r.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
    }));
  };

  const handleMoveStep = (index: number, delta: -1 | 1) => {
    if (!activeRoutine) return;
    const target = index + delta;
    if (target < 0 || target >= activeRoutine.steps.length) return;
    updateRoutine(activeRoutine.id, (r) => {
      const nextSteps = [...r.steps];
      const [moved] = nextSteps.splice(index, 1);
      nextSteps.splice(target, 0, moved);
      return { ...r, steps: nextSteps };
    });
  };

  const handleDeleteStep = (stepId: string) => {
    if (!activeRoutine || activeRoutine.steps.length <= 1) return;
    updateRoutine(activeRoutine.id, (r) => ({
      ...r,
      steps: r.steps.filter((s) => s.id !== stepId),
    }));
  };

  const handleSavePracticeLog = () => {
    if (!activeRoutine || logged) return;
    const totalMins = getTotalMinutes(activeRoutine);
    addPracticeLog({
      type: 'meditation',
      durationMinutes: totalMins,
      note: `早晚课仪式：${activeRoutine.name}（${activeRoutine.steps.length} 步 · ${totalMins} 分钟）`,
    });
    setLogged(true);
  };

  const totalMinutes = activeRoutine ? getTotalMinutes(activeRoutine) : 0;

  // --- 执行模式视图 ---
  if (mode === 'run' && activeRoutine) {
    const currentStep = activeRoutine.steps[stepIndex];
    const stepTotalSec = Math.max(1, Math.round((currentStep?.minutes ?? 1) * 60));
    const stepElapsedSec = Math.max(0, stepTotalSec - stepRemainingSec);
    const stepPct = Math.min(100, (stepElapsedSec / stepTotalSec) * 100);
    const meta = STEP_TYPE_META[currentStep.type];
    const StepIcon = meta.icon;
    const breathState =
      currentStep.type === 'breathing'
        ? getBreathPhaseAtSecond(currentStep.patternId, stepElapsedSec)
        : null;

    return (
      <section className="space-y-5">
        <div
          className="card-editorial space-y-6 rounded-3xl p-6 sm:p-8"
          style={{ borderTop: `3px solid var(${meta.accentVar})` }}
        >
          {/* 顶部栏：仪式名 + 速率切换 + 声音 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                仪式进行中 · 第 {stepIndex + 1} / {activeRoutine.steps.length} 步
              </div>
              <h2 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                {activeRoutine.name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-0.5 text-[11px] font-semibold"
                role="group"
                aria-label="播放速率切换"
              >
                <button
                  type="button"
                  onClick={() => setSpeedMultiplier(1)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    speedMultiplier === 1
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  1x 实修
                </button>
                <button
                  type="button"
                  onClick={() => setSpeedMultiplier(10)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition ${
                    speedMultiplier === 10
                      ? 'bg-[var(--accent-amber)] text-white shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <FastForward className="h-3 w-3" />
                  10x 快速演示
                </button>
              </div>

              <button
                type="button"
                onClick={handleToggleSound}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
                    声景开
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    已静音
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 全部步骤流水线进度条 */}
          <div className="space-y-2">
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${activeRoutine.steps.length}, minmax(0, 1fr))` }}>
              {activeRoutine.steps.map((s, idx) => {
                const isDone = idx < stepIndex;
                const isCur = idx === stepIndex;
                const fillPct = isDone ? 100 : isCur ? stepPct : 0;
                const sMeta = STEP_TYPE_META[s.type];
                return (
                  <div key={s.id} className="min-w-0 space-y-1">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full transition-all duration-150"
                        style={{
                          width: `${fillPct}%`,
                          backgroundColor: `var(${sMeta.accentVar})`,
                        }}
                      />
                    </div>
                    <div
                      className={`truncate text-[11px] ${
                        isCur
                          ? 'font-semibold text-[var(--text-primary)]'
                          : isDone
                            ? 'text-[var(--accent-jade)]'
                            : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {idx + 1}. {s.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 当前步骤大号倒计时与引导 */}
          <div className="subtle-surface mx-auto max-w-xl rounded-3xl p-6 text-center sm:p-8">
            <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold" style={{
              backgroundColor: `color-mix(in srgb, var(${meta.accentVar}) 14%, transparent)`,
              color: `var(${meta.accentVar})`,
            }}>
              <StepIcon className="h-3.5 w-3.5" />
              {meta.label} · 声景：{getSoundscapeLabel(currentStep.soundscapePresetId)}
            </div>

            <h3 className="mt-3 font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              {currentStep.title}
            </h3>

            <div className="mt-4 font-mono text-6xl font-bold tracking-wider text-[var(--text-primary)] tabular-nums sm:text-7xl">
              {formatClock(stepRemainingSec)}
            </div>

            {breathState && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--accent-jade)_35%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-4 py-1.5 text-sm font-semibold text-[var(--accent-jade)]">
                <span>{breathState.label}</span>
                <span className="font-mono">{breathState.remainSec}s</span>
              </div>
            )}

            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              {breathState ? breathState.cue : currentStep.prompt}
            </p>
          </div>

          {/* 操控按钮 */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              {paused ? '继续仪式' : '暂停'}
            </button>
            <button
              type="button"
              onClick={advanceToNextStep}
              className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:brightness-95"
            >
              <SkipForward className="h-4 w-4" />
              {stepIndex + 1 >= activeRoutine.steps.length ? '直接收功' : '跳过至下一步'}
            </button>
            <button
              type="button"
              onClick={stopRitual}
              className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] px-5 py-3 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent-cinnabar)]"
            >
              <Square className="h-3.5 w-3.5" />
              停止退出
            </button>
          </div>
        </div>
      </section>
    );
  }

  // --- 完成祝贺视图 ---
  if (mode === 'done' && activeRoutine) {
    return (
      <section className="card-editorial rounded-3xl p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-serif-editorial text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
          仪式圆满 · {activeRoutine.name}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          已连贯完成 {activeRoutine.steps.length} 个实修步骤，总时长 {totalMinutes} 分钟。缓步起身，留住这一刻身心的澄明与安稳。
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {logged ? (
            <span className="inline-flex items-center gap-2 rounded-2xl bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-5 py-3 text-sm font-semibold text-[var(--accent-jade)]">
              <CheckCircle2 className="h-4 w-4" />
              已写入修学书房打卡（+{totalMinutes} 分钟）
            </span>
          ) : (
            <button
              type="button"
              onClick={handleSavePracticeLog}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <CheckCircle2 className="h-4 w-4" />
              仪式圆满，一键写入修学书房打卡
            </button>
          )}
          <button
            type="button"
            onClick={() => setMode('edit')}
            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-5 py-3 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            返回编排视图
          </button>
        </div>
      </section>
    );
  }

  // --- 编辑与模板选择视图 ---
  return (
    <section className="space-y-5">
      {/* 顶部栏：选择仪式模板 / 新建 / 恢复默认 */}
      <div className="card-editorial space-y-4 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
              <ListChecks className="h-4 w-4" /> 自定义早晚课仪式编排器
            </div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              将调息、声景静坐与观照串成一套日常仪式
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              支持自由增删步骤、调整时长与声景，点击「开启本套仪式」即可自动切换步骤与颂钵提示音。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCreateRoutine}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:brightness-95"
            >
              <Plus className="h-3.5 w-3.5" />
              新建仪式
            </button>
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmRestore ? '再次点击恢复默认' : '恢复默认模板'}
            </button>
          </div>
        </div>

        {/* 仪式模板卡片列表 */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {routines.map((r) => {
            const selected = r.id === activeRoutine?.id;
            const mins = getTotalMinutes(r);
            return (
              <div
                key={r.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedId(r.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(r.id);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selected
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] shadow-sm'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)] hover:border-[var(--accent-jade)]/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                      {r.name}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                      {r.subtitle}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-jade)]">
                    {mins} 分钟
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span>{r.steps.length} 个连贯步骤</span>
                  {routines.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteRoutine(r.id);
                      }}
                      aria-label={`删除仪式 ${r.name}`}
                      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--accent-cinnabar)]"
                    >
                      <Trash2 className="h-3 w-3" /> 删除
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 当前仪式编排器 */}
      {activeRoutine && (
        <div className="card-editorial space-y-5 rounded-3xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-color)] pb-4">
            <div className="min-w-[220px] flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={activeRoutine.name}
                  onChange={(e) =>
                    updateRoutine(activeRoutine.id, (r) => ({ ...r, name: e.target.value }))
                  }
                  aria-label="仪式名称"
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1.5 font-serif-editorial text-lg font-bold text-[var(--text-primary)] focus:border-[var(--accent-jade)] focus:outline-none"
                />
                <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_12%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--accent-jade)]">
                  总计 {totalMinutes} 分钟
                </span>
              </div>
              <input
                type="text"
                value={activeRoutine.subtitle}
                onChange={(e) =>
                  updateRoutine(activeRoutine.id, (r) => ({ ...r, subtitle: e.target.value }))
                }
                aria-label="仪式副标题"
                placeholder="填写仪式意图或适用时段"
                className="w-full max-w-md rounded-xl border border-transparent bg-[var(--bg-subtle)] px-3 py-1 text-xs text-[var(--text-secondary)] focus:border-[var(--border-color)] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={startRitual}
              className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
            >
              <Play className="h-4 w-4" />
              开启本套仪式（{totalMinutes} 分钟）
            </button>
          </div>

          {/* 步骤列表 */}
          <div className="space-y-3">
            {activeRoutine.steps.map((step, idx) => {
              const sMeta = STEP_TYPE_META[step.type];
              const SIcon = sMeta.icon;
              return (
                <div
                  key={step.id}
                  className="subtle-surface space-y-3 rounded-2xl p-4"
                  style={{ borderLeft: `3px solid var(${sMeta.accentVar})` }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(${sMeta.accentVar}) 14%, transparent)`,
                          color: `var(${sMeta.accentVar})`,
                        }}
                      >
                        <SIcon className="h-3 w-3" />
                        第 {idx + 1} 步 · {sMeta.label}
                      </span>
                      <input
                        type="text"
                        value={step.title}
                        onChange={(e) => handleUpdateStep(step.id, { title: e.target.value })}
                        aria-label={`步骤 ${idx + 1} 名称`}
                        className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-sm font-semibold text-[var(--text-primary)] focus:border-[var(--accent-jade)] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveStep(idx, -1)}
                        disabled={idx === 0}
                        aria-label="上移步骤"
                        className="rounded-lg p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStep(idx, 1)}
                        disabled={idx === activeRoutine.steps.length - 1}
                        aria-label="下移步骤"
                        className="rounded-lg p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteStep(step.id)}
                        disabled={activeRoutine.steps.length <= 1}
                        aria-label="删除步骤"
                        className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--accent-cinnabar)] disabled:opacity-30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* 参数行 */}
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="space-y-1 text-[11px] text-[var(--text-muted)]">
                      <span>步骤类型</span>
                      <select
                        value={step.type}
                        onChange={(e) => {
                          const nextType = e.target.value as RoutineStepType;
                          handleUpdateStep(step.id, {
                            type: nextType,
                            patternId:
                              nextType === 'breathing'
                                ? step.patternId ?? BREATHING_PATTERNS[0]?.id
                                : undefined,
                          });
                        }}
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                      >
                        <option value="breathing">呼吸调息</option>
                        <option value="meditation">静坐声景</option>
                        <option value="contemplation">观照一句</option>
                      </select>
                    </label>

                    <label className="space-y-1 text-[11px] text-[var(--text-muted)]">
                      <span>时长（分钟）</span>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={step.minutes}
                        onChange={(e) =>
                          handleUpdateStep(step.id, {
                            minutes: Math.max(1, Math.min(60, Number(e.target.value) || 1)),
                          })
                        }
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                      />
                    </label>

                    <label className="space-y-1 text-[11px] text-[var(--text-muted)]">
                      <span>伴随声景预设</span>
                      <select
                        value={step.soundscapePresetId}
                        onChange={(e) =>
                          handleUpdateStep(step.id, { soundscapePresetId: e.target.value })
                        }
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                      >
                        <option value="none">静音纯粹</option>
                        {SOUNDSCAPE_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    {step.type === 'breathing' && (
                      <label className="space-y-1 text-[11px] text-[var(--text-muted)]">
                        <span>呼吸节奏</span>
                        <select
                          value={step.patternId ?? BREATHING_PATTERNS[0]?.id}
                          onChange={(e) =>
                            handleUpdateStep(step.id, { patternId: e.target.value })
                          }
                          className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                        >
                          {BREATHING_PATTERNS.map((bp) => (
                            <option key={bp.id} value={bp.id}>
                              {bp.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>

                  {/* 引导/观照语 */}
                  <label className="block space-y-1 text-[11px] text-[var(--text-muted)]">
                    <span>{step.type === 'contemplation' ? '观照法语' : '本步引导语'}</span>
                    <textarea
                      rows={2}
                      value={step.prompt}
                      onChange={(e) => handleUpdateStep(step.id, { prompt: e.target.value })}
                      className="w-full resize-none rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-jade)] focus:outline-none"
                    />
                  </label>
                </div>
              );
            })}
          </div>

          {/* 添加步骤按钮栏 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-color)] pt-4">
            <span className="mr-1 text-xs font-medium text-[var(--text-muted)]">添加步骤：</span>
            <button
              type="button"
              onClick={() => handleAddStep('breathing')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-jade)] transition hover:brightness-95"
            >
              <Plus className="h-3.5 w-3.5" /> 呼吸调息
            </button>
            <button
              type="button"
              onClick={() => handleAddStep('meditation')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-indigo)] transition hover:brightness-95"
            >
              <Plus className="h-3.5 w-3.5" /> 静坐声景
            </button>
            <button
              type="button"
              onClick={() => handleAddStep('contemplation')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-amber)] transition hover:brightness-95"
            >
              <Plus className="h-3.5 w-3.5" /> 观照一句
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

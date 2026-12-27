import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw, Volume2, VolumeX, Wind } from 'lucide-react';
import { BREATHING_PATTERNS } from '../../data/breathingPatterns';
import { TRADITION_MAP } from '../../data/traditions';
import { playBreathCue, playSessionBell } from '../../services/soundEngine';
import { usePractice } from '../../context/PracticeContext';

interface BreathingPacerProps {
  initialPatternId?: string;
}

export const BreathingPacer: React.FC<BreathingPacerProps> = ({ initialPatternId }) => {
  const { addPracticeLog } = usePractice();
  const [patternId, setPatternId] = useState<string>(
    () =>
      (initialPatternId && BREATHING_PATTERNS.some((p) => p.id === initialPatternId)
        ? initialPatternId
        : BREATHING_PATTERNS[0]?.id) ?? '',
  );
  const [targetRounds, setTargetRounds] = useState<number>(
    () => BREATHING_PATTERNS[0]?.recommendedRounds ?? 6,
  );
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [round, setRound] = useState(1);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [logged, setLogged] = useState(false);
  const loggedRef = useRef(false);

  const pattern = useMemo(
    () => BREATHING_PATTERNS.find((p) => p.id === patternId) ?? BREATHING_PATTERNS[0],
    [patternId],
  );

  useEffect(() => {
    if (initialPatternId && BREATHING_PATTERNS.some((p) => p.id === initialPatternId)) {
      setPatternId(initialPatternId);
      const found = BREATHING_PATTERNS.find((p) => p.id === initialPatternId);
      if (found) setTargetRounds(found.recommendedRounds);
      setRunning(false);
      setFinished(false);
      setRound(1);
      setPhaseIdx(0);
      setElapsedSeconds(0);
      setLogged(false);
      loggedRef.current = false;
    }
  }, [initialPatternId]);

  useEffect(() => {
    if (pattern && !running && !finished) {
      setSecLeft(pattern.phases[0]?.seconds ?? 4);
    }
  }, [pattern, running, finished]);

  useEffect(() => {
    if (!running || !pattern || pattern.phases.length === 0) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      setSecLeft((prev) => {
        if (prev > 1) return prev - 1;
        // Advance to next phase
        const nextPhaseIdx = phaseIdx + 1;
        if (nextPhaseIdx < pattern.phases.length) {
          setPhaseIdx(nextPhaseIdx);
          const np = pattern.phases[nextPhaseIdx];
          if (soundEnabled) playBreathCue(np.phase, 0.22);
          return np.seconds;
        }
        // Completed one round
        if (round < targetRounds) {
          setRound((r) => r + 1);
          setPhaseIdx(0);
          const np = pattern.phases[0];
          if (soundEnabled) playBreathCue(np.phase, 0.22);
          return np.seconds;
        }
        // Completed all rounds
        setRunning(false);
        setFinished(true);
        if (soundEnabled) playSessionBell('end', 0.26);
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, pattern, phaseIdx, round, targetRounds, soundEnabled]);

  if (!pattern) {
    return (
      <div className="card-editorial rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
        调息法数据尚未就绪，请稍后再试。
      </div>
    );
  }

  const currentPhase = pattern.phases[phaseIdx] ?? pattern.phases[0];
  const cycleSeconds = pattern.phases.reduce((sum, p) => sum + p.seconds, 0);
  const totalSeconds = cycleSeconds * targetRounds;
  const progressPct = totalSeconds > 0 ? Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100)) : 0;

  const accentVar =
    pattern.traditionId === 'science'
      ? '--accent-indigo'
      : TRADITION_MAP[pattern.traditionId]?.accentVar ?? '--accent-jade';

  const circleScale =
    !running && !finished
      ? 0.86
      : currentPhase.phase === 'inhale'
        ? 1.18
        : currentPhase.phase === 'holdIn'
          ? 1.18
          : currentPhase.phase === 'exhale'
            ? 0.72
            : 0.72;

  const handleSelectPattern = (id: string) => {
    const next = BREATHING_PATTERNS.find((p) => p.id === id);
    if (!next) return;
    setPatternId(id);
    setTargetRounds(next.recommendedRounds);
    setRunning(false);
    setFinished(false);
    setRound(1);
    setPhaseIdx(0);
    setSecLeft(next.phases[0]?.seconds ?? 4);
    setElapsedSeconds(0);
    setLogged(false);
    loggedRef.current = false;
  };

  const handleToggleRun = () => {
    if (finished) {
      handleReset();
      return;
    }
    if (!running) {
      if (elapsedSeconds === 0 && soundEnabled) {
        playBreathCue(currentPhase.phase, 0.22);
      }
      setRunning(true);
    } else {
      setRunning(false);
    }
  };

  const handleReset = () => {
    setRunning(false);
    setFinished(false);
    setRound(1);
    setPhaseIdx(0);
    setSecLeft(pattern.phases[0]?.seconds ?? 4);
    setElapsedSeconds(0);
    setLogged(false);
    loggedRef.current = false;
  };

  const handleLog = () => {
    if (loggedRef.current) return;
    const mins = Math.max(1, Math.round(elapsedSeconds / 60) || Math.round(totalSeconds / 60));
    addPracticeLog({
      type: 'breathing',
      durationMinutes: mins,
      patternId: pattern.id,
      traditionId: pattern.traditionId,
      note: `完成「${pattern.name}」${round} 轮调息`,
    });
    loggedRef.current = true;
    setLogged(true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.15fr] lg:items-start">
      {/* 左侧呼吸法列表 */}
      <div className="space-y-3">
        <div className="text-xs font-semibold text-[var(--text-secondary)]">选择调息法门</div>
        <div className="space-y-2">
          {BREATHING_PATTERNS.map((p) => {
            const pAccent =
              p.traditionId === 'science'
                ? '--accent-indigo'
                : TRADITION_MAP[p.traditionId]?.accentVar ?? '--accent-jade';
            const selected = p.id === pattern.id;
            const ratio = p.phases.map((ph) => ph.seconds).join(' - ');
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPattern(p.id)}
                className="card-editorial w-full rounded-2xl p-4 text-left transition"
                style={{
                  borderColor: selected ? `var(${pAccent})` : 'var(--border-color)',
                  backgroundColor: selected
                    ? `color-mix(in srgb, var(${pAccent}) 8%, var(--bg-surface))`
                    : 'var(--bg-surface)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                    {p.name}
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${pAccent}) 14%, transparent)`,
                      color: `var(${pAccent})`,
                    }}
                  >
                    {ratio}s
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{p.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 右侧引导圆环 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
              {pattern.name}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">{pattern.benefit}</p>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundEnabled ? '音阶提示开' : '静音'}
          </button>
        </div>

        {/* 轮次与时长 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <span>目标轮次：</span>
            {[4, 6, 8, 12].map((r) => (
              <button
                key={r}
                type="button"
                disabled={running}
                onClick={() => {
                  setTargetRounds(r);
                  if (finished) handleReset();
                }}
                className={`rounded-lg border px-2.5 py-1 font-medium transition disabled:opacity-50 ${
                  targetRounds === r
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)]'
                }`}
              >
                {r} 轮
              </button>
            ))}
          </div>
          <span className="text-[var(--text-muted)]">
            预计约 {Math.max(1, Math.round(totalSeconds / 60))} 分钟
          </span>
        </div>

        {/* 动态缩放呼吸圆环 */}
        <div className="my-8 flex flex-col items-center justify-center">
          <div className="relative flex h-60 w-60 items-center justify-center">
            <div
              className="absolute h-44 w-44 rounded-full blur-xl transition-transform ease-in-out"
              style={{
                backgroundColor: `color-mix(in srgb, var(${accentVar}) 24%, transparent)`,
                transform: `scale(${circleScale})`,
                transitionDuration: running ? `${Math.max(0.8, currentPhase.seconds)}s` : '450ms',
              }}
            />
            <div
              className="absolute h-44 w-44 rounded-full border-2 transition-transform ease-in-out"
              style={{
                borderColor: `var(${accentVar})`,
                backgroundColor: `color-mix(in srgb, var(${accentVar}) 11%, var(--bg-surface))`,
                transform: `scale(${circleScale})`,
                transitionDuration: running ? `${Math.max(0.8, currentPhase.seconds)}s` : '450ms',
              }}
            />
            <div className="relative z-10 flex flex-col items-center text-center">
              {finished ? (
                <>
                  <CheckCircle2 className="h-9 w-9 text-[var(--accent-jade)]" />
                  <div className="font-serif-editorial mt-2 text-lg font-bold text-[var(--text-primary)]">
                    调息圆满
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-muted)]">
                    共 {targetRounds} 轮 · {Math.max(1, Math.round(elapsedSeconds / 60))} 分钟
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="text-xs font-semibold tracking-widest uppercase"
                    style={{ color: `var(${accentVar})` }}
                  >
                    {running ? currentPhase.label : '准备就绪'}
                  </div>
                  <div className="font-serif-editorial mt-1 text-5xl font-bold tabular-nums text-[var(--text-primary)]">
                    {running ? secLeft : pattern.phases[0]?.seconds}
                  </div>
                  <div className="mt-1 max-w-[140px] text-[11px] text-[var(--text-secondary)]">
                    {running ? currentPhase.cue : '松肩端坐，轻点开始'}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 进度条 */}
          <div className="mt-4 w-full max-w-sm">
            <div className="mb-1.5 flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>
                第 {Math.min(round, targetRounds)} / {targetRounds} 轮
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: `var(${accentVar})` }}
              />
            </div>
          </div>

          {/* 阶段指示胶囊 */}
          <div className="mt-4 flex flex-wrap justify-center gap-1.5">
            {pattern.phases.map((ph, idx) => (
              <span
                key={`${ph.phase}-${idx}`}
                className="rounded-full border px-2.5 py-0.5 text-[11px] transition"
                style={{
                  borderColor: running && idx === phaseIdx ? `var(${accentVar})` : 'var(--border-color)',
                  backgroundColor:
                    running && idx === phaseIdx
                      ? `color-mix(in srgb, var(${accentVar}) 14%, var(--bg-surface))`
                      : 'transparent',
                  color: running && idx === phaseIdx ? `var(${accentVar})` : 'var(--text-muted)',
                  fontWeight: running && idx === phaseIdx ? 600 : 400,
                }}
              >
                {ph.label} {ph.seconds}s
              </span>
            ))}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggleRun}
            className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-92"
            style={{ backgroundColor: `var(${accentVar})` }}
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" /> 暂停
              </>
            ) : finished ? (
              <>
                <RotateCcw className="h-4 w-4" /> 再练一组
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> {elapsedSeconds > 0 ? '继续调息' : '开始调息'}
              </>
            )}
          </button>

          {(elapsedSeconds > 0 || finished) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 重置
            </button>
          )}

          {(finished || elapsedSeconds >= 30) && (
            <button
              type="button"
              disabled={logged}
              onClick={handleLog}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_12%,var(--bg-surface))] px-4 py-3 text-xs font-semibold text-[var(--accent-jade)] transition disabled:opacity-70"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {logged ? '已写入今日打卡' : '记入今日打卡'}
            </button>
          )}
        </div>

        {/* 生理机制说明 */}
        <div className="subtle-surface mt-6 rounded-2xl p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
          <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-indigo)]">
            <Wind className="h-3.5 w-3.5" /> 现代生命科学机制
          </div>
          <p>{pattern.physiologyNote}</p>
        </div>
      </div>
    </div>
  );
};

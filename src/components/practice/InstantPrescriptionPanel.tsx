import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Wind,
} from 'lucide-react';
import { getShichenForHour } from '../../data/meridianClock';
import { getCurrentSolarTerm } from '../../data/solarTerms';
import { DOSHA_PROFILES, TCM_PROFILES, type DoshaId } from '../../data/constitution';
import {
  buildInstantPrescription,
  MIND_STATE_OPTIONS,
  type MindStateId,
} from '../../data/instantPrescription';
import { playSessionBell, playSingingBowl } from '../../services/soundEngine';
import { naturalAudio } from '../../services/naturalAudio';
import { usePractice } from '../../context/PracticeContext';

interface Props {
  compact?: boolean;
}

function formatClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const InstantPrescriptionPanel: React.FC<Props> = ({ compact = false }) => {
  const { constitutionResult, addPracticeLog } = usePractice();
  const [selectedState, setSelectedState] = useState<MindStateId>('anxious');
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [remainingSec, setRemainingSec] = useState(0);
  const [logged, setLogged] = useState(false);
  const [fastPreview, setFastPreview] = useState(false);

  const stepIdxRef = useRef(0);
  stepIdxRef.current = stepIdx;

  const shichen = useMemo(() => getShichenForHour(new Date().getHours()), []);
  const solarTerm = useMemo(() => getCurrentSolarTerm(), []);

  const constitutionSummary = useMemo(() => {
    if (!constitutionResult) return null;
    const tcm = constitutionResult.tcmPrimary
      ? TCM_PROFILES[constitutionResult.tcmPrimary]
      : undefined;
    const dosha = constitutionResult.doshaPrimary
      ? DOSHA_PROFILES[constitutionResult.doshaPrimary as DoshaId]
      : undefined;
    return {
      tcmName: tcm?.name,
      doshaName: dosha?.name,
      tip: tcm?.lifestyleTip ?? dosha?.balancingKey,
    };
  }, [constitutionResult]);

  const prescription = useMemo(
    () =>
      buildInstantPrescription({
        stateId: selectedState,
        shichen,
        solarTerm,
        constitutionSummary,
      }),
    [selectedState, shichen, solarTerm, constitutionSummary],
  );

  const stopSession = () => {
    setRunning(false);
    naturalAudio.stopNarration();
    naturalAudio.pauseBgm();
  };

  useEffect(() => {
    return () => {
      naturalAudio.stopNarration();
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const tickMs = fastPreview ? 80 : 1000;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = stepIdxRef.current + 1;
        if (nextIdx >= prescription.steps.length) {
          setRunning(false);
          setFinished(true);
          naturalAudio.stopNarration();
          naturalAudio.pauseBgm();
          playSessionBell('end', 0.28);
          return 0;
        }
        const nextStep = prescription.steps[nextIdx];
        stepIdxRef.current = nextIdx;
        setStepIdx(nextIdx);
        playSingingBowl({ pitch: 261.63, duration: 3.8, volume: 0.22 });
        void naturalAudio.playNarration(`rx-${selectedState}-${nextIdx}`, nextStep.spokenCue, {
          cadence: 'meditative',
        });
        const upcoming = prescription.steps[nextIdx + 1];
        if (upcoming) {
          naturalAudio.prefetch(`rx-${selectedState}-${nextIdx + 1}`, upcoming.spokenCue);
        }
        return nextStep.durationMinutes * 60;
      });
    }, tickMs);
    return () => window.clearInterval(timer);
  }, [running, fastPreview, prescription.steps, selectedState]);

  const handleSelectState = (id: MindStateId) => {
    stopSession();
    setSelectedState(id);
    setFinished(false);
    setLogged(false);
    setStepIdx(0);
    setRemainingSec(0);
  };

  const handleStartSequence = () => {
    const first = prescription.steps[0];
    setStepIdx(0);
    stepIdxRef.current = 0;
    setRemainingSec(first.durationMinutes * 60);
    setFinished(false);
    setLogged(false);
    setRunning(true);
    playSessionBell('start', 0.25);
    void naturalAudio.playBgm(prescription.recommendedBgm);
    window.setTimeout(() => {
      void naturalAudio.playNarration(`rx-${selectedState}-0`, first.spokenCue, {
        cadence: 'meditative',
      });
      const second = prescription.steps[1];
      if (second) naturalAudio.prefetch(`rx-${selectedState}-1`, second.spokenCue);
    }, 520);
  };

  const handleTogglePause = () => {
    if (running) {
      setRunning(false);
      naturalAudio.stopNarration();
    } else if (remainingSec > 0) {
      const cur = prescription.steps[stepIdx];
      setRunning(true);
      void naturalAudio.playBgm(prescription.recommendedBgm);
      if (cur) {
        void naturalAudio.playNarration(`rx-${selectedState}-${stepIdx}`, cur.spokenCue, {
          cadence: 'meditative',
        });
      }
    } else {
      handleStartSequence();
    }
  };

  const handleLogComplete = () => {
    if (logged) return;
    const stateLabel = MIND_STATE_OPTIONS.find((s) => s.id === selectedState)?.label ?? '定制起修';
    addPracticeLog({
      type: 'meditation',
      durationMinutes: prescription.totalMinutes,
      note: `此刻一键起修 · ${stateLabel}（${shichen.branch} × ${solarTerm.name}）`,
    });
    setLogged(true);
  };

  const activeStep = prescription.steps[stepIdx] ?? prescription.steps[0];

  return (
    <section
      className="card-editorial space-y-5 rounded-3xl p-5 sm:p-6"
      style={{ borderTop: '3px solid var(--accent-jade)' }}
      aria-label="此刻一键起修智能定制方"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-jade)]">
            <Sparkles className="h-3.5 w-3.5" /> 此刻一键起修 · 时辰 × 节气 × 体质处方
          </div>
          <h2 className={`font-serif-editorial font-bold text-[var(--text-primary)] ${compact ? 'text-xl' : 'text-2xl'}`}>
            你此刻身心感觉如何？
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {prescription.contextTags.map((tag) => (
            <span
              key={tag}
              className="subtle-surface rounded-full px-2.5 py-1 font-medium text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* State Picker Pills */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {MIND_STATE_OPTIONS.map((opt) => {
          const active = opt.id === selectedState;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelectState(opt.id)}
              className="rounded-2xl border px-3 py-2.5 text-left transition"
              style={{
                borderColor: active ? `var(${opt.accentVar})` : 'var(--border-color)',
                backgroundColor: active
                  ? `color-mix(in srgb, var(${opt.accentVar}) 11%, var(--bg-surface))`
                  : 'var(--bg-page)',
              }}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-xs font-bold text-[var(--text-primary)]">{opt.label}</span>
                <span
                  className="font-serif-editorial flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
                  style={{ backgroundColor: `var(${opt.accentVar})` }}
                >
                  {opt.emojiHint}
                </span>
              </div>
              <div className="mt-1 line-clamp-1 text-[10px] text-[var(--text-muted)]">
                {opt.shortDesc}
              </div>
            </button>
          );
        })}
      </div>

      {/* Generated Prescription */}
      <div className="subtle-surface space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
              {prescription.headline}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {prescription.rationale}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]">
              <Clock className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
              共 {prescription.totalMinutes} 分钟
            </span>
            {!running && !finished ? (
              <button
                type="button"
                onClick={handleStartSequence}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-92"
              >
                <Play className="h-3.5 w-3.5" /> 一键连续跟练
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                {!finished && (
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-jade)] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {running ? '暂停' : '继续'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleStartSequence}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> 重来
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSession();
                    setFinished(false);
                    setRemainingSec(0);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--accent-cinnabar)]"
                >
                  <Square className="h-3 w-3" /> 结束
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Active Player Bar when running */}
        {(running || remainingSec > 0) && !finished && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] px-4 py-3 text-xs">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-jade)]">
                <Headphones className="h-3.5 w-3.5" />
                正在进行：{activeStep.phaseLabel} — {activeStep.title}
              </div>
              <p className="text-[11px] text-[var(--text-secondary)]">“{activeStep.spokenCue}”</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setFastPreview((v) => !v)}
                className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] text-[var(--text-muted)]"
                title="切换演示倍速"
              >
                {fastPreview ? '倍速预览中' : '1x 实修'}
              </button>
              <span className="font-mono text-lg font-bold tabular-nums text-[var(--accent-jade)]">
                {formatClock(remainingSec)}
              </span>
            </div>
          </div>
        )}

        {/* Completion Bar */}
        {finished && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-4 py-3 text-xs">
            <div className="inline-flex items-center gap-2 font-semibold text-[var(--accent-jade)]">
              <CheckCircle2 className="h-4 w-4" />
              本次三步合修圆满收功！是否记入个人修学打卡？
            </div>
            <button
              type="button"
              onClick={handleLogComplete}
              disabled={logged}
              className="rounded-xl bg-[var(--accent-jade)] px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
            >
              {logged ? '已记入书房打卡' : `记入 ${prescription.totalMinutes} 分钟`}
            </button>
          </div>
        )}

        {/* 3 Steps Cards */}
        <div className="grid gap-3 md:grid-cols-3">
          {prescription.steps.map((step, idx) => {
            const isActiveStep = (running || remainingSec > 0) && !finished && stepIdx === idx;
            return (
              <div
                key={step.id}
                className={`flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 text-xs transition ${
                  isActiveStep
                    ? 'border-[var(--accent-jade)] bg-[var(--bg-surface)] shadow-sm'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)]/80'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold text-[var(--accent-jade)]">
                      {step.phaseLabel}
                    </span>
                    <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-[var(--text-muted)]">
                      {step.durationMinutes} min
                    </span>
                  </div>
                  <div className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                    {step.title}
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {step.detail}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      void naturalAudio.speak(`rx-${selectedState}-${idx}`, step.spokenCue, {
                        cadence: 'meditative',
                      });
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-amber)] hover:opacity-80"
                  >
                    <Wind className="h-3 w-3" /> 听口令
                  </button>
                  <Link
                    to={step.to}
                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--accent-jade)] hover:underline"
                  >
                    {step.linkLabel} <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-[var(--text-muted)]">{prescription.constitutionNote}</p>
      </div>
    </section>
  );
};

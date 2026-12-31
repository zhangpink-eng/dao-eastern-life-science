import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  playSessionBell,
  playSingingBowl,
  playWoodenFish,
  soundscapeEngine,
} from '../../services/soundEngine';
import { naturalAudio } from '../../services/naturalAudio';
import { usePractice } from '../../context/PracticeContext';
import { SoundscapeMixer } from './SoundscapeMixer';

const PRESET_MINUTES = [3, 5, 10, 15, 20, 30];

export const MeditationTimer: React.FC = () => {
  const { addPracticeLog } = usePractice();
  const [selectedMinutes, setSelectedMinutes] = useState(10);
  const [customInput, setCustomInput] = useState('12');
  const [remainingSec, setRemainingSec] = useState(10 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [halfBellPlayed, setHalfBellPlayed] = useState(false);
  const [reflection, setReflection] = useState('');
  const [logged, setLogged] = useState(false);
  const [fishCount, setFishCount] = useState(0);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [soundscapePlaying, setSoundscapePlaying] = useState(() => soundscapeEngine.isPlaying());
  const [mixerResetKey, setMixerResetKey] = useState(0);
  const startPlayedRef = useRef(false);

  const handleMuteSoundscape = () => {
    soundscapeEngine.stopAll();
    naturalAudio.pauseBgm();
    setSoundscapePlaying(false);
    setMixerResetKey((k) => k + 1);
  };

  const totalSec = selectedMinutes * 60;
  const elapsedSec = Math.max(0, totalSec - remainingSec);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          if (soundEnabled) playSessionBell('end', 0.32);
          return 0;
        }
        const next = prev - 1;
        if (!halfBellPlayed && totalSec >= 240 && next === Math.floor(totalSec / 2)) {
          setHalfBellPlayed(true);
          if (soundEnabled) playSingingBowl({ pitch: 261.63, duration: 4.5, volume: 0.22 });
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, soundEnabled, halfBellPlayed, totalSec]);

  const applyMinutes = (mins: number) => {
    const safe = Math.max(1, Math.min(120, Math.round(mins)));
    setSelectedMinutes(safe);
    setRemainingSec(safe * 60);
    setRunning(false);
    setFinished(false);
    setHalfBellPlayed(false);
    setLogged(false);
    startPlayedRef.current = false;
  };

  const handleToggle = () => {
    if (finished) {
      applyMinutes(selectedMinutes);
      return;
    }
    if (!running) {
      if (!startPlayedRef.current && soundEnabled) {
        playSessionBell('start', 0.3);
        startPlayedRef.current = true;
      }
      setRunning(true);
    } else {
      setRunning(false);
    }
  };

  const handleWoodenFish = () => {
    setFishCount((c) => c + 1);
    if (soundEnabled) playWoodenFish({ pitch: 520, volume: 0.28 });
  };

  const handleSaveLog = () => {
    const mins = Math.max(1, Math.round(elapsedSec / 60) || selectedMinutes);
    addPracticeLog({
      type: 'meditation',
      durationMinutes: mins,
      note: reflection.trim() || `静坐止观 ${mins} 分钟`,
    });
    setLogged(true);
    setReflection('');
  };

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');
  const pct = totalSec > 0 ? Math.min(100, (elapsedSec / totalSec) * 100) : 0;
  const ringRadius = 96;
  const circumference = 2 * Math.PI * ringRadius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="card-editorial rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
              静坐颂钵计时器
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              开静单钵 · 半程轻钵提示 · 止静三钵收功（纯前端 Web Audio 离线合成）
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundEnabled ? '颂钵声景开' : '静音'}
          </button>
        </div>

        {/* 时长预设 */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {PRESET_MINUTES.map((m) => (
            <button
              key={m}
              type="button"
              disabled={running}
              onClick={() => applyMinutes(m)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                selectedMinutes === m
                  ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_16%,var(--bg-surface))] text-[var(--accent-amber)]'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {m} 分钟
            </button>
          ))}
          <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-xs">
            <input
              type="number"
              min={1}
              max={120}
              disabled={running}
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="w-11 bg-transparent text-center text-[var(--text-primary)] focus:outline-none"
              aria-label="自定义静坐分钟数"
            />
            <button
              type="button"
              disabled={running}
              onClick={() => applyMinutes(Number(customInput) || 10)}
              className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              自定
            </button>
          </div>
        </div>

        {/* 环形表盘 */}
        <div className="my-8 flex flex-col items-center">
          <div className="relative flex h-60 w-60 items-center justify-center">
            <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90">
              <circle
                cx="110"
                cy="110"
                r={ringRadius}
                fill="none"
                stroke="var(--border-color)"
                strokeWidth="7"
              />
              <circle
                cx="110"
                cy="110"
                r={ringRadius}
                fill="none"
                stroke="var(--accent-amber)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[11px] font-medium tracking-widest text-[var(--text-muted)]">
                {finished ? '收功 · 吉祥' : running ? '静观当下' : '待起坐'}
              </span>
              <span className="font-serif-editorial mt-1 text-5xl font-bold tabular-nums text-[var(--text-primary)]">
                {mm}:{ss}
              </span>
              {halfBellPlayed && !finished && (
                <span className="mt-1.5 text-[11px] text-[var(--accent-amber)]">已过半程</span>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-amber)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-92"
            >
              {running ? (
                <>
                  <Pause className="h-4 w-4" /> 暂停
                </>
              ) : finished ? (
                <>
                  <RotateCcw className="h-4 w-4" /> 再坐一炷香
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" /> {elapsedSec > 0 ? '继续静坐' : '起坐敲钵'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => applyMinutes(selectedMinutes)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> 重置
            </button>

            <button
              type="button"
              onClick={() => {
                if (soundEnabled) playSingingBowl({ pitch: 220, duration: 5.0, volume: 0.3 });
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-amber)]"
            >
              <Bell className="h-3.5 w-3.5 text-[var(--accent-amber)]" /> 试敲颂钵
            </button>

            <button
              type="button"
              onClick={handleWoodenFish}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-4 py-3 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-jade)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
              轻敲木鱼{fishCount > 0 ? ` (${fishCount})` : ''}
            </button>
          </div>
        </div>

        {/* 可折叠 5 轨东方声景混音 */}
        <div className="mb-6 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3.5 py-2.5">
            <button
              type="button"
              onClick={() => setMixerOpen((o) => !o)}
              className="flex flex-1 items-center gap-2 text-left text-xs font-semibold text-[var(--text-primary)]"
            >
              <Headphones className="h-4 w-4 text-[var(--accent-jade)]" />
              <span>背景音景（Flow Music 东方实录 · 可切五轨离线混音）</span>
              {soundscapePlaying && (
                <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_16%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-jade)]">
                  播放中
                </span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-normal text-[var(--text-muted)]">
                {mixerOpen ? '收起' : '展开'}
                {mixerOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </span>
            </button>
            {soundscapePlaying && (
              <button
                type="button"
                onClick={handleMuteSoundscape}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)]"
              >
                <VolumeX className="h-3 w-3" /> 一键静音
              </button>
            )}
          </div>

          <div className={mixerOpen ? 'block' : 'hidden'}>
            <SoundscapeMixer
              key={mixerResetKey}
              compact
              onStatusChange={setSoundscapePlaying}
            />
          </div>

          {finished && soundscapePlaying && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color-mix(in_srgb,var(--accent-amber)_36%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-amber)_8%,var(--bg-surface))] px-3.5 py-2 text-xs text-[var(--text-secondary)]">
              <span>静坐已收功，背景声景仍在轻柔延续。</span>
              <button
                type="button"
                onClick={handleMuteSoundscape}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-amber)] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-92"
              >
                <VolumeX className="h-3 w-3" /> 静音声景
              </button>
            </div>
          )}
        </div>

        {/* 感悟记录与打卡 */}
        <div className="subtle-surface space-y-3 rounded-2xl p-4 sm:p-5">
          <label className="block text-xs font-semibold text-[var(--text-primary)]">
            静坐感悟随记（可随时写入今日打卡）
          </label>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            rows={2}
            placeholder="例如：前 3 分钟念头纷飞，放松下颌与肩胛后，呼气自然拉长，胸口宽舒了不少……"
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-amber)] focus:outline-none"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[var(--text-muted)]">
              {finished
                ? '已圆满完成本次静坐，点击右侧按钮保存打卡。'
                : elapsedSec > 0
                  ? `已静坐 ${Math.max(1, Math.round(elapsedSec / 60))} 分钟，可随时记录。`
                  : `按设定时长（${selectedMinutes} 分钟）可直接补记离线静坐。`}
            </span>
            <button
              type="button"
              onClick={handleSaveLog}
              disabled={logged}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-92 disabled:opacity-65"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {logged ? '已入今日功课' : '记录并打卡'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

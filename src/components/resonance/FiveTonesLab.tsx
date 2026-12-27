import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Headphones, Music2, Play, Sparkles, Square, Volume2 } from 'lucide-react';
import {
  FIVE_TONES,
  RESONANCE_MELODIES,
  type FiveToneId,
  type ResonanceMelody,
} from '../../data/resonanceArt';
import {
  playFiveToneMelody,
  playFiveToneNote,
  stopFiveToneMelody,
  type FiveToneStyle,
} from '../../services/soundEngine';
import { usePractice } from '../../context/PracticeContext';

const STYLE_LABELS: Record<FiveToneStyle, { label: string; desc: string }> = {
  guqin: { label: '古琴丝弦', desc: '泛音清远 · 微滑温润' },
  chant: { label: '梵呗共鸣', desc: '低频胸腔 · 绵长托底' },
  bowl: { label: '藏地颂钵', desc: '金属拍频 · 悠扬散开' },
};

function getMelodyDurationMs(melody: ResonanceMelody): number {
  if (!melody.notes.length) return 1000;
  return Math.max(...melody.notes.map((n) => (n.delay + n.duration) * 1000));
}

export const FiveTonesLab: React.FC = () => {
  const { markResonanceAudioExplored, exploredResonanceAudio } = usePractice();
  const [selectedToneId, setSelectedToneId] = useState<FiveToneId>('gong');
  const [timbre, setTimbre] = useState<FiveToneStyle>('guqin');
  const [pulsingToneId, setPulsingToneId] = useState<FiveToneId | null>(null);
  const [playingMelodyId, setPlayingMelodyId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const pulseTimerRef = useRef<number | null>(null);
  const progressTimerRef = useRef<number | null>(null);
  const melodyStartRef = useRef<number>(0);

  const activeTone = useMemo(
    () => FIVE_TONES.find((t) => t.id === selectedToneId) ?? FIVE_TONES[0],
    [selectedToneId],
  );

  const stopPlayback = () => {
    stopFiveToneMelody();
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    setPlayingMelodyId(null);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      stopFiveToneMelody();
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
      }
    };
  }, []);

  const handlePlayTone = (toneId: FiveToneId, freqHz: number, customStyle?: FiveToneStyle) => {
    setSelectedToneId(toneId);
    setPulsingToneId(toneId);
    playFiveToneNote(freqHz, customStyle ?? timbre);
    markResonanceAudioExplored();

    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsingToneId(null);
    }, 680);
  };

  const handleToggleMelody = (melody: ResonanceMelody) => {
    if (playingMelodyId === melody.id) {
      stopPlayback();
      return;
    }

    stopPlayback();
    setPlayingMelodyId(melody.id);
    setSelectedToneId(melody.toneFocus);
    markResonanceAudioExplored();

    const totalMs = getMelodyDurationMs(melody);
    melodyStartRef.current = Date.now();
    setProgress(2);

    progressTimerRef.current = window.setInterval(() => {
      const elapsed = Date.now() - melodyStartRef.current;
      const pct = Math.min(100, Math.round((elapsed / totalMs) * 100));
      setProgress(pct);
    }, 100);

    playFiveToneMelody(melody.notes, melody.style, () => {
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      setProgress(100);
      window.setTimeout(() => {
        setPlayingMelodyId(null);
        setProgress(0);
      }, 280);
    });
  };

  return (
    <div className="space-y-6">
      {/* 音色切换与页头引导 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--accent-amber)]">
                <Music2 className="h-3.5 w-3.5" /> 纯前端 Web Audio 合成 · 离线即奏
              </span>
              {exploredResonanceAudio && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-jade)]">
                  <Sparkles className="h-3 w-3" /> 已聆听共鸣
                </span>
              )}
            </div>
            <h2 className="font-serif-editorial mt-2.5 text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              五音疗疾 · 古琴徽位与声学共鸣
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              轻触「宫、商、角、徵、羽」五枚徽位即时发声，体会《黄帝内经》五音应五脏与现代副交感声学共振。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1.5">
            {(Object.keys(STYLE_LABELS) as FiveToneStyle[]).map((styleKey) => {
              const active = timbre === styleKey;
              return (
                <button
                  key={styleKey}
                  type="button"
                  onClick={() => setTimbre(styleKey)}
                  title={STYLE_LABELS[styleKey].desc}
                  className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {STYLE_LABELS[styleKey].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 五枚琴徽大键位 */}
        <div className="mt-6 grid grid-cols-2 items-start gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {FIVE_TONES.map((tone) => {
            const isSelected = selectedToneId === tone.id;
            const isPulsing = pulsingToneId === tone.id;
            return (
              <button
                key={tone.id}
                type="button"
                onClick={() => handlePlayTone(tone.id, tone.freqHz)}
                className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? 'bg-[var(--bg-elevated)] shadow-md'
                    : 'bg-[var(--bg-subtle)]/65 hover:bg-[var(--bg-elevated)]'
                }`}
                style={{
                  borderColor: isSelected ? `var(${tone.accentVar})` : 'var(--border-color)',
                  boxShadow: isPulsing
                    ? `0 0 0 4px color-mix(in srgb, var(${tone.accentVar}) 24%, transparent)`
                    : undefined,
                }}
              >
                {/* 徽位小圆点 */}
                <span
                  className={`absolute right-3.5 top-3.5 h-2.5 w-2.5 rounded-full transition-transform duration-300 ${
                    isPulsing ? 'scale-150' : 'group-hover:scale-125'
                  }`}
                  style={{ backgroundColor: `var(${tone.accentVar})` }}
                />

                <div className="flex items-baseline gap-2">
                  <span
                    className="font-serif-editorial text-3xl font-bold leading-none"
                    style={{ color: `var(${tone.accentVar})` }}
                  >
                    {tone.name}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {tone.element}行
                  </span>
                </div>

                <div className="mt-3 space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    入{tone.organ} · {tone.solfege}
                  </p>
                  <p className="text-[11px] tabular-nums text-[var(--text-muted)]">
                    {tone.freqHz.toFixed(2)} Hz
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1 text-[11px] font-medium text-[var(--text-secondary)]">
                  <Volume2 className="h-3 w-3 shrink-0" style={{ color: `var(${tone.accentVar})` }} />
                  <span className="truncate">{tone.emotionBalance}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 选中音阶深度解读 */}
        {activeTone && (
          <div
            className="mt-5 rounded-2xl border bg-[var(--bg-subtle)]/55 p-5 transition-colors"
            style={{ borderColor: `color-mix(in srgb, var(${activeTone.accentVar}) 36%, var(--border-color))` }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-serif-editorial text-2xl font-bold"
                    style={{ color: `var(${activeTone.accentVar})` }}
                  >
                    {activeTone.name}音
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(${activeTone.accentVar}) 14%, transparent)`,
                      color: `var(${activeTone.accentVar})`,
                    }}
                  >
                    {activeTone.element} · {activeTone.organ}
                  </span>
                  <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)]">
                    {activeTone.solfege} · {activeTone.freqHz.toFixed(2)} Hz
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                  调和方向：{activeTone.emotionBalance}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handlePlayTone(activeTone.id, activeTone.freqHz)}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: `var(${activeTone.accentVar})` }}
              >
                <Play className="h-3.5 w-3.5" /> 再奏{activeTone.name}音（{STYLE_LABELS[timbre].label}）
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">古典医理与乐教</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeTone.classicalNote}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                <h4 className="text-xs font-semibold text-[var(--text-primary)]">现代声学与神经机制</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeTone.acousticScience}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Headphones className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 聆听心法
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {activeTone.listeningTip}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4 首东方疗愈短乐段 */}
      <div className="card-editorial rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              四首东方疗愈短乐段
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              以五声音程与慢速留白编排，建议戴上耳机或低音量外放，配合腹式缓呼聆听。
            </p>
          </div>
          {playingMelodyId && (
            <button
              type="button"
              onClick={stopPlayback}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
            >
              <Square className="h-3 w-3 fill-current" /> 停止播放
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
          {RESONANCE_MELODIES.map((melody) => {
            const isPlaying = playingMelodyId === melody.id;
            const toneMeta = FIVE_TONES.find((t) => t.id === melody.toneFocus);
            const accent = toneMeta?.accentVar ?? '--accent-jade';
            const durationSec = Math.max(1, Math.round(getMelodyDurationMs(melody) / 1000));

            return (
              <div
                key={melody.id}
                className="rounded-2xl border bg-[var(--bg-subtle)]/55 p-4 transition-all"
                style={{
                  borderColor: isPlaying ? `var(${accent})` : 'var(--border-color)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(${accent}) 14%, transparent)`,
                          color: `var(${accent})`,
                        }}
                      >
                        主音 · {toneMeta?.name ?? melody.toneFocus}
                      </span>
                      <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
                        {STYLE_LABELS[melody.style].label}
                      </span>
                      <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
                        约 {durationSec} 秒
                      </span>
                    </div>
                    <h4 className="font-serif-editorial mt-2 text-base font-bold text-[var(--text-primary)]">
                      {melody.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{melody.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleMelody(melody)}
                    aria-label={isPlaying ? `停止${melody.title}` : `播放${melody.title}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-transform hover:scale-105"
                    style={{ backgroundColor: `var(${accent})` }}
                  >
                    {isPlaying ? (
                      <Square className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    )}
                  </button>
                </div>

                {/* 进度条 */}
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{
                      width: isPlaying ? `${progress}%` : '0%',
                      backgroundColor: `var(${accent})`,
                    }}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                  <span>意境：{melody.mood}</span>
                  {isPlaying && (
                    <span className="font-medium tabular-nums" style={{ color: `var(${accent})` }}>
                      共鸣播放中 · {progress}%
                    </span>
                  )}
                </div>

                <p className="mt-2 border-t border-[var(--border-color)] pt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {melody.annotation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

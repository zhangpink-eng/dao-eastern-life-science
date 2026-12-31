import React, { useEffect, useState } from 'react';
import {
  CloudRain,
  Disc3,
  Music,
  Pause,
  Play,
  Radio,
  Square,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import {
  SOUNDSCAPE_PRESETS,
  soundscapeEngine,
  type SoundscapeTrackId,
} from '../../services/soundEngine';
import {
  DAO_BGM_SCENES,
  getAudioSnapshot,
  naturalAudio,
  subscribeAudioState,
  type DaoAudioSnapshot,
} from '../../services/naturalAudio';

interface TrackMeta {
  id: SoundscapeTrackId;
  name: string;
  desc: string;
  accentVar: string;
  defaultVolume: number;
  icon: React.FC<{ className?: string }>;
}

const TRACKS: TrackMeta[] = [
  {
    id: 'rain',
    name: '夜雨',
    desc: '滤波粉红噪声',
    accentVar: '--accent-indigo',
    defaultVolume: 0.55,
    icon: CloudRain,
  },
  {
    id: 'wind',
    name: '松风',
    desc: '慢调制林涛',
    accentVar: '--accent-jade',
    defaultVolume: 0.45,
    icon: Wind,
  },
  {
    id: 'stream',
    name: '听溪',
    desc: '山涧高频流韵',
    accentVar: '--accent-indigo',
    defaultVolume: 0.48,
    icon: Waves,
  },
  {
    id: 'guqin',
    name: '古琴',
    desc: '五声泛音轻拨',
    accentVar: '--accent-amber',
    defaultVolume: 0.36,
    icon: Music,
  },
  {
    id: 'alpha',
    name: 'α波',
    desc: '10Hz 暖音调制',
    accentVar: '--accent-lotus',
    defaultVolume: 0.42,
    icon: Radio,
  },
];

export interface SoundscapeMixerProps {
  compact?: boolean;
  className?: string;
  onStatusChange?: (playing: boolean) => void;
}

export const SoundscapeMixer: React.FC<SoundscapeMixerProps> = ({
  compact = false,
  className = '',
  onStatusChange,
}) => {
  const [sourceMode, setSourceMode] = useState<'flow' | 'synth'>('flow');
  const [audioSnap, setAudioSnap] = useState<DaoAudioSnapshot>(() => getAudioSnapshot());
  const [levels, setLevels] = useState<Record<SoundscapeTrackId, number>>(() =>
    soundscapeEngine.getLevels(),
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  useEffect(() => {
    return subscribeAudioState(() => setAudioSnap(getAudioSnapshot()));
  }, []);

  const isSynthPlaying = (Object.keys(levels) as SoundscapeTrackId[]).some((k) => levels[k] > 0);
  const activeCount = (Object.keys(levels) as SoundscapeTrackId[]).filter((k) => levels[k] > 0).length;
  const isAnyPlaying = isSynthPlaying || audioSnap.bgmPlaying;

  useEffect(() => {
    onStatusChange?.(isAnyPlaying);
  }, [isAnyPlaying, onStatusChange]);

  const syncFromEngine = () => {
    setLevels(soundscapeEngine.getLevels());
  };

  const handlePreset = (presetId: string) => {
    if (activePresetId === presetId && isSynthPlaying) {
      soundscapeEngine.stopAll();
      setActivePresetId(null);
      syncFromEngine();
      return;
    }
    soundscapeEngine.applyPreset(presetId);
    setActivePresetId(presetId);
    syncFromEngine();
  };

  const handleTrackSlider = (id: SoundscapeTrackId, pct: number) => {
    const vol = Math.max(0, Math.min(1, pct / 100));
    soundscapeEngine.setTrackVolume(id, vol);
    setActivePresetId(null);
    syncFromEngine();
  };

  const handleTrackToggle = (track: TrackMeta) => {
    const cur = levels[track.id];
    soundscapeEngine.setTrackVolume(track.id, cur > 0 ? 0 : track.defaultVolume);
    setActivePresetId(null);
    syncFromEngine();
  };

  const handleStopAll = () => {
    soundscapeEngine.stopAll();
    naturalAudio.pauseBgm();
    setActivePresetId(null);
    syncFromEngine();
  };

  return (
    <div
      className={`${
        compact
          ? 'subtle-surface rounded-2xl p-4'
          : 'card-editorial rounded-3xl p-5 sm:p-6'
      } space-y-4 ${className}`}
    >
      {/* 标题栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]">
            {isAnyPlaying ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                {sourceMode === 'flow' ? '实录东方音景' : '五轨环境白噪（离线合成）'}
              </h4>
              {isAnyPlaying && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-jade)]">
                  {audioSnap.bgmPlaying ? '实录播放中' : `${activeCount} 轨播放中`}
                </span>
              )}
            </div>
            {!compact && (
              <p className="text-[11px] text-[var(--text-muted)]">
                {sourceMode === 'flow'
                  ? 'Google Flow Music 东方纯器乐 · 温润自然 · 人声播报时自动闪避'
                  : '纯前端 Web Audio 实时合成 · 零音频文件 · 离线即开即听'}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleStopAll}
          disabled={!isAnyPlaying}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Square className="h-3 w-3" /> 全部静音
        </button>
      </div>

      {/* 模式切换 */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] p-1 text-[11px]">
        <button
          type="button"
          onClick={() => setSourceMode('flow')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
            sourceMode === 'flow'
              ? 'bg-[var(--accent-jade)] text-white shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Disc3 className="h-3.5 w-3.5" /> 实录音景（推荐）
        </button>
        <button
          type="button"
          onClick={() => setSourceMode('synth')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 font-semibold transition ${
            sourceMode === 'synth'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Waves className="h-3.5 w-3.5" /> 五轨离线合成
        </button>
      </div>

      {sourceMode === 'flow' ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DAO_BGM_SCENES.map((scene) => {
              const isSelected = audioSnap.bgmSceneId === scene.id;
              const isPlayingThis = isSelected && audioSnap.bgmPlaying;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => {
                    if (isPlayingThis) {
                      naturalAudio.pauseBgm();
                    } else {
                      void naturalAudio.setBgmScene(scene.id, true);
                    }
                  }}
                  className={`rounded-xl border px-3 py-2.5 text-left transition ${
                    isPlayingThis
                      ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_12%,var(--bg-surface))]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-editorial text-xs font-bold text-[var(--text-primary)]">
                      {scene.shortLabel}
                    </span>
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${scene.accentVar} 16%, transparent)`,
                        color: scene.accentVar,
                      }}
                    >
                      {isPlayingThis ? (
                        <Pause className="h-3 w-3" />
                      ) : (
                        <Play className="h-3 w-3" />
                      )}
                    </span>
                  </div>
                  <div className="mt-1 line-clamp-1 text-[10px] text-[var(--text-muted)]">
                    {scene.mood}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2">
            <Volume2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
            <span className="text-[11px] font-medium text-[var(--text-secondary)]">实录音景音量</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={audioSnap.bgmVolume}
              onChange={(e) => naturalAudio.setBgmVolume(Number(e.target.value))}
              aria-label="实录东方音景音量"
              className="h-1.5 flex-1 cursor-pointer accent-[var(--accent-jade)]"
            />
            <span className="w-8 text-right tabular-nums text-[11px] text-[var(--text-muted)]">
              {Math.round(audioSnap.bgmVolume * 100)}%
            </span>
          </div>
        </div>
      ) : (
        <>
          {/* 3 套意境预设 */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SOUNDSCAPE_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id && isSynthPlaying;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePreset(preset.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    isActive
                      ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_12%,var(--bg-surface))]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-editorial text-xs font-bold text-[var(--text-primary)]">
                      {preset.name}
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-jade)]" />
                    )}
                  </div>
                  <div className="mt-0.5 line-clamp-1 text-[10px] text-[var(--text-muted)]">
                    {preset.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 5 轨独立控制 */}
          <div className={compact ? 'grid gap-2 sm:grid-cols-2' : 'space-y-2.5'}>
            {TRACKS.map((track) => {
              const Icon = track.icon;
              const pct = Math.round((levels[track.id] ?? 0) * 100);
              const active = pct > 0;
              return (
                <div
                  key={track.id}
                  className="flex items-center gap-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 transition"
                  style={{
                    borderColor: active
                      ? `color-mix(in srgb, var(${track.accentVar}) 55%, var(--border-color))`
                      : 'var(--border-color)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleTrackToggle(track)}
                    title={active ? `关闭${track.name}` : `开启${track.name}`}
                    aria-label={`${active ? '关闭' : '开启'}${track.name}声景`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition"
                    style={{
                      borderColor: active ? `var(${track.accentVar})` : 'var(--border-color)',
                      backgroundColor: active
                        ? `color-mix(in srgb, var(${track.accentVar}) 14%, transparent)`
                        : 'var(--bg-subtle)',
                      color: active ? `var(${track.accentVar})` : 'var(--text-muted)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate font-semibold text-[var(--text-primary)]">
                        {track.name}
                        {!compact && (
                          <span className="ml-1.5 font-normal text-[var(--text-muted)]">
                            {track.desc}
                          </span>
                        )}
                      </span>
                      <span
                        className="tabular-nums font-medium"
                        style={{ color: active ? `var(${track.accentVar})` : 'var(--text-muted)' }}
                      >
                        {pct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={pct}
                      onChange={(e) => handleTrackSlider(track.id, Number(e.target.value))}
                      aria-label={`${track.name}音量`}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--border-color)] accent-[var(--accent-jade)]"
                      style={{ accentColor: `var(${track.accentVar})` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

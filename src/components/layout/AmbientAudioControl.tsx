import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Cloud,
  Headphones,
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DAO_BGM_SCENES,
  getAudioSnapshot,
  getRankedChineseVoices,
  isCloudTtsConfigured,
  naturalAudio,
  subscribeAudioState,
  TTS_PRESETS,
  type DaoAudioSnapshot,
  type RankedVoice,
} from '../../services/naturalAudio';

const RATE_OPTIONS = [0.78, 0.86, 0.92, 1.0, 1.08];
const CLOUD_VOICES = [
  { value: 'FunAudioLLM/CosyVoice2-0.5B:anna', label: 'CosyVoice Anna（温润女声）' },
  { value: 'FunAudioLLM/CosyVoice2-0.5B:alex', label: 'CosyVoice Alex（沉稳男声）' },
  { value: 'nova', label: 'OpenAI Nova' },
  { value: 'shimmer', label: 'OpenAI Shimmer' },
  { value: 'alloy', label: 'OpenAI Alloy' },
  { value: 'echo', label: 'OpenAI Echo' },
];

export const AmbientAudioControl: React.FC = () => {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [ttsOpen, setTtsOpen] = useState(false);
  const [cacheCount, setCacheCount] = useState<number>(0);
  const [snap, setSnap] = useState<DaoAudioSnapshot>(() => getAudioSnapshot());
  const [voices, setVoices] = useState<RankedVoice[]>(() => getRankedChineseVoices());
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return subscribeAudioState(() => setSnap(getAudioSnapshot()));
  }, []);

  useEffect(() => {
    naturalAudio.notifyRouteChange(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => setVoices(getRankedChineseVoices());
    refresh();
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    };
  }, []);

  useEffect(() => {
    if (!ttsOpen) return;
    let active = true;
    naturalAudio
      .getCloudTtsCacheCount()
      .then((c) => {
        if (active) setCacheCount(c);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      active = false;
    };
  }, [ttsOpen, snap.narratingId]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const active = snap.bgmPlaying || Boolean(snap.narratingId);
  const cloudReady = isCloudTtsConfigured(snap.tts);

  const handleClearCache = async () => {
    await naturalAudio.clearCloudTtsCache();
    setCacheCount(0);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
          active
            ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_13%,var(--bg-surface))] text-[var(--accent-jade)]'
            : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]'
        }`}
        aria-label="东方实录音景与自然人声控制台"
        aria-expanded={open}
        title={active ? '音频运行中 · 点击展开控台' : '东方实录音景与自然人声'}
      >
        {snap.bgmPlaying ? (
          <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            <span className="h-2 w-[2px] animate-pulse rounded-full bg-[var(--accent-jade)]" />
            <span className="h-3.5 w-[2px] animate-pulse rounded-full bg-[var(--accent-jade)] [animation-delay:120ms]" />
            <span className="h-2.5 w-[2px] animate-pulse rounded-full bg-[var(--accent-jade)] [animation-delay:240ms]" />
          </span>
        ) : (
          <Headphones className="h-3.5 w-3.5" />
        )}
        {snap.narratingId && (
          <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
        )}
      </button>

      {open && (
        <div
          className="card-editorial absolute right-0 top-10 z-50 w-[348px] max-w-[calc(100vw-2rem)] space-y-4 rounded-2xl p-4 text-xs shadow-xl"
          role="dialog"
          aria-label="道枢东方声景与自然人声控制台"
        >
          {/* 东方实录音景 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <Headphones className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
                <span>东方实录音景</span>
                <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-jade)]">
                  Flow Music
                </span>
              </div>
              <button
                type="button"
                onClick={() => void naturalAudio.toggleBgm()}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-jade)] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:opacity-92"
              >
                {snap.bgmPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {snap.bgmPlaying ? '暂停' : '播放'}
              </button>
            </div>

            <div className="space-y-1.5">
              {DAO_BGM_SCENES.map((scene) => {
                const selected = snap.bgmSceneId === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => void naturalAudio.setBgmScene(scene.id, true)}
                    className={`flex w-full items-start justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                      selected
                        ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_11%,var(--bg-surface))]'
                        : 'border-[var(--border-color)] bg-[var(--bg-page)]/70 hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: scene.accentVar }}
                        />
                        <span className="truncate">{scene.shortLabel}</span>
                        <span className="text-[10px] font-normal text-[var(--text-muted)]">
                          {scene.mood}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-[10px] text-[var(--text-muted)]">
                        {scene.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => naturalAudio.setBgmVolume(snap.bgmVolume > 0 ? 0 : 0.36)}
                className="text-[var(--text-secondary)] hover:text-[var(--accent-jade)]"
                aria-label="静音或恢复音量"
              >
                {snap.bgmVolume <= 0.01 ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={snap.bgmVolume}
                onChange={(e) => naturalAudio.setBgmVolume(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-[var(--accent-jade)]"
                aria-label="东方音景音量"
              />
              <span className="w-8 text-right tabular-nums text-[10px] text-[var(--text-muted)]">
                {Math.round(snap.bgmVolume * 100)}%
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={snap.autoSwitchScene}
                  onChange={(e) => naturalAudio.setAutoSwitchScene(e.target.checked)}
                  className="accent-[var(--accent-jade)]"
                />
                <span>随模块自动切换意境音轨</span>
              </label>
              {snap.bgmDucking && (
                <span className="rounded bg-[color-mix(in_srgb,var(--accent-amber)_16%,transparent)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-amber)]">
                  人声闪避中
                </span>
              )}
            </div>

            {snap.bgmError && (
              <p className="rounded-lg border border-[var(--accent-cinnabar)]/35 bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))] px-2.5 py-1.5 text-[10px] text-[var(--accent-cinnabar)]">
                {snap.bgmError}
              </p>
            )}
          </div>

          <hr className="border-[var(--border-color)]" />

          {/* 自然人声引擎（L1 预渲染真声 + L2 BYOK 云端 + L3 连贯本地） */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                <Mic className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                <span>自然人声导引</span>
                <span className="rounded bg-[color-mix(in_srgb,var(--accent-amber)_14%,transparent)] px-1.5 py-0.5 text-[9.5px] font-medium text-[var(--accent-amber)]">
                  {snap.narratingMode === 'static'
                    ? '预渲染真声'
                    : cloudReady
                      ? '云端 TTS'
                      : '本地优选'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  void naturalAudio.speak(
                    'rx-focus-0',
                    '坐姿端正，吸气四拍，止息四拍，呼气四拍，空停四拍。像古砚研墨一样，让心意凝定下来。',
                    { cadence: 'meditative' },
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-amber)]/45 bg-[color-mix(in_srgb,var(--accent-amber)_10%,var(--bg-surface))] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-amber)] hover:border-[var(--accent-amber)]"
              >
                {snap.narratingId === 'rx-focus-0' ? (
                  <>
                    <Square className="h-2.5 w-2.5" /> 停止
                  </>
                ) : (
                  <>
                    <Play className="h-2.5 w-2.5" /> 试听真声
                  </>
                )}
              </button>
            </div>

            <p className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[10px] leading-relaxed text-[var(--text-muted)]">
              6 节导引课与「此刻一键起修」已内置预渲染神经人声 MP3（零 Key 秒播）。macOS 经典细读如需更自然离线音色，可在「系统设置 → 辅助功能 → 朗读内容 → 系统声音」免费下载 <strong>Siri（中文普通话）</strong>。
            </p>

            <div className="space-y-1">
              <label className="flex items-center justify-between text-[10px] font-medium text-[var(--text-muted)]">
                <span>本地兜底音色</span>
                <span className="truncate pl-2 text-[var(--text-secondary)]">
                  当前：{cloudReady ? `云端 ${snap.tts.voice.split(':').pop()}` : snap.activeVoiceLabel}
                </span>
              </label>
              <select
                value={snap.preferredVoiceName}
                onChange={(e) => naturalAudio.setPreferredVoiceName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1.5 text-[11px] text-[var(--text-primary)] focus:border-[var(--accent-jade)] focus:outline-none"
                aria-label="选择自然人声"
              >
                <option value="">自动优选最流畅人声（推荐）</option>
                {voices.slice(0, 24).map((rv) => (
                  <option key={rv.voice.name} value={rv.voice.name}>
                    [{rv.tierLabel}] {rv.voice.name} ({rv.voice.lang})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-medium text-[var(--text-muted)]">语速</span>
              <div className="flex gap-1">
                {RATE_OPTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => naturalAudio.setSpeechRate(r)}
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition ${
                      Math.abs(snap.speechRate - r) < 0.01
                        ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                        : 'border border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            {/* 可选 BYOK 云端真人级 TTS */}
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)]/60">
              <button
                type="button"
                onClick={() => setTtsOpen((v) => !v)}
                className="flex w-full items-center justify-between px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Cloud className="h-3 w-3 text-[var(--accent-indigo)]" />
                  全站云端真人级 TTS（BYOK · 可选）
                  {cloudReady && (
                    <span className="rounded bg-[color-mix(in_srgb,var(--accent-jade)_18%,transparent)] px-1 text-[9px] font-semibold text-[var(--accent-jade)]">
                      已启用
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${ttsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {ttsOpen && (
                <div className="space-y-2 border-t border-[var(--border-color)] p-3 text-[11px]">
                  <label className="flex items-center gap-2 text-[var(--text-primary)]">
                    <input
                      type="checkbox"
                      checked={snap.tts.enabled}
                      onChange={(e) =>
                        naturalAudio.updateCloudTtsConfig({ enabled: e.target.checked })
                      }
                      className="accent-[var(--accent-indigo)]"
                    />
                    <span>启用云端 TTS（自动预取下一段并永久缓存）</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {TTS_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          naturalAudio.updateCloudTtsConfig({
                            enabled: true,
                            baseUrl: p.baseUrl,
                            model: p.model,
                            voice: p.voice,
                            useRelay: p.useRelay,
                          })
                        }
                        className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
                        title={p.hint}
                      >
                        一键填入：{p.label}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-[10px] text-[var(--text-secondary)]">
                    <input
                      type="checkbox"
                      checked={snap.tts.useRelay}
                      onChange={(e) =>
                        naturalAudio.updateCloudTtsConfig({ useRelay: e.target.checked })
                      }
                      className="accent-[var(--accent-indigo)]"
                    />
                    <span>经 wisdom-sync 零密钥中继（解决浏览器 CORS 限制）</span>
                  </label>
                  <input
                    value={snap.tts.baseUrl}
                    onChange={(e) =>
                      naturalAudio.updateCloudTtsConfig({ baseUrl: e.target.value })
                    }
                    placeholder="Base URL，如 https://api.siliconflow.cn/v1"
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px]"
                  />
                  <input
                    type="password"
                    value={snap.tts.apiKey}
                    onChange={(e) =>
                      naturalAudio.updateCloudTtsConfig({ apiKey: e.target.value })
                    }
                    placeholder="API Key（仅保存在本机浏览器）"
                    className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11px]"
                  />
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      value={snap.tts.model}
                      onChange={(e) =>
                        naturalAudio.updateCloudTtsConfig({ model: e.target.value })
                      }
                      placeholder="模型如 gpt-4o-mini-tts"
                      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-[11px]"
                    />
                    <select
                      value={snap.tts.voice}
                      onChange={(e) =>
                        naturalAudio.updateCloudTtsConfig({ voice: e.target.value })
                      }
                      className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-[11px]"
                    >
                      {CLOUD_VOICES.map((v) => (
                        <option key={v.value} value={v.value}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center justify-between pt-0.5 text-[10px] text-[var(--text-muted)]">
                    <span>本地已缓存 {cacheCount} 条语音</span>
                    <button
                      type="button"
                      onClick={() => void handleClearCache()}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-color)] px-1.5 py-0.5 hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)]"
                    >
                      <Trash2 className="h-2.5 w-2.5" /> 清空缓存
                    </button>
                  </div>
                </div>
              )}
            </div>

            {snap.narratingError && (
              <p className="rounded-lg border border-[var(--accent-cinnabar)]/35 bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))] px-2.5 py-1.5 text-[10px] text-[var(--accent-cinnabar)]">
                {snap.narratingError}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

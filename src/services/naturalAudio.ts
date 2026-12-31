/**
 * 《道枢 · DaoShu》音频薄封装 — 复用 shared-core/naturalAudioCore.ts
 * 支持 L1 预渲染真·神经人声 MP3（gemini-3.8-flash-tts · Kore）零延迟离线直出！
 */
import {
  createNaturalAudioEngine,
  isCloudTtsConfigured,
  TTS_PRESETS,
  type CloudTtsConfig,
  type CoreAudioSnapshot,
  type CoreBgmSceneMeta,
  type NarrationCadence,
  type RankedVoice,
  type SpeakOptions,
} from '../shared-core/naturalAudioCore';
import { STATIC_VOICE_IDS } from '../data/staticVoiceIds';

export type DaoBgmSceneId = 'guqin-meditation' | 'bamboo-study' | 'night-rain-zen';
export type DaoAudioSnapshot = CoreAudioSnapshot;
export type { CloudTtsConfig, NarrationCadence, RankedVoice, SpeakOptions };
export { isCloudTtsConfigured, TTS_PRESETS };

export interface DaoBgmSceneMeta extends CoreBgmSceneMeta {
  id: DaoBgmSceneId;
}

export const DAO_BGM_SCENES: DaoBgmSceneMeta[] = [
  {
    id: 'guqin-meditation',
    label: '空山古琴 · 静坐止观',
    shortLabel: '空山古琴',
    description: '丝弦古琴泛音与远山微风，沉静松弛（Flow Music）',
    mood: '58 BPM · 适合调息静坐',
    src: './audio/bgm/guqin-meditation.mp3',
    accentVar: 'var(--accent-jade)',
  },
  {
    id: 'bamboo-study',
    label: '竹林洞箫 · 经典研读',
    shortLabel: '竹林洞箫',
    description: '温润洞箫、轻柔古筝与山涧远声（Flow Music）',
    mood: '64 BPM · 适合细读图谱',
    src: './audio/bgm/bamboo-study.mp3',
    accentVar: 'var(--accent-amber)',
  },
  {
    id: 'night-rain-zen',
    label: '夜雨禅堂 · 睡前内观',
    shortLabel: '夜雨禅堂',
    description: '檐下雨滴与低频古琴余韵，安神归藏（Flow Music）',
    mood: '54 BPM · 适合晚课复盘',
    src: './audio/bgm/night-rain-zen.mp3',
    accentVar: 'var(--accent-indigo)',
  },
];

export const DAO_BGM_SCENE_MAP: Record<DaoBgmSceneId, DaoBgmSceneMeta> = Object.fromEntries(
  DAO_BGM_SCENES.map((s) => [s.id, s]),
) as Record<DaoBgmSceneId, DaoBgmSceneMeta>;

export function suggestBgmForPath(pathname: string): DaoBgmSceneId {
  const clean = pathname.toLowerCase();
  if (clean.startsWith('/practice') || clean.startsWith('/sandbox')) {
    return 'guqin-meditation';
  }
  if (
    clean.startsWith('/study') ||
    clean.startsWith('/dialogue') ||
    clean.startsWith('/resonance')
  ) {
    return 'night-rain-zen';
  }
  return 'bamboo-study';
}

export function mapSoundscapePresetToBgm(presetId: string): DaoBgmSceneId {
  if (presetId.includes('rain') || presetId.includes('night') || presetId.includes('sleep')) {
    return 'night-rain-zen';
  }
  if (presetId.includes('stream') || presetId.includes('study') || presetId.includes('bamboo')) {
    return 'bamboo-study';
  }
  return 'guqin-meditation';
}

export const naturalAudio = createNaturalAudioEngine({
  prefsKey: 'daoshu_audio_prefs_v1',
  ttsDbName: 'daoshu_tts_cache_v1',
  scenes: DAO_BGM_SCENES,
  defaultSceneId: 'bamboo-study',
  defaultSpeechRate: 0.9,
  defaultBgmVolume: 0.36,
  suggestSceneForPath: suggestBgmForPath,
  staticVoiceResolver: (id: string) => {
    const cleanId = id.replace(/^(guided|rx_preview|rx|mv)::/, '');
    return STATIC_VOICE_IDS.has(cleanId) ? `./audio/voice/${cleanId}.mp3` : null;
  },
});

export const {
  playBgm,
  pauseBgm,
  toggleBgm,
  setBgmScene,
  setBgmVolume,
  setAutoSwitchScene,
  notifyRouteChange,
  setPreferredVoiceName,
  setSpeechRate,
  updateCloudTtsConfig,
  clearCloudTtsCache,
  getCloudTtsCacheCount,
  prefetch,
  speak,
  playNarration,
  speakQueue,
  stopNarration,
  getRankedChineseVoices,
  subscribeAudioState,
  getAudioSnapshot,
} = naturalAudio;

/**
 * 道枢 · DaoShu 统一音频引擎（Flow Music 东方实录音景 + 自然人声朗读）
 *
 * 音频分层：
 * 1. 背景音：3 首 Google Flow Music 实录感东方纯器乐（空山古琴 / 竹林洞箫 / 夜雨禅堂），
 *    支持跨路由平滑切换、音量渐变淡入淡出、以及人声开口自动闪避（Auto-Ducking）。
 * 2. 人声朗读：
 *    - 第一优先：可选 BYOK 云端神经 TTS（OpenAI 兼容 /audio/speech，IndexedDB 本地持久缓存）
 *    - 默认兜底：智能评分本地自然/增强中文人声 + 禅修呼吸感断句停顿（meditative / reading / dialogue）
 *
 * 注：功能性敲击提示（起止颂钵、轻木鱼、呼吸音阶）仍保留在 soundEngine.ts。
 */

export type DaoBgmSceneId = 'guqin-meditation' | 'bamboo-study' | 'night-rain-zen';
export type NarrationCadence = 'meditative' | 'reading' | 'dialogue';

export interface DaoBgmSceneMeta {
  id: DaoBgmSceneId;
  label: string;
  shortLabel: string;
  description: string;
  mood: string;
  src: string;
  accentVar: string;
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

export interface CloudTtsConfig {
  enabled: boolean;
  baseUrl: string;
  apiKey: string;
  model: string;
  voice: string;
}

export interface DaoAudioPrefs {
  bgmSceneId: DaoBgmSceneId;
  bgmVolume: number; // 0..1
  autoSwitchScene: boolean;
  preferredVoiceName: string; // empty = auto best natural voice
  speechRate: number; // 0.7..1.2
  tts: CloudTtsConfig;
}

export interface RankedVoice {
  voice: SpeechSynthesisVoice;
  score: number;
  tier: 'neural' | 'enhanced' | 'standard';
  tierLabel: string;
}

export interface DaoAudioSnapshot {
  bgmPlaying: boolean;
  bgmSceneId: DaoBgmSceneId;
  bgmVolume: number;
  bgmDucking: boolean;
  bgmError: string | null;
  autoSwitchScene: boolean;
  narratingId: string | null;
  narratingMode: 'cloud' | 'local' | null;
  narratingError: string | null;
  preferredVoiceName: string;
  speechRate: number;
  activeVoiceLabel: string;
  activeVoiceTier: 'cloud' | 'neural' | 'enhanced' | 'standard';
  speechSupported: boolean;
  tts: CloudTtsConfig;
}

export interface SpeakOptions {
  cadence?: NarrationCadence;
  rate?: number;
  lang?: string;
  onEnded?: () => void;
  onSentenceChange?: (sentence: string, index: number, total: number) => void;
}

const PREFS_KEY = 'daoshu_audio_prefs_v1';
const TTS_DB_NAME = 'daoshu_tts_cache_v1';
const TTS_STORE_NAME = 'clips';

const DEFAULT_PREFS: DaoAudioPrefs = {
  bgmSceneId: 'bamboo-study',
  bgmVolume: 0.36,
  autoSwitchScene: true,
  preferredVoiceName: '',
  speechRate: 0.88,
  tts: {
    enabled: false,
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini-tts',
    voice: 'nova',
  },
};

function loadPrefs(): DaoAudioPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<DaoAudioPrefs>;
    const validScene =
      parsed.bgmSceneId && parsed.bgmSceneId in DAO_BGM_SCENE_MAP
        ? parsed.bgmSceneId
        : DEFAULT_PREFS.bgmSceneId;
    const vol =
      typeof parsed.bgmVolume === 'number' && Number.isFinite(parsed.bgmVolume)
        ? Math.max(0, Math.min(1, parsed.bgmVolume))
        : DEFAULT_PREFS.bgmVolume;
    const rate =
      typeof parsed.speechRate === 'number' && Number.isFinite(parsed.speechRate)
        ? Math.max(0.7, Math.min(1.2, parsed.speechRate))
        : DEFAULT_PREFS.speechRate;
    return {
      bgmSceneId: validScene,
      bgmVolume: vol,
      autoSwitchScene:
        typeof parsed.autoSwitchScene === 'boolean'
          ? parsed.autoSwitchScene
          : DEFAULT_PREFS.autoSwitchScene,
      preferredVoiceName:
        typeof parsed.preferredVoiceName === 'string' ? parsed.preferredVoiceName : '',
      speechRate: rate,
      tts: {
        enabled: Boolean(parsed.tts?.enabled),
        baseUrl:
          typeof parsed.tts?.baseUrl === 'string' && parsed.tts.baseUrl.trim()
            ? parsed.tts.baseUrl.trim()
            : DEFAULT_PREFS.tts.baseUrl,
        apiKey: typeof parsed.tts?.apiKey === 'string' ? parsed.tts.apiKey : '',
        model:
          typeof parsed.tts?.model === 'string' && parsed.tts.model.trim()
            ? parsed.tts.model.trim()
            : DEFAULT_PREFS.tts.model,
        voice:
          typeof parsed.tts?.voice === 'string' && parsed.tts.voice.trim()
            ? parsed.tts.voice.trim()
            : DEFAULT_PREFS.tts.voice,
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(next: DaoAudioPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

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

function scoreChineseVoice(voice: SpeechSynthesisVoice): RankedVoice {
  const name = voice.name;
  const vLang = voice.lang.toLowerCase();

  let score = 0;
  if (vLang === 'zh-cn') score += 75;
  else if (vLang.startsWith('zh-cn')) score += 62;
  else if (vLang.startsWith('zh-tw') || vLang.startsWith('zh-hk')) score += 40;
  else if (vLang.startsWith('zh')) score += 32;

  let isTier1 = false;
  let isTier2 = false;
  if (/natural|neural|online|enhanced|premium|siri|wavenet|studio/i.test(name)) {
    score += 110;
    isTier1 = true;
  } else if (
    /xiaoxiao|xiaoyi|yunxi|yunyang|yunjian|yunxia|yating|tingting|ting-ting|meijia|sinji|sin-ji|kangkang|yaoyao|google/i.test(
      name,
    )
  ) {
    score += 55;
    isTier2 = true;
  }

  // Soft warm voices tend to suit Eastern contemplation better
  if (/xiaoxiao|yunxi|yating|tingting|ting-ting|meijia|siri/i.test(name)) {
    score += 15;
  }

  if (/compact|espeak|fred|zarvox|albert|bells|boing|bubbles|cellos|whisper|bad news|good news/i.test(name)) {
    score -= 95;
  }
  if (!voice.localService) {
    score += 14;
  }

  const tier: RankedVoice['tier'] = isTier1 ? 'neural' : isTier2 ? 'enhanced' : 'standard';
  const tierLabel = isTier1 ? '神经自然' : isTier2 ? '高清' : '系统';
  return { voice, score, tier, tierLabel };
}

export function getRankedChineseVoices(): RankedVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  let all: SpeechSynthesisVoice[] = [];
  try {
    all = window.speechSynthesis.getVoices();
  } catch {
    all = [];
  }
  const zhOnly = all.filter((v) => v.lang.toLowerCase().startsWith('zh'));
  const pool = zhOnly.length > 0 ? zhOnly : all;
  return pool.map(scoreChineseVoice).sort((a, b) => b.score - a.score);
}

export function isCloudTtsConfigured(tts: CloudTtsConfig): boolean {
  return Boolean(
    tts.enabled && tts.baseUrl.trim() && tts.apiKey.trim() && tts.model.trim() && tts.voice.trim(),
  );
}

function cleanMarkupForSpeech(text: string): string {
  return text
    .replace(/\[\[[^|]+\|([^\]]+)\]\]/g, '$1')
    .replace(/[*_`#>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitByCadence(text: string, cadence: NarrationCadence): string[] {
  const cleaned = cleanMarkupForSpeech(text);
  if (!cleaned) return [];

  if (cadence === 'meditative') {
    // 禅修呼吸感断句：在句号/分号及较长逗号处留白，让听者有吸气与沉入的空间
    const majorParts = cleaned.match(/[^。！？；\n]+[。！？；\n]*/g) ?? [cleaned];
    const result: string[] = [];
    for (const part of majorParts) {
      const p = part.trim();
      if (!p) continue;
      if (p.length <= 28) {
        result.push(p);
      } else {
        const subParts = p.match(/[^，,]+[，,]*/g) ?? [p];
        let buf = '';
        for (const sub of subParts) {
          const s = sub.trim();
          if (!s) continue;
          if (buf && buf.length + s.length > 26) {
            result.push(buf);
            buf = s;
          } else {
            buf = buf ? `${buf}${s}` : s;
          }
        }
        if (buf) result.push(buf);
      }
    }
    return result;
  }

  const maxLen = cadence === 'reading' ? 120 : 140;
  const parts = cleaned.match(/[^。！？；.!?\n]+[。！？；.!?\n]*/g) ?? [cleaned];
  const merged: string[] = [];
  let buf = '';
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (buf.length + trimmed.length <= maxLen) {
      buf = buf ? `${buf} ${trimmed}` : trimmed;
    } else {
      if (buf) merged.push(buf);
      buf = trimmed;
    }
  }
  if (buf) merged.push(buf);
  return merged;
}

function getPauseMs(cadence: NarrationCadence, prevSentence: string): number {
  const isStrongEnd = /[。！？!?]$/.test(prevSentence.trim());
  if (cadence === 'meditative') return isStrongEnd ? 560 : 320;
  if (cadence === 'reading') return isStrongEnd ? 320 : 200;
  return 190;
}

// ---------- IndexedDB Cache for Optional Cloud TTS ----------
function openTtsDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(TTS_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(TTS_STORE_NAME)) {
          db.createObjectStore(TTS_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function hashKey(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `daotts_${(h >>> 0).toString(16)}_${str.length}`;
}

async function getCachedClip(key: string): Promise<Blob | null> {
  const db = await openTtsDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(TTS_STORE_NAME, 'readonly');
      const req = tx.objectStore(TTS_STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putCachedClip(key: string, blob: Blob): Promise<void> {
  const db = await openTtsDb();
  if (!db) return;
  try {
    const tx = db.transaction(TTS_STORE_NAME, 'readwrite');
    tx.objectStore(TTS_STORE_NAME).put(blob, key);
  } catch {
    // ignore cache write errors
  }
}

export async function clearCloudTtsCache(): Promise<void> {
  const db = await openTtsDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(TTS_STORE_NAME, 'readwrite');
      tx.objectStore(TTS_STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCloudTtsCacheCount(): Promise<number> {
  const db = await openTtsDb();
  if (!db) return 0;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(TTS_STORE_NAME, 'readonly');
      const req = tx.objectStore(TTS_STORE_NAME).count();
      req.onsuccess = () => resolve(typeof req.result === 'number' ? req.result : 0);
      req.onerror = () => resolve(0);
    } catch {
      resolve(0);
    }
  });
}

// ---------- Singleton Controller ----------
let prefs: DaoAudioPrefs = loadPrefs();
let bgmAudio: HTMLAudioElement | null = null;
let bgmFadeRaf: number | null = null;
let bgmPlaying = false;
let bgmDucking = false;
let bgmError: string | null = null;

let narratingId: string | null = null;
let narratingMode: 'cloud' | 'local' | null = null;
let narratingError: string | null = null;
let sessionToken = 0;
let pauseTimer: number | null = null;
let cloudAudioEl: HTMLAudioElement | null = null;
let cloudObjectUrl: string | null = null;

const listeners = new Set<() => void>();

function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function getActiveVoiceInfo(): {
  label: string;
  tier: DaoAudioSnapshot['activeVoiceTier'];
} {
  if (isCloudTtsConfigured(prefs.tts)) {
    return { label: `云端真人 · ${prefs.tts.voice}`, tier: 'cloud' };
  }
  const ranked = getRankedChineseVoices();
  if (prefs.preferredVoiceName) {
    const found = ranked.find((r) => r.voice.name === prefs.preferredVoiceName);
    if (found) return { label: `${found.voice.name}（${found.tierLabel}）`, tier: found.tier };
  }
  if (ranked[0]) {
    return { label: `${ranked[0].voice.name}（${ranked[0].tierLabel}）`, tier: ranked[0].tier };
  }
  return { label: '系统默认语音', tier: 'standard' };
}

function buildSnapshot(): DaoAudioSnapshot {
  const voiceInfo = getActiveVoiceInfo();
  return {
    bgmPlaying,
    bgmSceneId: prefs.bgmSceneId,
    bgmVolume: prefs.bgmVolume,
    bgmDucking,
    bgmError,
    autoSwitchScene: prefs.autoSwitchScene,
    narratingId,
    narratingMode,
    narratingError,
    preferredVoiceName: prefs.preferredVoiceName,
    speechRate: prefs.speechRate,
    activeVoiceLabel: voiceInfo.label,
    activeVoiceTier: voiceInfo.tier,
    speechSupported: isSpeechSupported() || isCloudTtsConfigured(prefs.tts),
    tts: { ...prefs.tts },
  };
}

let cachedSnapshot: DaoAudioSnapshot = buildSnapshot();

function emit(): void {
  cachedSnapshot = buildSnapshot();
  listeners.forEach((fn) => fn());
}

export function subscribeAudioState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAudioSnapshot(): DaoAudioSnapshot {
  return cachedSnapshot;
}

function ensureBgmElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!bgmAudio) {
    bgmAudio = new Audio();
    bgmAudio.loop = true;
    bgmAudio.preload = 'none';
    bgmAudio.volume = 0;
    bgmAudio.addEventListener('error', () => {
      bgmError = '当前东方音景未能加载，请稍后重试或切换其他音轨。';
      bgmPlaying = false;
      emit();
    });
  }
  return bgmAudio;
}

function fadeBgmTo(targetVol: number, durationMs = 450, onDone?: () => void): void {
  const el = bgmAudio;
  if (!el) {
    onDone?.();
    return;
  }
  if (bgmFadeRaf !== null) {
    window.cancelAnimationFrame(bgmFadeRaf);
    bgmFadeRaf = null;
  }
  const startVol = el.volume;
  const clampedTarget = Math.max(0, Math.min(1, targetVol));
  const startTime = performance.now();

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / Math.max(1, durationMs));
    el.volume = startVol + (clampedTarget - startVol) * progress;
    if (progress < 1) {
      bgmFadeRaf = window.requestAnimationFrame(step);
    } else {
      bgmFadeRaf = null;
      onDone?.();
    }
  };
  bgmFadeRaf = window.requestAnimationFrame(step);
}

function effectiveBgmVolume(): number {
  return bgmDucking ? prefs.bgmVolume * 0.28 : prefs.bgmVolume;
}

export async function playBgm(sceneId?: DaoBgmSceneId): Promise<void> {
  const el = ensureBgmElement();
  if (!el) return;
  bgmError = null;
  const targetId = sceneId ?? prefs.bgmSceneId;
  const meta = DAO_BGM_SCENE_MAP[targetId] ?? DAO_BGM_SCENES[0];
  if (targetId !== prefs.bgmSceneId) {
    prefs = { ...prefs, bgmSceneId: targetId };
    savePrefs(prefs);
  }
  const targetSrc = meta.src;
  const needsSwitch = !el.getAttribute('src') || el.getAttribute('src') !== targetSrc;

  try {
    if (needsSwitch) {
      el.src = targetSrc;
      el.load();
    }
    if (el.paused) {
      el.volume = 0;
    }
    await el.play();
    bgmPlaying = true;
    fadeBgmTo(effectiveBgmVolume(), 650);
    emit();
  } catch {
    bgmPlaying = false;
    bgmError = '浏览器拦截了自动播放，请轻点播放按钮开启东方音景。';
    emit();
  }
}

export function pauseBgm(): void {
  const el = bgmAudio;
  bgmPlaying = false;
  if (!el) {
    emit();
    return;
  }
  fadeBgmTo(0, 340, () => {
    if (!bgmPlaying) el.pause();
  });
  emit();
}

export async function toggleBgm(): Promise<void> {
  if (bgmPlaying) pauseBgm();
  else await playBgm();
}

export async function setBgmScene(
  sceneId: DaoBgmSceneId,
  autoPlayIfPaused = false,
): Promise<void> {
  if (sceneId === prefs.bgmSceneId && (bgmPlaying || !autoPlayIfPaused)) return;
  const wasPlaying = bgmPlaying;
  prefs = { ...prefs, bgmSceneId: sceneId };
  savePrefs(prefs);
  emit();
  if (wasPlaying || autoPlayIfPaused) {
    await playBgm(sceneId);
  } else if (bgmAudio) {
    bgmAudio.src = DAO_BGM_SCENE_MAP[sceneId].src;
  }
}

export function setBgmVolume(volume: number): void {
  const clamped = Math.max(0, Math.min(1, volume));
  prefs = { ...prefs, bgmVolume: clamped };
  savePrefs(prefs);
  if (bgmPlaying && bgmAudio) {
    fadeBgmTo(effectiveBgmVolume(), 120);
  }
  emit();
}

export function setAutoSwitchScene(enabled: boolean): void {
  prefs = { ...prefs, autoSwitchScene: enabled };
  savePrefs(prefs);
  emit();
}

export function notifyRouteChange(pathname: string): void {
  if (!prefs.autoSwitchScene) return;
  const suggested = suggestBgmForPath(pathname);
  if (suggested === prefs.bgmSceneId) return;
  if (bgmPlaying) {
    void setBgmScene(suggested, false);
  } else {
    prefs = { ...prefs, bgmSceneId: suggested };
    savePrefs(prefs);
    emit();
  }
}

export function setPreferredVoiceName(name: string): void {
  prefs = { ...prefs, preferredVoiceName: name };
  savePrefs(prefs);
  emit();
}

export function setSpeechRate(rate: number): void {
  const clamped = Math.max(0.7, Math.min(1.2, rate));
  prefs = { ...prefs, speechRate: clamped };
  savePrefs(prefs);
  emit();
}

export function updateCloudTtsConfig(patch: Partial<CloudTtsConfig>): void {
  prefs = { ...prefs, tts: { ...prefs.tts, ...patch } };
  savePrefs(prefs);
  emit();
}

function setDucking(active: boolean): void {
  if (bgmDucking === active) return;
  bgmDucking = active;
  if (bgmPlaying && bgmAudio) {
    fadeBgmTo(effectiveBgmVolume(), active ? 260 : 600);
  }
  emit();
}

export function stopNarration(): void {
  sessionToken += 1;
  if (pauseTimer !== null) {
    window.clearTimeout(pauseTimer);
    pauseTimer = null;
  }
  if (cloudAudioEl) {
    try {
      cloudAudioEl.pause();
      cloudAudioEl.removeAttribute('src');
    } catch {
      // ignore
    }
    cloudAudioEl = null;
  }
  if (cloudObjectUrl) {
    URL.revokeObjectURL(cloudObjectUrl);
    cloudObjectUrl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  narratingId = null;
  narratingMode = null;
  setDucking(false);
  emit();
}

async function speakWithCloudTts(
  text: string,
  rate: number,
  token: number,
  onComplete: () => void,
): Promise<boolean> {
  if (!isCloudTtsConfigured(prefs.tts)) return false;
  const cleanText = cleanMarkupForSpeech(text);
  if (!cleanText) return false;

  const cacheKey = hashKey(`${prefs.tts.model}|${prefs.tts.voice}|${cleanText}`);
  let blob = await getCachedClip(cacheKey);

  if (!blob) {
    const base = prefs.tts.baseUrl.trim().replace(/\/+$/, '');
    const res = await fetch(`${base}/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${prefs.tts.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: prefs.tts.model.trim(),
        voice: prefs.tts.voice.trim(),
        input: cleanText.slice(0, 4000),
        speed: Math.max(0.75, Math.min(1.25, rate)),
        response_format: 'mp3',
      }),
    });
    if (!res.ok) {
      throw new Error(`云端 TTS 返回 HTTP ${res.status}，已自动回退本地自然人声。`);
    }
    blob = await res.blob();
    void putCachedClip(cacheKey, blob);
  }

  if (token !== sessionToken) return true;

  cloudObjectUrl = URL.createObjectURL(blob);
  cloudAudioEl = new Audio(cloudObjectUrl);
  cloudAudioEl.playbackRate = 1.0;
  narratingMode = 'cloud';
  emit();

  return new Promise((resolve) => {
    const el = cloudAudioEl;
    if (!el) {
      resolve(false);
      return;
    }
    el.onended = () => {
      if (token === sessionToken) onComplete();
      resolve(true);
    };
    el.onerror = () => {
      resolve(false);
    };
    el.play().catch(() => resolve(false));
  });
}

function speakLocally(
  text: string,
  cadence: NarrationCadence,
  rate: number,
  lang: string,
  token: number,
  onComplete: () => void,
  onSentenceChange?: (sentence: string, index: number, total: number) => void,
): void {
  if (!isSpeechSupported()) {
    narratingError = '当前浏览器暂不支持语音朗读，建议使用新版 Chrome / Safari / Edge 或配置云端 TTS。';
    stopNarration();
    return;
  }

  const sentences = splitByCadence(text, cadence);
  if (sentences.length === 0) {
    stopNarration();
    return;
  }

  narratingMode = 'local';
  const ranked = getRankedChineseVoices();
  const chosenVoice =
    (prefs.preferredVoiceName
      ? ranked.find((r) => r.voice.name === prefs.preferredVoiceName)?.voice
      : undefined) ?? ranked[0]?.voice;
  emit();

  const speakAt = (idx: number) => {
    if (token !== sessionToken) return;
    if (idx >= sentences.length) {
      onComplete();
      return;
    }
    const sentence = sentences[idx];
    onSentenceChange?.(sentence, idx, sentences.length);
    const utter = new SpeechSynthesisUtterance(sentence);
    utter.lang = chosenVoice?.lang || lang;
    utter.rate = Math.max(0.7, Math.min(1.25, rate));
    utter.pitch = cadence === 'meditative' ? 0.96 : 0.99;
    utter.volume = 0.95;
    if (chosenVoice) utter.voice = chosenVoice;

    utter.onend = () => {
      if (token !== sessionToken) return;
      if (idx + 1 < sentences.length) {
        pauseTimer = window.setTimeout(() => {
          pauseTimer = null;
          speakAt(idx + 1);
        }, getPauseMs(cadence, sentence));
      } else {
        onComplete();
      }
    };
    utter.onerror = (ev) => {
      if (token !== sessionToken) return;
      if (ev.error === 'canceled' || ev.error === 'interrupted') return;
      narratingError = '语音播报中断，可在右上角音频控制台切换其他自然人声。';
      stopNarration();
    };
    try {
      window.speechSynthesis.speak(utter);
    } catch {
      narratingError = '浏览器暂时无法启动自然语音播报。';
      stopNarration();
    }
  };

  speakAt(0);
}

/**
 * 统一自然人声朗读（再次以同一 id 调用时自动切换为停止）
 */
export async function speak(
  id: string,
  text: string,
  options: SpeakOptions = {},
): Promise<void> {
  if (narratingId === id) {
    stopNarration();
    return;
  }
  stopNarration();
  const token = sessionToken;
  const cadence: NarrationCadence = options.cadence ?? 'reading';
  const defaultRate =
    cadence === 'meditative' ? Math.min(prefs.speechRate, 0.86) : prefs.speechRate;
  const effectiveRate = options.rate ?? defaultRate;
  const lang = options.lang ?? 'zh-CN';

  narratingId = id;
  narratingError = null;
  setDucking(true);
  emit();

  const finish = () => {
    if (token !== sessionToken) return;
    narratingId = null;
    narratingMode = null;
    setDucking(false);
    emit();
    options.onEnded?.();
  };

  if (isCloudTtsConfigured(prefs.tts)) {
    try {
      const ok = await speakWithCloudTts(text, effectiveRate, token, finish);
      if (ok) return;
    } catch (err) {
      if (token !== sessionToken) return;
      narratingError =
        err instanceof Error ? err.message : '云端 TTS 调用失败，已自动回退本地自然人声。';
      emit();
    }
  }

  if (token !== sessionToken) return;
  speakLocally(text, cadence, effectiveRate, lang, token, finish, options.onSentenceChange);
}

/**
 * 无切换语义的强制播报（适合导引课翻段 / 招式自动推进，始终从头播放新段落）
 */
export async function playNarration(
  id: string,
  text: string,
  options: SpeakOptions = {},
): Promise<void> {
  stopNarration();
  return speak(id, text, options);
}

export const naturalAudio = {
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
  speak,
  playNarration,
  stopNarration,
  getRankedChineseVoices,
  subscribeAudioState,
  getAudioSnapshot,
  isCloudTtsConfigured,
};

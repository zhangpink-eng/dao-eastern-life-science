import type { BreathPhaseType } from '../types/cultivation';

/**
 * 纯前端 Web Audio API 东方修心声景引擎（100% 离线可用）
 * V1.0：温暖颂钵敲击声、轻木鱼节拍、呼吸引导柔和音阶提示。
 * V2.0：5 轨东方声景混音引擎（夜雨 / 松风 / 听溪 / 古琴 / α波暖音）。
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // ignore resume errors before user gesture
    });
  }
  return sharedCtx;
}

export interface SingingBowlOptions {
  /** 基频 Hz，默认 220Hz（温暖 A3 颂钵） */
  pitch?: number;
  /** 余韵时长（秒），默认 5.2s */
  duration?: number;
  /** 音量 0–1，默认 0.32 */
  volume?: number;
}

/**
 * 温暖西藏颂钵敲击声：叠加基频、轻微拍频及金属泛音，柔和起音、绵长衰减。
 */
export function playSingingBowl(options: SingingBowlOptions = {}): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const baseFreq = options.pitch ?? 220;
  const duration = options.duration ?? 5.2;
  const volume = Math.max(0, Math.min(1, options.volume ?? 0.32));

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(volume, now + 0.035);
  masterGain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
  masterGain.connect(ctx.destination);

  // 颂钵泛音比例（含轻微拍频营造“嗡鸣”律动）
  const partials: Array<{ ratio: number; gain: number; decay: number }> = [
    { ratio: 1.0, gain: 0.65, decay: duration },
    { ratio: 1.007, gain: 0.32, decay: duration * 0.92 },
    { ratio: 2.756, gain: 0.24, decay: duration * 0.62 },
    { ratio: 2.771, gain: 0.14, decay: duration * 0.58 },
    { ratio: 5.404, gain: 0.08, decay: duration * 0.34 },
  ];

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const partialGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * p.ratio, now);

    partialGain.gain.setValueAtTime(0.0001, now);
    partialGain.gain.linearRampToValueAtTime(p.gain, now + 0.02);
    partialGain.gain.exponentialRampToValueAtTime(0.0005, now + p.decay);

    osc.connect(partialGain);
    partialGain.connect(masterGain);
    osc.start(now);
    osc.stop(now + p.decay + 0.05);
  }
}

export interface WoodenFishOptions {
  /** 主共振频率 Hz，默认 520Hz */
  pitch?: number;
  /** 音量 0–1，默认 0.26 */
  volume?: number;
}

/**
 * 轻木鱼节拍：温润空腔木质共鸣，用于定心节拍、数息或经行提示。
 */
export function playWoodenFish(options: WoodenFishOptions = {}): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const baseFreq = options.pitch ?? 520;
  const volume = Math.max(0, Math.min(1, options.volume ?? 0.26));

  // 主体木腔共振
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(baseFreq * 1.18, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.035);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, now + 0.16);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(baseFreq * 1.15, now);
  filter.Q.setValueAtTime(4.2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.22);

  // 轻触木槌瞬态高音
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'sine';
  clickOsc.frequency.setValueAtTime(baseFreq * 2.4, now);
  clickGain.gain.setValueAtTime(volume * 0.28, now);
  clickGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.025);
  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(now);
  clickOsc.stop(now + 0.035);
}

/**
 * 呼吸引导柔和音阶提示（五声音阶：宫商角徵羽），闭目调息时仅凭听觉即可分辨阶段。
 * - inhale: 柔和上行双音（C4 → G4）
 * - holdIn: 平稳清亮单音（A4）
 * - exhale: 柔和下行双音（G4 → C4）
 * - holdOut: 沉静归根低音（G3）
 */
export function playBreathCue(phase: BreathPhaseType, volume = 0.2): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const vol = Math.max(0, Math.min(1, volume));

  const playNote = (freq: number, startOffset: number, dur: number, amp: number) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + startOffset);

    g.gain.setValueAtTime(0.0001, now + startOffset);
    g.gain.linearRampToValueAtTime(vol * amp, now + startOffset + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0006, now + startOffset + dur);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.05);
  };

  switch (phase) {
    case 'inhale':
      playNote(261.63, 0, 0.55, 0.8); // C4
      playNote(392.0, 0.14, 0.75, 0.72); // G4
      break;
    case 'holdIn':
      playNote(440.0, 0, 0.65, 0.65); // A4
      break;
    case 'exhale':
      playNote(392.0, 0, 0.55, 0.75); // G4
      playNote(261.63, 0.16, 0.85, 0.8); // C4
      break;
    case 'holdOut':
      playNote(196.0, 0, 0.7, 0.65); // G3
      break;
  }
}

/**
 * 静坐开始/收功组合提示（起坐单钵，收功三轻钵）
 */
export function playSessionBell(kind: 'start' | 'end', volume = 0.3): void {
  if (kind === 'start') {
    playSingingBowl({ pitch: 220, duration: 5.5, volume });
    return;
  }
  playSingingBowl({ pitch: 220, duration: 4.5, volume });
  setTimeout(() => playSingingBowl({ pitch: 261.63, duration: 4.8, volume: volume * 0.88 }), 900);
  setTimeout(() => playSingingBowl({ pitch: 196.0, duration: 6.0, volume: volume * 0.92 }), 1900);
}

/* ============================================================================
 * V2.0 纯前端 Web Audio 5 轨东方声景混音引擎
 * ========================================================================== */

export type SoundscapeTrackId = 'rain' | 'wind' | 'stream' | 'guqin' | 'alpha';

export interface SoundscapePreset {
  id: string;
  name: string;
  subtitle: string;
  levels: Record<SoundscapeTrackId, number>;
}

export const SOUNDSCAPE_PRESETS: SoundscapePreset[] = [
  {
    id: 'rainy-night',
    name: '雨夜观心',
    subtitle: '细雨打蕉 · 偶拨清琴 · 安顿心神',
    levels: {
      rain: 0.62,
      wind: 0.18,
      stream: 0,
      guqin: 0.32,
      alpha: 0.12,
    },
  },
  {
    id: 'pine-stream',
    name: '松风听溪',
    subtitle: '松涛轻拂 · 山涧清音 · 澄澈通透',
    levels: {
      rain: 0,
      wind: 0.48,
      stream: 0.56,
      guqin: 0.24,
      alpha: 0,
    },
  },
  {
    id: 'deep-alpha',
    name: '松静深潜',
    subtitle: '10Hz α波暖音 · 微风托底 · 深层止观',
    levels: {
      rain: 0.2,
      wind: 0.24,
      stream: 0,
      guqin: 0,
      alpha: 0.55,
    },
  },
];

interface ActiveTrackHandle {
  gain: GainNode;
  generation: number;
  cleanupTimer: number | null;
  stopAndDisconnect: () => void;
}

const DEFAULT_LEVELS: Record<SoundscapeTrackId, number> = {
  rain: 0,
  wind: 0,
  stream: 0,
  guqin: 0,
  alpha: 0,
};

// 柔和五声音阶（D 大调羽宫泛音感：D3 E3 G3 A3 B3 D4 E4 G4 A4）
const GUQIN_PENTATONIC_HZ = [
  146.83, // D3
  164.81, // E3
  196.0, // G3
  220.0, // A3
  246.94, // B3
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
];

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const out = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
    b6 = white * 0.115926;
  }
  return buffer;
}

function createWhiteNoiseBuffer(ctx: AudioContext, seconds = 2.5): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const out = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    out[i] = (Math.random() * 2 - 1) * 0.25;
  }
  return buffer;
}

function safeDisconnect(node: AudioNode | null | undefined): void {
  if (!node) return;
  try {
    node.disconnect();
  } catch {
    // ignore already disconnected nodes
  }
}

function safeStop(node: AudioScheduledSourceNode | null | undefined): void {
  if (!node) return;
  try {
    node.stop();
  } catch {
    // ignore already stopped nodes
  }
}

class SoundscapeEngine {
  private levels: Record<SoundscapeTrackId, number> = { ...DEFAULT_LEVELS };
  private handles: Partial<Record<SoundscapeTrackId, ActiveTrackHandle>> = {};
  private generations: Record<SoundscapeTrackId, number> = {
    rain: 0,
    wind: 0,
    stream: 0,
    guqin: 0,
    alpha: 0,
  };
  private pinkBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;

  private getPinkBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.pinkBuffer || this.pinkBuffer.sampleRate !== ctx.sampleRate) {
      this.pinkBuffer = createPinkNoiseBuffer(ctx, 4);
    }
    return this.pinkBuffer;
  }

  private getWhiteBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.whiteBuffer || this.whiteBuffer.sampleRate !== ctx.sampleRate) {
      this.whiteBuffer = createWhiteNoiseBuffer(ctx, 3);
    }
    return this.whiteBuffer;
  }

  private buildRainTrack(ctx: AudioContext, masterGain: GainNode): () => void {
    const source = ctx.createBufferSource();
    source.buffer = this.getPinkBuffer(ctx);
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(1450, ctx.currentTime);
    lowpass.Q.setValueAtTime(0.6, ctx.currentTime);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(180, ctx.currentTime);

    // 极轻微雨势起伏
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(0.11, ctx.currentTime);
    const shimmerDepth = ctx.createGain();
    shimmerDepth.gain.setValueAtTime(220, ctx.currentTime);
    shimmer.connect(shimmerDepth);
    shimmerDepth.connect(lowpass.frequency);

    const normGain = ctx.createGain();
    normGain.gain.setValueAtTime(0.75, ctx.currentTime);

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(normGain);
    normGain.connect(masterGain);

    source.start();
    shimmer.start();

    return () => {
      safeStop(source);
      safeStop(shimmer);
      safeDisconnect(source);
      safeDisconnect(shimmer);
      safeDisconnect(shimmerDepth);
      safeDisconnect(highpass);
      safeDisconnect(lowpass);
      safeDisconnect(normGain);
      safeDisconnect(masterGain);
    };
  }

  private buildWindTrack(ctx: AudioContext, masterGain: GainNode): () => void {
    const source = ctx.createBufferSource();
    source.buffer = this.getPinkBuffer(ctx);
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(380, ctx.currentTime);
    bandpass.Q.setValueAtTime(1.5, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.085, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(190, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);

    const levelLfo = ctx.createOscillator();
    levelLfo.type = 'sine';
    levelLfo.frequency.setValueAtTime(0.06, ctx.currentTime);
    const levelLfoDepth = ctx.createGain();
    levelLfoDepth.gain.setValueAtTime(0.28, ctx.currentTime);

    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0.85, ctx.currentTime);
    levelLfo.connect(levelLfoDepth);
    levelLfoDepth.connect(breathGain.gain);

    source.connect(bandpass);
    bandpass.connect(breathGain);
    breathGain.connect(masterGain);

    source.start();
    lfo.start();
    levelLfo.start();

    return () => {
      safeStop(source);
      safeStop(lfo);
      safeStop(levelLfo);
      safeDisconnect(source);
      safeDisconnect(lfo);
      safeDisconnect(lfoGain);
      safeDisconnect(levelLfo);
      safeDisconnect(levelLfoDepth);
      safeDisconnect(bandpass);
      safeDisconnect(breathGain);
      safeDisconnect(masterGain);
    };
  }

  private buildStreamTrack(ctx: AudioContext, masterGain: GainNode): () => void {
    const source = ctx.createBufferSource();
    source.buffer = this.getWhiteBuffer(ctx);
    source.loop = true;

    const band1 = ctx.createBiquadFilter();
    band1.type = 'bandpass';
    band1.frequency.setValueAtTime(1150, ctx.currentTime);
    band1.Q.setValueAtTime(0.9, ctx.currentTime);

    const band2 = ctx.createBiquadFilter();
    band2.type = 'bandpass';
    band2.frequency.setValueAtTime(2450, ctx.currentTime);
    band2.Q.setValueAtTime(1.2, ctx.currentTime);

    const bubbleLfo = ctx.createOscillator();
    bubbleLfo.type = 'sine';
    bubbleLfo.frequency.setValueAtTime(0.42, ctx.currentTime);
    const bubbleDepth = ctx.createGain();
    bubbleDepth.gain.setValueAtTime(420, ctx.currentTime);
    bubbleLfo.connect(bubbleDepth);
    bubbleDepth.connect(band2.frequency);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.28, ctx.currentTime);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.18, ctx.currentTime);

    source.connect(band1);
    source.connect(band2);
    band1.connect(g1);
    band2.connect(g2);
    g1.connect(masterGain);
    g2.connect(masterGain);

    source.start();
    bubbleLfo.start();

    return () => {
      safeStop(source);
      safeStop(bubbleLfo);
      safeDisconnect(source);
      safeDisconnect(bubbleLfo);
      safeDisconnect(bubbleDepth);
      safeDisconnect(band1);
      safeDisconnect(band2);
      safeDisconnect(g1);
      safeDisconnect(g2);
      safeDisconnect(masterGain);
    };
  }

  private buildGuqinTrack(ctx: AudioContext, masterGain: GainNode): () => void {
    let disposed = false;
    let timerId: number | null = null;
    const activeOscs = new Set<OscillatorNode>();

    const pluck = (freq: number, delaySec = 0, duration = 4.6, amp = 0.28) => {
      if (disposed || ctx.state === 'closed') return;
      const now = ctx.currentTime + delaySec;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 4.5, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.4), now + duration * 0.7);
      filter.Q.setValueAtTime(1.1, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(amp, now + 0.025);
      env.gain.exponentialRampToValueAtTime(amp * 0.35, now + 0.45);
      env.gain.exponentialRampToValueAtTime(0.0005, now + duration);

      // 基频暖三角波 + 柔和泛音正弦波
      const fundamental = ctx.createOscillator();
      fundamental.type = 'triangle';
      // 模拟古琴微幅按弦滑音定音
      fundamental.frequency.setValueAtTime(freq * 0.992, now);
      fundamental.frequency.exponentialRampToValueAtTime(freq, now + 0.09);

      const overtone = ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.26, now);

      fundamental.connect(filter);
      overtone.connect(overtoneGain);
      overtoneGain.connect(filter);
      filter.connect(env);
      env.connect(masterGain);

      activeOscs.add(fundamental);
      activeOscs.add(overtone);

      fundamental.onended = () => {
        activeOscs.delete(fundamental);
        safeDisconnect(fundamental);
        safeDisconnect(filter);
        safeDisconnect(env);
      };
      overtone.onended = () => {
        activeOscs.delete(overtone);
        safeDisconnect(overtone);
        safeDisconnect(overtoneGain);
      };

      fundamental.start(now);
      overtone.start(now);
      fundamental.stop(now + duration + 0.08);
      overtone.stop(now + duration + 0.08);
    };

    const scheduleNext = (initial = false) => {
      if (disposed) return;
      const delayMs = initial ? 450 : 2800 + Math.floor(Math.random() * 3400);
      timerId = window.setTimeout(() => {
        if (disposed) return;
        const idx = Math.floor(Math.random() * GUQIN_PENTATONIC_HZ.length);
        const note = GUQIN_PENTATONIC_HZ[idx];
        pluck(note, 0, 4.8 + Math.random() * 1.4, 0.28);

        // 偶尔轻带一声五度或八度余韵，增加东方留白韵味
        if (Math.random() > 0.48) {
          const pairIdx = Math.min(
            GUQIN_PENTATONIC_HZ.length - 1,
            idx + (Math.random() > 0.5 ? 2 : 3),
          );
          pluck(GUQIN_PENTATONIC_HZ[pairIdx], 0.42 + Math.random() * 0.55, 4.2, 0.16);
        }
        scheduleNext(false);
      }, delayMs);
    };

    scheduleNext(true);

    return () => {
      disposed = true;
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
      activeOscs.forEach((osc) => {
        safeStop(osc);
        safeDisconnect(osc);
      });
      activeOscs.clear();
      safeDisconnect(masterGain);
    };
  }

  private buildAlphaTrack(ctx: AudioContext, masterGain: GainNode): () => void {
    const now = ctx.currentTime;

    // 温和低频暖音载波（174Hz 根音 + 261Hz 纯五度泛音）
    const carrier1 = ctx.createOscillator();
    carrier1.type = 'sine';
    carrier1.frequency.setValueAtTime(174.0, now);

    const carrier2 = ctx.createOscillator();
    carrier2.type = 'sine';
    carrier2.frequency.setValueAtTime(261.0, now);

    const c1Gain = ctx.createGain();
    c1Gain.gain.setValueAtTime(0.18, now);
    const c2Gain = ctx.createGain();
    c2Gain.gain.setValueAtTime(0.08, now);

    // 10Hz 温和振幅调制（非刺耳双耳强拍，外放与耳机皆宜）
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(0.68, now);

    const alphaLfo = ctx.createOscillator();
    alphaLfo.type = 'sine';
    alphaLfo.frequency.setValueAtTime(10.0, now);
    const alphaDepth = ctx.createGain();
    alphaDepth.gain.setValueAtTime(0.26, now);

    alphaLfo.connect(alphaDepth);
    alphaDepth.connect(modGain.gain);

    carrier1.connect(c1Gain);
    carrier2.connect(c2Gain);
    c1Gain.connect(modGain);
    c2Gain.connect(modGain);
    modGain.connect(masterGain);

    carrier1.start();
    carrier2.start();
    alphaLfo.start();

    return () => {
      safeStop(carrier1);
      safeStop(carrier2);
      safeStop(alphaLfo);
      safeDisconnect(carrier1);
      safeDisconnect(carrier2);
      safeDisconnect(alphaLfo);
      safeDisconnect(c1Gain);
      safeDisconnect(c2Gain);
      safeDisconnect(alphaDepth);
      safeDisconnect(modGain);
      safeDisconnect(masterGain);
    };
  }

  private startTrack(id: SoundscapeTrackId, targetVolume: number): void {
    const ctx = getAudioContext();
    if (!ctx) return;

    const existing = this.handles[id];
    if (existing) {
      if (existing.cleanupTimer !== null) {
        window.clearTimeout(existing.cleanupTimer);
        existing.cleanupTimer = null;
      }
      const now = ctx.currentTime;
      existing.gain.gain.cancelScheduledValues(now);
      existing.gain.gain.setTargetAtTime(targetVolume, now, 0.14);
      return;
    }

    const gen = ++this.generations[id];
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    masterGain.connect(ctx.destination);

    let stopAndDisconnect: () => void;
    switch (id) {
      case 'rain':
        stopAndDisconnect = this.buildRainTrack(ctx, masterGain);
        break;
      case 'wind':
        stopAndDisconnect = this.buildWindTrack(ctx, masterGain);
        break;
      case 'stream':
        stopAndDisconnect = this.buildStreamTrack(ctx, masterGain);
        break;
      case 'guqin':
        stopAndDisconnect = this.buildGuqinTrack(ctx, masterGain);
        break;
      case 'alpha':
        stopAndDisconnect = this.buildAlphaTrack(ctx, masterGain);
        break;
    }

    masterGain.gain.linearRampToValueAtTime(targetVolume, ctx.currentTime + 0.35);

    this.handles[id] = {
      gain: masterGain,
      generation: gen,
      cleanupTimer: null,
      stopAndDisconnect,
    };
  }

  private stopTrack(id: SoundscapeTrackId, immediate = false): void {
    const handle = this.handles[id];
    if (!handle) return;

    const gen = handle.generation;
    if (handle.cleanupTimer !== null) {
      window.clearTimeout(handle.cleanupTimer);
      handle.cleanupTimer = null;
    }

    if (immediate || !sharedCtx || sharedCtx.state === 'closed') {
      handle.stopAndDisconnect();
      delete this.handles[id];
      return;
    }

    const now = sharedCtx.currentTime;
    try {
      handle.gain.gain.cancelScheduledValues(now);
      handle.gain.gain.setValueAtTime(Math.max(0.0001, handle.gain.gain.value), now);
      handle.gain.gain.linearRampToValueAtTime(0.0001, now + 0.24);
    } catch {
      // ignore ramp errors
    }

    handle.cleanupTimer = window.setTimeout(() => {
      if (this.handles[id]?.generation === gen) {
        handle.stopAndDisconnect();
        delete this.handles[id];
      }
    }, 280);
  }

  setTrackVolume(id: SoundscapeTrackId, vol: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(vol) ? vol : 0));
    this.levels[id] = clamped;
    if (clamped <= 0.005) {
      this.levels[id] = 0;
      this.stopTrack(id, false);
    } else {
      this.startTrack(id, clamped);
    }
  }

  applyPreset(presetId: string): void {
    const preset = SOUNDSCAPE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    (Object.keys(preset.levels) as SoundscapeTrackId[]).forEach((id) => {
      this.setTrackVolume(id, preset.levels[id]);
    });
  }

  stopAll(): void {
    (Object.keys(this.levels) as SoundscapeTrackId[]).forEach((id) => {
      this.levels[id] = 0;
      this.stopTrack(id, false);
    });
  }

  isPlaying(): boolean {
    return (Object.keys(this.levels) as SoundscapeTrackId[]).some((id) => this.levels[id] > 0);
  }

  getLevels(): Record<SoundscapeTrackId, number> {
    return { ...this.levels };
  }
}

export const soundscapeEngine = new SoundscapeEngine();

/* ============================================================================
 * V2.5 五音疗疾与古琴 / 梵呗 / 颂钵合成播放引擎
 * ========================================================================== */

export type FiveToneStyle = 'guqin' | 'chant' | 'bowl';

export interface FiveToneMelodyNote {
  freq: number;
  duration: number;
  delay: number;
  gain?: number;
}

const activeMelodyTimers: number[] = [];
const activeFiveToneStops = new Set<() => void>();

function playGuqinNote(freqHz: number, duration: number, gainScale: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const safeFreq = Math.max(55, Math.min(2000, freqHz));
  const safeDur = Math.max(0.4, duration);
  const amp = Math.max(0.01, Math.min(0.6, 0.3 * gainScale));

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(safeFreq * 4.4, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(220, safeFreq * 1.25), now + safeDur * 0.78);
  filter.Q.setValueAtTime(1.15, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(amp, now + 0.022);
  env.gain.exponentialRampToValueAtTime(amp * 0.42, now + Math.min(0.45, safeDur * 0.25));
  env.gain.exponentialRampToValueAtTime(0.0005, now + safeDur);

  // 基频（含丝弦轻按微滑音）
  const fundamental = ctx.createOscillator();
  fundamental.type = 'triangle';
  fundamental.frequency.setValueAtTime(safeFreq * 0.992, now);
  fundamental.frequency.exponentialRampToValueAtTime(safeFreq, now + 0.085);

  // 八度泛音与五度温润共鸣
  const harmonic2 = ctx.createOscillator();
  harmonic2.type = 'sine';
  harmonic2.frequency.setValueAtTime(safeFreq * 2, now);
  const h2Gain = ctx.createGain();
  h2Gain.gain.setValueAtTime(0.28, now);

  const harmonic3 = ctx.createOscillator();
  harmonic3.type = 'sine';
  harmonic3.frequency.setValueAtTime(safeFreq * 3, now);
  const h3Gain = ctx.createGain();
  h3Gain.gain.setValueAtTime(0.08, now);

  // 指甲轻触丝弦瞬态
  const pluckOsc = ctx.createOscillator();
  pluckOsc.type = 'sine';
  pluckOsc.frequency.setValueAtTime(safeFreq * 3.8, now);
  const pluckGain = ctx.createGain();
  pluckGain.gain.setValueAtTime(amp * 0.22, now);
  pluckGain.gain.exponentialRampToValueAtTime(0.0004, now + 0.04);

  fundamental.connect(filter);
  harmonic2.connect(h2Gain);
  h2Gain.connect(filter);
  harmonic3.connect(h3Gain);
  h3Gain.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  pluckOsc.connect(pluckGain);
  pluckGain.connect(ctx.destination);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    activeFiveToneStops.delete(cleanup);
    safeStop(fundamental);
    safeStop(harmonic2);
    safeStop(harmonic3);
    safeStop(pluckOsc);
    safeDisconnect(fundamental);
    safeDisconnect(harmonic2);
    safeDisconnect(harmonic3);
    safeDisconnect(pluckOsc);
    safeDisconnect(h2Gain);
    safeDisconnect(h3Gain);
    safeDisconnect(pluckGain);
    safeDisconnect(filter);
    safeDisconnect(env);
  };

  activeFiveToneStops.add(cleanup);
  fundamental.onended = cleanup;

  fundamental.start(now);
  harmonic2.start(now);
  harmonic3.start(now);
  pluckOsc.start(now);

  fundamental.stop(now + safeDur + 0.06);
  harmonic2.stop(now + safeDur + 0.06);
  harmonic3.stop(now + safeDur * 0.7 + 0.06);
  pluckOsc.stop(now + 0.06);
}

function playChantNote(freqHz: number, duration: number, gainScale: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const safeFreq = Math.max(55, Math.min(1200, freqHz));
  const safeDur = Math.max(0.8, duration);
  const amp = Math.max(0.01, Math.min(0.45, 0.24 * gainScale));
  const attack = Math.min(0.45, safeDur * 0.24);
  const release = Math.min(0.9, safeDur * 0.36);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.max(380, safeFreq * 3.1), now);
  filter.Q.setValueAtTime(1.8, now);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(amp, now + attack);
  env.gain.setValueAtTime(amp * 0.92, Math.max(now + attack, now + safeDur - release));
  env.gain.exponentialRampToValueAtTime(0.0005, now + safeDur);

  // 低八度喉音共鸣 + 基频暖和声 + 纯五度泛音
  const subOsc = ctx.createOscillator();
  subOsc.type = 'sine';
  subOsc.frequency.setValueAtTime(safeFreq * 0.5, now);
  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.42, now);

  const mainOsc = ctx.createOscillator();
  mainOsc.type = 'triangle';
  mainOsc.frequency.setValueAtTime(safeFreq, now);
  const mainGain = ctx.createGain();
  mainGain.gain.setValueAtTime(0.46, now);

  const fifthOsc = ctx.createOscillator();
  fifthOsc.type = 'sine';
  fifthOsc.frequency.setValueAtTime(safeFreq * 1.498, now);
  const fifthGain = ctx.createGain();
  fifthGain.gain.setValueAtTime(0.16, now);

  // 轻微呼吸起伏
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(4.2, now);
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.setValueAtTime(safeFreq * 0.004, now);
  lfo.connect(lfoDepth);
  lfoDepth.connect(mainOsc.frequency);

  subOsc.connect(subGain);
  mainOsc.connect(mainGain);
  fifthOsc.connect(fifthGain);
  subGain.connect(filter);
  mainGain.connect(filter);
  fifthGain.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    activeFiveToneStops.delete(cleanup);
    safeStop(subOsc);
    safeStop(mainOsc);
    safeStop(fifthOsc);
    safeStop(lfo);
    safeDisconnect(subOsc);
    safeDisconnect(mainOsc);
    safeDisconnect(fifthOsc);
    safeDisconnect(lfo);
    safeDisconnect(lfoDepth);
    safeDisconnect(subGain);
    safeDisconnect(mainGain);
    safeDisconnect(fifthGain);
    safeDisconnect(filter);
    safeDisconnect(env);
  };

  activeFiveToneStops.add(cleanup);
  mainOsc.onended = cleanup;

  subOsc.start(now);
  mainOsc.start(now);
  fifthOsc.start(now);
  lfo.start(now);

  subOsc.stop(now + safeDur + 0.08);
  mainOsc.stop(now + safeDur + 0.08);
  fifthOsc.stop(now + safeDur + 0.08);
  lfo.stop(now + safeDur + 0.08);
}

function playFiveToneNoteScaled(
  freqHz: number,
  style: FiveToneStyle,
  duration: number,
  gainScale = 1,
): void {
  if (style === 'bowl') {
    playSingingBowl({
      pitch: freqHz,
      duration,
      volume: Math.max(0.05, Math.min(0.45, 0.28 * gainScale)),
    });
    return;
  }
  if (style === 'chant') {
    playChantNote(freqHz, duration, gainScale);
    return;
  }
  playGuqinNote(freqHz, duration, gainScale);
}

/**
 * 播放五音单音：
 * - `guqin`：模拟古琴丝弦拨动与泛音温暖衰减
 * - `chant`：模拟低沉梵呗和声共鸣长音
 * - `bowl`：复用西藏颂钵泛音余韵
 */
export function playFiveToneNote(
  freqHz: number,
  style: FiveToneStyle = 'guqin',
  duration?: number,
): void {
  const defaultDur = style === 'chant' ? 3.8 : style === 'bowl' ? 4.2 : 3.2;
  playFiveToneNoteScaled(freqHz, style, duration ?? defaultDur, 1);
}

/**
 * 停止当前正在播放或排队等待触发的五音乐段。
 */
export function stopFiveToneMelody(): void {
  while (activeMelodyTimers.length > 0) {
    const id = activeMelodyTimers.pop();
    if (id !== undefined) {
      window.clearTimeout(id);
    }
  }
  const stops = Array.from(activeFiveToneStops);
  stops.forEach((fn) => fn());
}

/**
 * 播放五音疗愈短乐段（支持中途停止与完成回调）。
 */
export function playFiveToneMelody(
  notes: Array<{ freq: number; duration: number; delay: number; gain?: number }>,
  style: FiveToneStyle,
  onComplete?: () => void,
): void {
  stopFiveToneMelody();
  if (!notes.length) {
    onComplete?.();
    return;
  }

  let maxEndMs = 0;
  notes.forEach((note) => {
    const delayMs = Math.max(0, Math.round(note.delay * 1000));
    const endMs = delayMs + Math.max(200, Math.round(note.duration * 1000));
    if (endMs > maxEndMs) maxEndMs = endMs;

    const timerId = window.setTimeout(() => {
      playFiveToneNoteScaled(note.freq, style, note.duration, note.gain ?? 0.92);
    }, delayMs);
    activeMelodyTimers.push(timerId);
  });

  if (onComplete) {
    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, maxEndMs + 120);
    activeMelodyTimers.push(doneTimer);
  }
}

import type { BreathPhaseType } from '../types/cultivation';

/**
 * 纯前端 Web Audio API 东方修心声景引擎（100% 离线可用）
 * 提供：温暖颂钵敲击声、轻木鱼节拍、呼吸引导柔和音阶提示。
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

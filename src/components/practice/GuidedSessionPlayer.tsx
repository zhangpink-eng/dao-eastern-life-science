import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  BellOff,
  CheckCircle2,
  Clock,
  Headphones,
  ListOrdered,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { GUIDED_SESSIONS, type GuidedSegment, type GuidedSession } from '../../data/guidedSessions';
import { TRADITION_MAP } from '../../data/traditions';
import {
  playBreathCue,
  playSessionBell,
  playSingingBowl,
  playWoodenFish,
  soundscapeEngine,
  SOUNDSCAPE_PRESETS,
} from '../../services/soundEngine';
import {
  DAO_BGM_SCENES,
  getAudioSnapshot,
  mapSoundscapePresetToBgm,
  naturalAudio,
  subscribeAudioState,
  type DaoAudioSnapshot,
  type DaoBgmSceneId,
} from '../../services/naturalAudio';
import { usePractice } from '../../context/PracticeContext';
import { Link, useSearchParams } from 'react-router-dom';
import { getClassicLinksForSession } from '../../data/classicPracticeLinks';

type PlaybackSpeed = 1 | 3;

const TICK_INTERVAL_MS = 100;

const CUE_LABEL: Record<GuidedSegment['cueType'], string> = {
  bowl: '颂钵提示',
  'wooden-fish': '木鱼轻敲',
  'breath-in': '吸气音阶',
  'breath-out': '呼气音阶',
  none: '静默过渡',
};

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getTraditionLabel(traditionId: GuidedSession['traditionId']): string {
  if (traditionId === 'science') return '现代身心科学';
  return TRADITION_MAP[traditionId]?.shortName ?? traditionId;
}

function getSoundscapeName(presetId: string): string {
  if (presetId.startsWith('bgm:')) {
    const id = presetId.slice(4) as DaoBgmSceneId;
    return DAO_BGM_SCENES.find((s) => s.id === id)?.shortLabel ?? '空山古琴';
  }
  return SOUNDSCAPE_PRESETS.find((p) => p.id === presetId)?.name ?? '松风听溪';
}

function safeCancelSpeech(): void {
  naturalAudio.stopNarration();
}

function triggerSegmentCue(cueType: GuidedSegment['cueType']): void {
  switch (cueType) {
    case 'bowl':
      playSingingBowl({ pitch: 220, duration: 5.0, volume: 0.28 });
      break;
    case 'wooden-fish':
      playWoodenFish({ pitch: 500, volume: 0.24 });
      break;
    case 'breath-in':
      playBreathCue('inhale', 0.22);
      break;
    case 'breath-out':
      playBreathCue('exhale', 0.22);
      break;
    case 'none':
    default:
      break;
  }
}

export const GuidedSessionPlayer: React.FC = () => {
  const { addPracticeLog } = usePractice();
  const [searchParams] = useSearchParams();
  const playerTopRef = useRef<HTMLDivElement | null>(null);
  const [audioSnap, setAudioSnap] = useState<DaoAudioSnapshot>(() => getAudioSnapshot());

  useEffect(() => {
    return subscribeAudioState(() => setAudioSnap(getAudioSnapshot()));
  }, []);

  const [selectedSessionId, setSelectedSessionId] = useState<string>(() => {
    const param = searchParams.get('session');
    if (param && GUIDED_SESSIONS.some((s) => s.id === param)) return param;
    return GUIDED_SESSIONS[0]?.id ?? '';
  });
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [segmentElapsed, setSegmentElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showScript, setShowScript] = useState(true);
  const [showSegmentList, setShowSegmentList] = useState(false);
  const [showMentorVideo, setShowMentorVideo] = useState(true);
  const mentorVideoRef = useRef<HTMLVideoElement | null>(null);

  // Audio controls — default to real Flow Music Eastern BGM
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [cueEnabled, setCueEnabled] = useState(true);
  const [soundscapeEnabled, setSoundscapeEnabled] = useState(true);
  const [activeSoundscapeId, setActiveSoundscapeId] = useState<string>(() => {
    const param = searchParams.get('session');
    const found = param ? GUIDED_SESSIONS.find((s) => s.id === param) : GUIDED_SESSIONS[0];
    const preset = found?.recommendedSoundscape ?? 'pine-stream';
    return `bgm:${mapSoundscapePresetToBgm(preset)}`;
  });

  // Completion log
  const [reflection, setReflection] = useState('');
  const [logged, setLogged] = useState(false);

  const speechSupported = audioSnap.speechSupported;

  const speechTimerRef = useRef<number | null>(null);
  const lastAnnouncedKeyRef = useRef<string>('');
  const startBellPlayedRef = useRef(false);

  const voiceEnabledRef = useRef(voiceEnabled);
  const prevVoiceEnabledRef = useRef(voiceEnabled);
  const cueEnabledRef = useRef(cueEnabled);
  const soundscapeEnabledRef = useRef(soundscapeEnabled);
  const activeSoundscapeRef = useRef(activeSoundscapeId);
  const speedRef = useRef<PlaybackSpeed>(speed);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    cueEnabledRef.current = cueEnabled;
  }, [cueEnabled]);

  useEffect(() => {
    soundscapeEnabledRef.current = soundscapeEnabled;
  }, [soundscapeEnabled]);

  useEffect(() => {
    activeSoundscapeRef.current = activeSoundscapeId;
  }, [activeSoundscapeId]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const activeSession = useMemo(
    () => GUIDED_SESSIONS.find((s) => s.id === selectedSessionId) ?? GUIDED_SESSIONS[0],
    [selectedSessionId],
  );

  const segments = activeSession?.segments ?? [];
  const currentSegment = segments[segmentIndex] ?? segments[0];
  const segmentDuration = Math.max(1, currentSegment?.durationSeconds ?? 1);

  const totalDuration = useMemo(
    () => segments.reduce((sum, seg) => sum + Math.max(1, seg.durationSeconds), 0),
    [segments],
  );

  const elapsedBeforeSegment = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < segmentIndex && i < segments.length; i += 1) {
      sum += Math.max(1, segments[i].durationSeconds);
    }
    return sum;
  }, [segments, segmentIndex]);

  const totalElapsed = Math.min(totalDuration, elapsedBeforeSegment + segmentElapsed);
  const segmentPct = Math.min(100, (segmentElapsed / segmentDuration) * 100);
  const totalPct = totalDuration > 0 ? Math.min(100, (totalElapsed / totalDuration) * 100) : 0;

  const clearSpeechTimer = useCallback(() => {
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
  }, []);

  const stopAllMedia = useCallback(() => {
    clearSpeechTimer();
    safeCancelSpeech();
    soundscapeEngine.stopAll();
    naturalAudio.pauseBgm();
  }, [clearSpeechTimer]);

  const applySessionAmbient = useCallback((id: string) => {
    if (id.startsWith('bgm:')) {
      soundscapeEngine.stopAll();
      void naturalAudio.playBgm(id.slice(4) as DaoBgmSceneId);
    } else {
      naturalAudio.pauseBgm();
      soundscapeEngine.applyPreset(id);
    }
  }, []);

  useEffect(() => {
    const vid = mentorVideoRef.current;
    if (!vid) return;
    if (isPlaying && showMentorVideo) {
      vid.play().catch(() => {
        // ignore autoplay rejections
      });
    } else {
      vid.pause();
    }
  }, [isPlaying, showMentorVideo]);

  const speakSegmentScript = useCallback(
    (seg: GuidedSegment | undefined, delayMs = 240) => {
      clearSpeechTimer();
      safeCancelSpeech();
      if (!seg || !voiceEnabledRef.current || !speechSupported) return;

      speechTimerRef.current = window.setTimeout(() => {
        if (!voiceEnabledRef.current || !speechSupported) return;
        void naturalAudio.playNarration(seg.id, seg.spokenScript, {
          cadence: 'meditative',
          rate: speedRef.current === 1 ? 1.0 : 1.25,
        });
        const curList = sessionRef.current?.segments ?? [];
        const nextSeg = curList[segIdxRef.current + 1];
        if (nextSeg) {
          naturalAudio.prefetch(nextSeg.id, nextSeg.spokenScript);
        }
      }, delayMs);
    },
    [clearSpeechTimer, speechSupported],
  );

  const announceSegment = useCallback(
    (sessionId: string, idx: number, seg: GuidedSegment | undefined, force = false) => {
      if (!seg) return;
      const key = `${sessionId}::${idx}`;
      if (!force && lastAnnouncedKeyRef.current === key) return;
      lastAnnouncedKeyRef.current = key;

      if (cueEnabledRef.current && seg.cueType !== 'none') {
        triggerSegmentCue(seg.cueType);
      }
      const speechDelay = cueEnabledRef.current && seg.cueType === 'bowl' ? 680 : 180;
      speakSegmentScript(seg, speechDelay);
    },
    [speakSegmentScript],
  );

  // Fullscreen ESC key & scroll lock
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  // Global unmount cleanup
  useEffect(() => {
    return () => {
      stopAllMedia();
    };
  }, [stopAllMedia]);

  // Keep soundscape / Flow Music BGM in sync with toggle / preset while playing
  useEffect(() => {
    if (!isPlaying || isCompleted) return;
    if (soundscapeEnabled) {
      applySessionAmbient(activeSoundscapeId);
    } else {
      soundscapeEngine.stopAll();
      naturalAudio.pauseBgm();
    }
  }, [isPlaying, isCompleted, soundscapeEnabled, activeSoundscapeId, applySessionAmbient]);

  // Only cancel/resume speech when the voice toggle itself changes, avoiding
  // overriding the deliberate delay after a singing bowl cue on segment start.
  useEffect(() => {
    const prev = prevVoiceEnabledRef.current;
    prevVoiceEnabledRef.current = voiceEnabled;
    if (prev === voiceEnabled) return;

    if (!voiceEnabled) {
      clearSpeechTimer();
      safeCancelSpeech();
    } else if (isPlaying && !isCompleted && currentSegment) {
      speakSegmentScript(currentSegment, 80);
    }
  }, [voiceEnabled, isPlaying, isCompleted, currentSegment, clearSpeechTimer, speakSegmentScript]);

  // Playback ticker
  const segIdxRef = useRef(segmentIndex);
  const segElapsedRef = useRef(segmentElapsed);
  const sessionRef = useRef(activeSession);

  useEffect(() => {
    segIdxRef.current = segmentIndex;
  }, [segmentIndex]);

  useEffect(() => {
    segElapsedRef.current = segmentElapsed;
  }, [segmentElapsed]);

  useEffect(() => {
    sessionRef.current = activeSession;
  }, [activeSession]);

  useEffect(() => {
    if (!isPlaying || isCompleted || !activeSession) return;

    const timer = window.setInterval(() => {
      const sess = sessionRef.current;
      if (!sess || sess.segments.length === 0) return;

      const idx = segIdxRef.current;
      const seg = sess.segments[idx];
      if (!seg) return;

      const dur = Math.max(1, seg.durationSeconds);
      const nextElapsed = segElapsedRef.current + (TICK_INTERVAL_MS / 1000) * speedRef.current;

      if (nextElapsed < dur) {
        segElapsedRef.current = nextElapsed;
        setSegmentElapsed(nextElapsed);
        return;
      }

      // Advance to next segment or complete session
      const nextIdx = idx + 1;
      if (nextIdx < sess.segments.length) {
        segIdxRef.current = nextIdx;
        segElapsedRef.current = 0;
        setSegmentIndex(nextIdx);
        setSegmentElapsed(0);
        announceSegment(sess.id, nextIdx, sess.segments[nextIdx], true);
      } else {
        segElapsedRef.current = dur;
        setSegmentElapsed(dur);
        setIsPlaying(false);
        setIsCompleted(true);
        clearSpeechTimer();
        safeCancelSpeech();
        soundscapeEngine.stopAll();
        naturalAudio.pauseBgm();
        if (cueEnabledRef.current) {
          playSessionBell('end', 0.3);
        }
      }
    }, TICK_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPlaying, isCompleted, activeSession, announceSegment, clearSpeechTimer]);

  const selectSession = useCallback(
    (session: GuidedSession, autoStart = false) => {
      stopAllMedia();
      const mappedBgm = `bgm:${mapSoundscapePresetToBgm(session.recommendedSoundscape)}`;
      setSelectedSessionId(session.id);
      setSegmentIndex(0);
      setSegmentElapsed(0);
      segIdxRef.current = 0;
      segElapsedRef.current = 0;
      setIsCompleted(false);
      setLogged(false);
      setReflection('');
      setActiveSoundscapeId(mappedBgm);
      lastAnnouncedKeyRef.current = '';
      startBellPlayedRef.current = false;

      if (autoStart) {
        setIsPlaying(true);
        if (soundscapeEnabledRef.current) {
          applySessionAmbient(mappedBgm);
        }
        startBellPlayedRef.current = true;
        announceSegment(session.id, 0, session.segments[0], true);
      } else {
        setIsPlaying(false);
      }

      window.setTimeout(() => {
        playerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    },
    [stopAllMedia, announceSegment, applySessionAmbient],
  );

  const handleTogglePlay = () => {
    if (!activeSession) return;
    if (isCompleted) {
      handleReplay();
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      clearSpeechTimer();
      safeCancelSpeech();
      soundscapeEngine.stopAll();
      naturalAudio.pauseBgm();
      return;
    }

    setIsPlaying(true);
    if (soundscapeEnabledRef.current) {
      applySessionAmbient(activeSoundscapeRef.current);
    }

    if (!startBellPlayedRef.current && segmentIndex === 0 && segmentElapsed < 0.2) {
      startBellPlayedRef.current = true;
      announceSegment(activeSession.id, 0, activeSession.segments[0], true);
    } else if (currentSegment) {
      speakSegmentScript(currentSegment, 120);
    }
  };

  const handleReplay = () => {
    if (!activeSession) return;
    stopAllMedia();
    setSegmentIndex(0);
    setSegmentElapsed(0);
    segIdxRef.current = 0;
    segElapsedRef.current = 0;
    setIsCompleted(false);
    setLogged(false);
    setReflection('');
    lastAnnouncedKeyRef.current = '';
    startBellPlayedRef.current = true;
    setIsPlaying(true);
    if (soundscapeEnabledRef.current) {
      applySessionAmbient(activeSoundscapeRef.current);
    }
    announceSegment(activeSession.id, 0, activeSession.segments[0], true);
  };

  const jumpToSegment = (targetIdx: number) => {
    if (!activeSession || targetIdx < 0 || targetIdx >= activeSession.segments.length) return;
    clearSpeechTimer();
    safeCancelSpeech();
    setSegmentIndex(targetIdx);
    setSegmentElapsed(0);
    segIdxRef.current = targetIdx;
    segElapsedRef.current = 0;
    setIsCompleted(false);
    lastAnnouncedKeyRef.current = '';

    if (isPlaying) {
      announceSegment(activeSession.id, targetIdx, activeSession.segments[targetIdx], true);
    }
  };

  const handlePrev = () => {
    if (segmentIndex > 0) {
      jumpToSegment(segmentIndex - 1);
    } else {
      jumpToSegment(0);
    }
  };

  const handleNext = () => {
    if (segmentIndex < segments.length - 1) {
      jumpToSegment(segmentIndex + 1);
    }
  };

  const handleExitFullscreen = () => {
    setIsFullscreen(false);
  };

  const handleSavePracticeLog = () => {
    if (!activeSession || logged) return;
    addPracticeLog({
      type: 'meditation',
      durationMinutes: Math.max(1, activeSession.totalMinutes),
      traditionId: activeSession.traditionId,
      note: reflection.trim() || `沉浸导引：${activeSession.title}`,
    });
    setLogged(true);
    setReflection('');
  };

  if (!activeSession || GUIDED_SESSIONS.length === 0) {
    return (
      <div className="card-editorial rounded-3xl p-8 text-center text-sm text-[var(--text-muted)]">
        沉浸式语音导引课正在载入中，请稍后再试。
      </div>
    );
  }

  const accent = activeSession.accentVar;
  const ringRadius = 74;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - segmentPct / 100);
  const segRemaining = Math.max(0, segmentDuration - segmentElapsed);
  const totalRemaining = Math.max(0, totalDuration - totalElapsed);

  const renderPlayerBody = (darkZen: boolean) => {
    const surfaceText = darkZen ? 'text-[#EDE5D8]' : 'text-[var(--text-primary)]';
    const subText = darkZen ? 'text-[#B5A998]' : 'text-[var(--text-secondary)]';
    const mutedText = darkZen ? 'text-[#8B8072]' : 'text-[var(--text-muted)]';
    const chipBg = darkZen
      ? 'border-white/12 bg-white/6 text-[#DDD3C3] hover:bg-white/12'
      : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]';
    const chipActiveBg = darkZen
      ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_28%,transparent)] text-[#F4ECE0]'
      : 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_14%,var(--bg-surface))] text-[var(--accent-jade)]';
    const dividerBorder = darkZen ? 'border-white/10' : 'border-[var(--border-color)]';

    return (
      <div
        className={`relative flex flex-col justify-between ${
          darkZen ? 'mx-auto min-h-full w-full max-w-4xl px-5 py-6 sm:px-8 sm:py-8' : 'space-y-6 p-5 sm:p-7'
        }`}
      >
        {/* 顶部栏：课程信息 + 全屏/退出 */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${accent}) ${darkZen ? '26%' : '14%'}, transparent)`,
                  color: `var(${accent})`,
                }}
              >
                {getTraditionLabel(activeSession.traditionId)}
              </span>
              <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] ${mutedText}`}>
                <Clock className="h-3 w-3" /> {activeSession.totalMinutes} 分钟 · {segments.length} 段
              </span>
              <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] ${mutedText}`}>
                <Headphones className="h-3 w-3" /> {getSoundscapeName(activeSoundscapeId)}
              </span>
            </div>
            <h2 className={`font-serif-editorial text-xl font-bold sm:text-2xl ${surfaceText}`}>
              {activeSession.title}
            </h2>
            <p className={`text-xs ${subText}`}>{activeSession.subtitle}</p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                darkZen
                  ? 'border-white/18 bg-white/10 text-[#F4ECE0] hover:bg-white/18'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]'
              }`}
            >
              {darkZen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" /> 退出禅堂
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" /> 全屏禅意模式
                </>
              )}
            </button>
            {darkZen && (
              <button
                type="button"
                onClick={handleExitFullscreen}
                aria-label="关闭全屏禅意模式"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/18 bg-white/8 text-[#EDE5D8] transition hover:bg-white/16"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 中央禅堂舞台：呼吸光晕圆环 + 大字字幕 + 呼吸提示 */}
        {isCompleted ? (
          <div
            className={`my-6 space-y-5 rounded-3xl border p-6 text-center sm:p-8 ${
              darkZen
                ? 'border-white/12 bg-white/5'
                : 'border-[var(--border-color)] bg-[var(--bg-subtle)]'
            }`}
          >
            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
              style={{
                backgroundColor: `color-mix(in srgb, var(${accent}) 18%, transparent)`,
                color: `var(${accent})`,
              }}
            >
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-semibold tracking-wider text-[var(--accent-jade)]">
                收功颂钵已鸣
              </div>
              <h3 className={`font-serif-editorial text-2xl font-bold ${surfaceText}`}>
                已完成本节导引，身心归于澄明
              </h3>
              <p className={`mx-auto max-w-md text-xs leading-relaxed ${subText}`}>
                建议静坐片刻，感受呼吸自然起伏与肩颈放松后的余韵，再一键写入个人修学书房打卡。
              </p>
            </div>

            {logged ? (
              <div className="mx-auto inline-flex items-center gap-2 rounded-2xl border border-[var(--accent-jade)]/40 bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-5 py-3 text-sm font-semibold text-[var(--accent-jade)]">
                <CheckCircle2 className="h-4 w-4" /> 已写入个人修学书房（+{activeSession.totalMinutes} 分钟）
              </div>
            ) : (
              <div className="mx-auto max-w-md space-y-3">
                <input
                  type="text"
                  value={reflection}
                  onChange={(e) => setReflection(e.target.value)}
                  placeholder="可选：记下一句此刻的体感或念头..."
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none transition ${
                    darkZen
                      ? 'border-white/15 bg-black/30 text-[#EDE5D8] placeholder:text-[#8B8072] focus:border-[var(--accent-jade)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-jade)]'
                  }`}
                />
                <button
                  type="button"
                  onClick={handleSavePracticeLog}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-92"
                >
                  <Sparkles className="h-4 w-4" /> 一键写入实修打卡（{activeSession.totalMinutes} 分钟）
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleReplay}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${chipBg}`}
              >
                <RotateCcw className="h-3.5 w-3.5" /> 再修一遍
              </button>
              {darkZen && (
                <button
                  type="button"
                  onClick={handleExitFullscreen}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition ${chipBg}`}
                >
                  <Minimize2 className="h-3.5 w-3.5" /> 返回静心工坊
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className={`flex flex-col items-center space-y-5 text-center ${darkZen ? 'my-auto py-4' : 'py-2'}`}>
            {/* 禅室伴修导师微循环视频（Flow Veo 3.1 - Lite） */}
            {showMentorVideo && (
              <div className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-2xl border border-[var(--accent-jade)]/35 shadow-sm">
                <video
                  ref={mentorVideoRef}
                  src="./video/daoshu-mentor-zen.mp4"
                  poster="./video/daoshu-mentor-zen.jpg"
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  className="aspect-[16/9] w-full object-cover"
                  aria-label="禅室伴修导师"
                />
                <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] text-white/90 backdrop-blur-xs">
                  {isPlaying ? '伴修共息中' : '静谧候场'}
                </span>
              </div>
            )}

            {/* 呼吸光晕圆环 */}
            <div className="relative flex h-48 w-48 items-center justify-center sm:h-52 sm:w-52">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-full blur-2xl transition-opacity duration-700 ${
                  isPlaying ? 'animate-breathe-glow opacity-75' : 'opacity-30'
                }`}
                style={{
                  background: `radial-gradient(circle, color-mix(in srgb, var(${accent}) 55%, transparent) 0%, transparent 72%)`,
                }}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-4 rounded-full border transition-all duration-1000 ${
                  isPlaying ? 'scale-105 opacity-70' : 'scale-95 opacity-35'
                }`}
                style={{
                  borderColor: `color-mix(in srgb, var(${accent}) 40%, transparent)`,
                }}
              />

              <svg
                viewBox="0 0 180 180"
                className="relative h-44 w-44 -rotate-90 sm:h-48 sm:w-48"
                aria-hidden="true"
              >
                <circle
                  cx="90"
                  cy="90"
                  r={ringRadius}
                  fill="none"
                  stroke={darkZen ? 'rgba(255,255,255,0.1)' : 'var(--border-color)'}
                  strokeWidth="4"
                />
                <circle
                  cx="90"
                  cy="90"
                  r={ringRadius}
                  fill="none"
                  stroke={`var(${accent})`}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 120ms linear' }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                <span className={`text-[11px] font-medium tracking-widest ${mutedText}`}>
                  第 {segmentIndex + 1} / {segments.length} 段
                </span>
                <span
                  className={`font-serif-editorial text-3xl font-bold tabular-nums tracking-tight sm:text-4xl ${surfaceText}`}
                >
                  {formatTime(segRemaining)}
                </span>
                <span className={`text-[11px] tabular-nums ${mutedText}`}>
                  全课余 {formatTime(totalRemaining)}
                </span>
              </div>
            </div>

            {/* 当前分段标题 + 禅意大字字幕 */}
            <div className="max-w-2xl space-y-3 px-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${accent}) ${darkZen ? '22%' : '12%'}, transparent)`,
                    color: `var(${accent})`,
                  }}
                >
                  {currentSegment?.title}
                </span>
                {currentSegment && currentSegment.cueType !== 'none' && (
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] ${
                      darkZen
                        ? 'border-white/12 bg-white/6 text-[#C7BCAE]'
                        : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Bell className="h-3 w-3" /> {CUE_LABEL[currentSegment.cueType]}
                  </span>
                )}
              </div>

              <p
                className={`font-serif-editorial text-xl font-semibold leading-relaxed tracking-wide sm:text-3xl sm:leading-relaxed ${surfaceText}`}
              >
                {currentSegment?.subtitle}
              </p>

              {currentSegment?.breathHint && (
                <div className="flex justify-center">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium ${
                      darkZen
                        ? 'border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_18%,transparent)] text-[#D6EEE5]'
                        : 'border-[var(--accent-jade)]/35 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] text-[var(--accent-jade)]'
                    }`}
                  >
                    <Wind className="h-3.5 w-3.5 shrink-0" />
                    <span>{currentSegment.breathHint}</span>
                  </span>
                </div>
              )}

              {showScript && currentSegment?.spokenScript && (
                <p
                  className={`mx-auto max-w-xl rounded-2xl border px-4 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                    darkZen
                      ? 'border-white/10 bg-white/4 text-[#C3B6A4]'
                      : 'border-[var(--border-color)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  {currentSegment.spokenScript}
                </p>
              )}
            </div>
          </div>
        )}

        {/* 底部控制区：双进度条 + 播放控制 + 音频/速率开关 */}
        <div className={`space-y-4 border-t pt-4 ${dividerBorder}`}>
          {/* 双进度条 */}
          <div className="space-y-2.5">
            <div className="space-y-1">
              <div className={`flex items-center justify-between text-[11px] tabular-nums ${mutedText}`}>
                <span>当前分段进度 · {currentSegment?.title}</span>
                <span>
                  {formatTime(segmentElapsed)} / {formatTime(segmentDuration)}
                </span>
              </div>
              <div
                className={`h-1.5 w-full overflow-hidden rounded-full ${
                  darkZen ? 'bg-white/12' : 'bg-[var(--border-color)]'
                }`}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${segmentPct}%`,
                    backgroundColor: `var(${accent})`,
                    transition: 'width 100ms linear',
                  }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className={`flex items-center justify-between text-[11px] tabular-nums ${mutedText}`}>
                <span>全课程总进度</span>
                <span>
                  {formatTime(totalElapsed)} / {formatTime(totalDuration)}（{Math.round(totalPct)}%）
                </span>
              </div>
              <div className="flex w-full gap-1">
                {segments.map((seg, idx) => {
                  const segFill =
                    idx < segmentIndex ? 100 : idx === segmentIndex ? segmentPct : 0;
                  return (
                    <button
                      key={seg.id}
                      type="button"
                      title={`跳至第 ${idx + 1} 段：${seg.title}`}
                      onClick={() => jumpToSegment(idx)}
                      style={{ flexGrow: Math.max(1, seg.durationSeconds) }}
                      className={`h-2 overflow-hidden rounded-full transition hover:opacity-90 ${
                        darkZen ? 'bg-white/12' : 'bg-[var(--border-color)]'
                      }`}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${segFill}%`,
                          backgroundColor: `var(${accent})`,
                          transition: 'width 100ms linear',
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 主播放控制 */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReplay}
              title="从头重播"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${chipBg}`}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handlePrev}
              disabled={segmentIndex === 0}
              title="上一节"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition disabled:opacity-40 ${chipBg}`}
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex h-14 min-w-[140px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-md transition hover:opacity-92"
              style={{ backgroundColor: `var(${accent})` }}
            >
              {isCompleted ? (
                <>
                  <RotateCcw className="h-4 w-4" /> 重修本课
                </>
              ) : isPlaying ? (
                <>
                  <Pause className="h-5 w-5" /> 暂停
                </>
              ) : (
                <>
                  <Play className="h-5 w-5" /> {totalElapsed > 0.2 ? '继续导引' : '开始导引'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={segmentIndex >= segments.length - 1}
              title="下一节"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition disabled:opacity-40 ${chipBg}`}
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowSegmentList((v) => !v)}
              title="查看分段目录"
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition ${
                showSegmentList ? chipActiveBg : chipBg
              }`}
            >
              <ListOrdered className="h-4 w-4" />
              <span className="hidden sm:inline">分段</span>
            </button>
          </div>

          {/* 辅助开关栏：速率、语音、提示音、声景预设、口令字幕 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* 速率切换 */}
              <div
                className={`inline-flex rounded-xl border p-0.5 ${
                  darkZen ? 'border-white/12 bg-white/5' : 'border-[var(--border-color)] bg-[var(--bg-subtle)]'
                }`}
              >
                {([1, 3] as PlaybackSpeed[]).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSpeed(val)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                      speed === val
                        ? darkZen
                          ? 'bg-white/16 text-[#F4ECE0]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : mutedText
                    }`}
                  >
                    {val === 1 ? '1x 实修' : '3x 快速预览'}
                  </button>
                ))}
              </div>

              {/* 语音引导开关 */}
              <button
                type="button"
                onClick={() => setVoiceEnabled((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  voiceEnabled && speechSupported ? chipActiveBg : chipBg
                }`}
                title={
                  speechSupported
                    ? `自然人声导引（当前：${audioSnap.activeVoiceLabel} · 禅修呼吸断句）`
                    : '当前环境不支持语音合成，已静默降级为纯字幕模式'
                }
              >
                {voiceEnabled && speechSupported ? (
                  <Mic className="h-3.5 w-3.5" />
                ) : (
                  <MicOff className="h-3.5 w-3.5" />
                )}
                <span>
                  {speechSupported
                    ? voiceEnabled
                      ? `自然人声开${audioSnap.activeVoiceTier === 'cloud' ? ' · 云端' : audioSnap.activeVoiceTier === 'neural' ? ' · 神经' : ''}`
                      : '人声关'
                    : '纯字幕模式'}
                </span>
              </button>

              {/* 阶段提示音开关 */}
              <button
                type="button"
                onClick={() => setCueEnabled((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  cueEnabled ? chipActiveBg : chipBg
                }`}
              >
                {cueEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
                <span>提示音</span>
              </button>

              {/* 详细口令字幕开关 */}
              <button
                type="button"
                onClick={() => setShowScript((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  showScript ? chipActiveBg : chipBg
                }`}
              >
                <span>{showScript ? '隐藏口令' : '显示口令'}</span>
              </button>

              {/* 伴修画面开关 */}
              <button
                type="button"
                onClick={() => setShowMentorVideo((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  showMentorVideo ? chipActiveBg : chipBg
                }`}
              >
                <span>{showMentorVideo ? '伴修画面开' : '伴修画面关'}</span>
              </button>
            </div>

            {/* 声景背景音开关 + 预设选择 */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSoundscapeEnabled((v) => !v)}
                className={`inline-flex items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                  soundscapeEnabled ? chipActiveBg : chipBg
                }`}
              >
                {soundscapeEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span>声景</span>
              </button>
              <select
                aria-label="选择声景预设"
                value={activeSoundscapeId}
                onChange={(e) => setActiveSoundscapeId(e.target.value)}
                disabled={!soundscapeEnabled}
                className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-medium outline-none transition disabled:opacity-45 ${
                  darkZen
                    ? 'border-white/15 bg-[#1B1917] text-[#EDE5D8]'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                }`}
              >
                <optgroup label="Flow Music 东方实录音景（推荐）">
                  {DAO_BGM_SCENES.map((bgm) => (
                    <option key={bgm.id} value={`bgm:${bgm.id}`}>
                      实录 · {bgm.shortLabel}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="离线五轨环境白噪">
                  {SOUNDSCAPE_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      合成 · {preset.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* 分段目录抽屉 */}
          {(() => {
            const linkedClassics = getClassicLinksForSession(activeSession.id);
            if (linkedClassics.length === 0) return null;
            return (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                <span className={mutedText}>关联原典细读：</span>
                {linkedClassics.map((c) => (
                  <Link
                    key={c.classicId}
                    to={`/reader/${c.classicId}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-0.5 font-medium text-[var(--accent-jade)] hover:border-[var(--accent-jade)]"
                  >
                    《{c.title}》
                  </Link>
                ))}
              </div>
            );
          })()}

          {showSegmentList && (
            <div
              className={`grid gap-2 rounded-2xl border p-3 sm:grid-cols-2 ${
                darkZen
                  ? 'border-white/12 bg-white/4'
                  : 'border-[var(--border-color)] bg-[var(--bg-subtle)]'
              }`}
            >
              {segments.map((seg, idx) => {
                const isCurrent = idx === segmentIndex;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => jumpToSegment(idx)}
                    className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                      isCurrent
                        ? darkZen
                          ? 'border-[var(--accent-jade)] bg-white/10 text-[#F4ECE0]'
                          : 'border-[var(--accent-jade)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : darkZen
                          ? 'border-transparent text-[#B5A998] hover:bg-white/6'
                          : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-semibold">
                        {idx + 1}. {seg.title}
                      </div>
                      <div className={`line-clamp-1 text-[11px] ${mutedText}`}>{seg.subtitle}</div>
                    </div>
                    <span className={`shrink-0 tabular-nums text-[11px] ${mutedText}`}>
                      {formatTime(seg.durationSeconds)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <section className="space-y-7">
        {/* 随身禅堂播放器（内嵌态） */}
        <div
          ref={playerTopRef}
          className="card-editorial scroll-mt-20 overflow-hidden rounded-3xl"
          style={{ borderTop: `3px solid var(${accent})` }}
        >
          {renderPlayerBody(false)}
        </div>

        {/* 选课区：6 节沉浸式导引课网格 */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
              全部沉浸式导引课程（{GUIDED_SESSIONS.length} 节）
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              点击「开始导引」即刻进入随身禅堂并自动淡入推荐声景；可随时切换 3x 快速预览或全屏暗色专注模式。
            </p>
          </div>
          {!speechSupported && (
            <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-muted)]">
              <MicOff className="h-3 w-3" /> 当前浏览器将使用纯字幕 + 声景模式
            </span>
          )}
        </div>

        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GUIDED_SESSIONS.map((session) => {
            const isSelected = session.id === activeSession.id;
            const sAccent = session.accentVar;
            return (
              <article
                key={session.id}
                className={`card-editorial flex h-full flex-col justify-between rounded-3xl p-5 transition ${
                  isSelected
                    ? 'ring-1 ring-[var(--border-strong)]'
                    : 'hover:-translate-y-0.5 hover:border-[var(--border-strong)]'
                }`}
                style={{ borderTop: `3px solid var(${sAccent})` }}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: `color-mix(in srgb, var(${sAccent}) 14%, transparent)`,
                        color: `var(${sAccent})`,
                      }}
                    >
                      {getTraditionLabel(session.traditionId)}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
                        <Clock className="h-3 w-3" /> {session.totalMinutes} 分钟
                      </span>
                      <span className="shrink-0 whitespace-nowrap">· {session.segments.length} 段</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                      {session.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{session.subtitle}</p>
                  </div>

                  <div className="subtle-surface space-y-2 rounded-2xl p-3 text-xs leading-relaxed">
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">核心目标：</span>
                      <span className="text-[var(--text-secondary)]">{session.goal}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-[var(--text-secondary)]">
                      <Activity
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        style={{ color: `var(${sAccent})` }}
                      />
                      <span>{session.physiologyNote}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3">
                  <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                    <Headphones className="h-3 w-3" /> {getSoundscapeName(session.recommendedSoundscape)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {isSelected ? (
                      <button
                        type="button"
                        onClick={handleTogglePlay}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-92"
                        style={{ backgroundColor: `var(${sAccent})` }}
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" /> 暂停
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" /> {isCompleted ? '重修' : '继续'}
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => selectSession(session, true)}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                      >
                        <Play className="h-3.5 w-3.5" /> 开始导引
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      </section>

      {/* 全屏暗色禅意专注模式覆盖层 */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="全屏禅意专注模式"
          className="fixed inset-0 z-50 m-0 overflow-y-auto bg-[#0E0D0C] text-[#EDE5D8]"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 38%, color-mix(in srgb, var(${accent}) 16%, transparent) 0%, transparent 56%), radial-gradient(circle at 80% 85%, color-mix(in srgb, var(--accent-jade) 10%, transparent) 0%, transparent 48%)`,
          }}
        >
          {renderPlayerBody(true)}
        </div>
      )}
    </>
  );
};

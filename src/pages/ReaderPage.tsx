import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  notifyDaoShuLocalMutated,
  SYNC_HYDRATED_EVENT,
} from '../services/cloudSync';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpenText,
  CheckCircle2,
  Columns2,
  KeyRound,
  Library,
  PenLine,
  Play,
  Plus,
  Rows3,
  Search,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CLASSIC_CHAPTERS } from '../data/classics';
import { TRADITION_MAP, TRADITIONS } from '../data/traditions';
import { usePractice } from '../context/PracticeContext';
import {
  callChatCompletion,
  isAiConfigured,
  loadAiConfig,
  type AiConfig,
} from '../services/aiClient';
import { parseLlmJsonObject } from '../services/jsonRepair';
import { playWoodenFish } from '../services/soundEngine';
import {
  getAudioSnapshot,
  naturalAudio,
  subscribeAudioState,
  type DaoAudioSnapshot,
} from '../services/naturalAudio';
import { CLASSIC_PRACTICE_LINK_MAP } from '../data/classicPracticeLinks';
import { AiConfigModal } from '../components/ai/AiConfigModal';
import { EbookImportModal } from '../components/reading/EbookImportModal';
import { listEbooks } from '../services/ebookParser';
import type { ClassicChapter, TraditionId } from '../types/cultivation';

const CUSTOM_CLASSICS_KEY = 'daoshu_custom_classics_v1';
const VIEW_MODE_KEY = 'daoshu_reader_view_mode_v1';

type SpeechRateOption = 0.75 | 0.9 | 1.0;

const RATE_OPTIONS: Array<{ value: SpeechRateOption; label: string }> = [
  { value: 0.75, label: '0.75x 慢诵' },
  { value: 0.9, label: '0.9x 舒缓' },
  { value: 1.0, label: '1.0x 常速' },
];

function loadCustomClassics(): ClassicChapter[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CLASSICS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomClassics(list: ClassicChapter[]): void {
  try {
    localStorage.setItem(CUSTOM_CLASSICS_KEY, JSON.stringify(list));
    notifyDaoShuLocalMutated();
  } catch {
    // ignore storage errors
  }
}

function loadViewMode(): 'single' | 'split' | 'vernacular' {
  try {
    const saved = localStorage.getItem(VIEW_MODE_KEY);
    if (saved === 'split' || saved === 'vernacular') return saved;
    return 'single';
  } catch {
    return 'single';
  }
}

export const ReaderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    completedClassics,
    toggleClassicComplete,
    readingAnnotations,
    saveReadingAnnotation,
  } = usePractice();

  const [customChapters, setCustomChapters] = useState<ClassicChapter[]>(loadCustomClassics);
  const [traditionFilter, setTraditionFilter] = useState<TraditionId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'single' | 'split' | 'vernacular'>(loadViewMode);

  useEffect(() => {
    const onHydrated = () => {
      setCustomChapters(loadCustomClassics());
      setViewMode(loadViewMode());
    };
    window.addEventListener(SYNC_HYDRATED_EVENT, onHydrated);
    return () => window.removeEventListener(SYNC_HYDRATED_EVENT, onHydrated);
  }, []);
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [ebookModalOpen, setEbookModalOpen] = useState(false);
  const [ebookCount, setEbookCount] = useState(0);
  const [aiConfig, setAiConfig] = useState<AiConfig>(loadAiConfig);
  const [configOpen, setConfigOpen] = useState(false);

  useEffect(() => {
    let active = true;
    listEbooks()
      .then((list) => {
        if (active) setEbookCount(list.length);
      })
      .catch(() => {
        // ignore IDB errors on initial mount
      });
    return () => {
      active = false;
    };
  }, []);

  // 自然人声朗诵状态（接入 unified naturalAudio）
  const [audioSnap, setAudioSnap] = useState<DaoAudioSnapshot>(() => getAudioSnapshot());
  useEffect(() => {
    return subscribeAudioState(() => setAudioSnap(getAudioSnapshot()));
  }, []);
  const speechSupported = audioSnap.speechSupported;
  const [speechRate, setSpeechRate] = useState<SpeechRateOption>(0.9);
  const [woodblockEnabled, setWoodblockEnabled] = useState(true);
  const [readingPassageId, setReadingPassageId] = useState<string | null>(null);
  const [readingChapterMode, setReadingChapterMode] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const speechRateRef = useRef<SpeechRateOption>(speechRate);
  const woodblockRef = useRef<boolean>(woodblockEnabled);
  const sessionTokenRef = useRef(0);
  const pendingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    speechRateRef.current = speechRate;
  }, [speechRate]);

  useEffect(() => {
    woodblockRef.current = woodblockEnabled;
  }, [woodblockEnabled]);

  // 扩展弹窗表单状态
  const [formWork, setFormWork] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formTradition, setFormTradition] = useState<TraditionId>('buddhism');
  const [formOriginal, setFormOriginal] = useState('');
  const [formHint, setFormHint] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const allChapters = useMemo(
    () => [...customChapters, ...CLASSIC_CHAPTERS],
    [customChapters],
  );

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allChapters.filter((c) => {
      if (traditionFilter !== 'all' && c.traditionId !== traditionFilter) return false;
      if (!q) return true;
      return (
        c.workTitle.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.masterName.toLowerCase().includes(q) ||
        (c.originalWorkTitle?.toLowerCase().includes(q) ?? false) ||
        c.period.toLowerCase().includes(q)
      );
    });
  }, [allChapters, traditionFilter, searchQuery]);

  const activeChapter = useMemo(() => {
    if (id) {
      const exact = allChapters.find((c) => c.id === id);
      if (exact) return exact;
    }
    return filteredChapters[0] ?? allChapters[0];
  }, [id, allChapters, filteredChapters]);

  const [annotationDrafts, setAnnotationDrafts] = useState<Record<string, string>>({});

  const stopSpeech = useCallback(() => {
    sessionTokenRef.current += 1;
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    naturalAudio.stopNarration();
    setReadingPassageId(null);
    setReadingChapterMode(false);
  }, []);

  // 切换章节或卸载时自动停止朗诵
  useEffect(() => {
    stopSpeech();
    setSpeechNotice(null);
  }, [activeChapter?.id, stopSpeech]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  useEffect(() => {
    if (!activeChapter) return;
    const initial: Record<string, string> = {};
    activeChapter.passages.forEach((p) => {
      const key = `${activeChapter.id}::${p.id}`;
      initial[key] = readingAnnotations[key]?.text ?? '';
    });
    setAnnotationDrafts(initial);
  }, [activeChapter?.id]);

  const toggleViewMode = (mode: 'single' | 'split' | 'vernacular') => {
    setViewMode(mode);
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
      notifyDaoShuLocalMutated();
    } catch {
      // ignore storage errors
    }
  };

  const speakPassageQueue = useCallback(
    (chapter: ClassicChapter, startIndex: number, continueChapter: boolean) => {
      if (!speechSupported) {
        setSpeechNotice('当前浏览器暂不支持原生语音朗诵（speechSynthesis），建议使用新版 Chrome / Safari / Edge 体验。');
        return;
      }

      const list = chapter.passages;
      if (startIndex < 0 || startIndex >= list.length) {
        stopSpeech();
        return;
      }

      stopSpeech();
      setSpeechNotice(null);
      const token = sessionTokenRef.current;
      setReadingChapterMode(continueChapter);

      const speakAt = (idx: number) => {
        if (sessionTokenRef.current !== token) return;
        const passage = list[idx];
        if (!passage) {
          setReadingPassageId(null);
          setReadingChapterMode(false);
          return;
        }

        setReadingPassageId(passage.id);

        const beginUtterance = () => {
          if (sessionTokenRef.current !== token) return;
          if (continueChapter && idx + 1 < list.length) {
            const nextPassage = list[idx + 1];
            naturalAudio.prefetch(`reader::${nextPassage.id}`, nextPassage.original, {
              rate: speechRateRef.current,
            });
          }
          void naturalAudio.playNarration(`reader::${passage.id}`, passage.original, {
            cadence: 'reading',
            rate: speechRateRef.current,
            onEnded: () => {
              if (sessionTokenRef.current !== token) return;
              if (continueChapter && idx + 1 < list.length) {
                if (woodblockRef.current) {
                  playWoodenFish({ pitch: 520, volume: 0.2 });
                }
                pendingTimerRef.current = window.setTimeout(() => {
                  pendingTimerRef.current = null;
                  speakAt(idx + 1);
                }, 750);
              } else {
                if (woodblockRef.current) {
                  playWoodenFish({ pitch: 480, volume: 0.2 });
                }
                setReadingPassageId(null);
                setReadingChapterMode(false);
              }
            },
          });
        };

        if (woodblockRef.current) {
          playWoodenFish({ pitch: 520, volume: 0.18 });
          pendingTimerRef.current = window.setTimeout(() => {
            pendingTimerRef.current = null;
            beginUtterance();
          }, 260);
        } else {
          beginUtterance();
        }
      };

      speakAt(startIndex);
    },
    [speechSupported, stopSpeech],
  );

  const handleTogglePassageRead = (chapter: ClassicChapter, idx: number, passageId: string) => {
    if (readingPassageId === passageId && !readingChapterMode) {
      stopSpeech();
      return;
    }
    speakPassageQueue(chapter, idx, false);
  };

  const handleToggleChapterRead = (chapter: ClassicChapter) => {
    if (readingChapterMode || readingPassageId !== null) {
      stopSpeech();
      return;
    }
    speakPassageQueue(chapter, 0, true);
  };

  const handleDeleteCustom = (chapterId: string) => {
    const next = customChapters.filter((c) => c.id !== chapterId);
    setCustomChapters(next);
    saveCustomClassics(next);
    if (activeChapter?.id === chapterId) {
      navigate('/reader');
    }
  };

  const handleCreateCustomChapter = async (useAi: boolean) => {
    if (!formWork.trim() || !formTitle.trim()) {
      setGenError('请填写典籍名称与章节主题。');
      return;
    }
    setGenError(null);
    const newId = `custom_${Date.now()}`;
    const traditionName = TRADITION_MAP[formTradition]?.name ?? formTradition;

    if (!useAi || !isAiConfigured(aiConfig)) {
      const offlineChapter: ClassicChapter = {
        id: newId,
        title: formTitle.trim(),
        workTitle: formWork.trim(),
        traditionId: formTradition,
        masterId: '',
        masterName: `${traditionName}自选经典`,
        period: '自定研习',
        difficulty: '进阶',
        estimatedMinutes: 8,
        intro: formHint.trim() || `个人手动扩展的《${formWork.trim()}》精读笔记模板，可在各段批注中补充体悟。`,
        passages: [
          {
            id: `${newId}_p1`,
            heading: `${formTitle.trim()} · 原文精读`,
            original: formOriginal.trim() || '（请在此处对照典籍原文，或配置 BYOK AI 自动生成完整精读拆解）',
            vernacular: '结合上下文，用平实白话转述此段核心含义，去除神秘化滤镜。',
            structure: [
              '先辨析此段回应的是哪一类日常痛苦或情绪失衡',
              '再提炼其中可操作的调身、调息或观心下手处',
              '最后反观今日处境，记录一次真实可验的微实践',
            ],
            keyWords: [{ word: formTitle.trim(), gloss: '个人标记核心修学词条' }],
            misreading: '切忌把古典修心语汇误读为消极避世、盲目压抑情绪或追求奇特体感。',
            practiceNote: formHint.trim() || '静坐三分钟，将此句作为温柔观照的提示语。',
          },
        ],
      };
      const next = [offlineChapter, ...customChapters];
      setCustomChapters(next);
      saveCustomClassics(next);
      setModalOpen(false);
      setFormWork('');
      setFormTitle('');
      setFormOriginal('');
      setFormHint('');
      navigate(`/reader/${newId}`);
      return;
    }

    setGenerating(true);
    try {
      const prompt = `请为东方生命科学修行网站「道枢」生成一篇结构化的经典细读 JSON 数据。
书名：《${formWork.trim()}》
章节/主题：${formTitle.trim()}
所属脉络：${traditionName}
${formOriginal.trim() ? `用户提供原文：\n${formOriginal.trim()}` : '请选取该章节最具代表性的 2 段经典原文。'}
${formHint.trim() ? `侧重方向：${formHint.trim()}` : ''}

严格只输出合法 JSON 对象（不要加 markdown 代码块；保持各字段精炼：structure 每条 20–40 字、keyWords 1–2 个且释义 20–45 字、misreading 与 practiceNote 各 30–60 字、microCheck 解析 40 字内；JSON 字符串值内禁止出现未转义换行符，如需换行请使用 \\n），结构如下：
{
  "intro": "导读概述（80字内）",
  "period": "成书年代",
  "difficulty": "入门",
  "passages": [
    {
      "heading": "段落小标题",
      "original": "典籍原文",
      "vernacular": "现代白话直译",
      "structure": ["逻辑拆骨步骤1（20–40字）", "步骤2", "步骤3"],
      "keyWords": [{"word": "关键词", "gloss": "精准释义（20–45字）"}],
      "misreading": "常见误读纠偏（30–60字）",
      "practiceNote": "可落地的现代实修与生命科学提示（30–60字）",
      "microCheck": {
        "question": "一道理解检验单选题",
        "options": ["选项A", "选项B", "选项C"],
        "correctIndex": 0,
        "explanation": "解析（40字内）"
      }
    }
  ]
}`;
      const raw = await callChatCompletion(
        aiConfig,
        [
          { role: 'system', content: '你是精通佛道儒瑜伽典籍与现代神经科学的导师，只输出严格 JSON。' },
          { role: 'user', content: prompt },
        ],
        { autoContinue: false, jsonMode: true },
      );

      const parsed = parseLlmJsonObject(raw) as Partial<ClassicChapter>;

      const generatedChapter: ClassicChapter = {
        id: newId,
        title: formTitle.trim(),
        workTitle: formWork.trim(),
        traditionId: formTradition,
        masterId: '',
        masterName: 'AI 辅助扩展 · 个人藏卷',
        period: parsed.period || '典籍汇编',
        difficulty:
          parsed.difficulty === '入门' || parsed.difficulty === '深修' ? parsed.difficulty : '进阶',
        estimatedMinutes: Math.max(5, (parsed.passages?.length ?? 1) * 5),
        intro: parsed.intro || `围绕《${formWork.trim()}》「${formTitle.trim()}」的结构化精读。`,
        passages: Array.isArray(parsed.passages) && parsed.passages.length > 0
          ? parsed.passages.map((p, idx) => ({
              ...p,
              id: `${newId}_p${idx + 1}`,
              structure: Array.isArray(p.structure) ? p.structure : [],
              keyWords: Array.isArray(p.keyWords) ? p.keyWords : [],
            }))
          : [],
      };

      if (generatedChapter.passages.length === 0) {
        throw new Error('模型未返回有效段落，请重试或改用离线模板保存。');
      }

      const next = [generatedChapter, ...customChapters];
      setCustomChapters(next);
      saveCustomClassics(next);
      setModalOpen(false);
      setFormWork('');
      setFormTitle('');
      setFormOriginal('');
      setFormHint('');
      navigate(`/reader/${newId}`);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : '生成失败，请检查 AI 配置或改用离线模板。');
    } finally {
      setGenerating(false);
    }
  };

  const progressPct =
    allChapters.length > 0
      ? Math.min(100, Math.round((completedClassics.length / allChapters.length) * 100))
      : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-amber)]">
            <BookOpenText className="h-4 w-4" /> 经典细读研习室 · {allChapters.length} 部典藏
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            逐段拆骨 · 双栏对照 · 朗诵随批
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setConfigOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
          >
            <KeyRound className="h-3.5 w-3.5" /> {isAiConfigured(aiConfig) ? 'AI 已就绪' : '配置 AI'}
          </button>
          <button
            type="button"
            onClick={() => setEbookModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-3.5 py-2 text-xs font-semibold text-[var(--accent-jade)] transition hover:bg-[color-mix(in_srgb,var(--accent-jade)_16%,var(--bg-surface))]"
          >
            <Library className="h-3.5 w-3.5" /> 导入整本电子书
            {ebookCount > 0 && (
              <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent-jade)] px-1 text-[10px] font-bold tabular-nums text-[#FFFDF8]">
                {ebookCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setGenError(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-amber)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-92"
          >
            <Plus className="h-3.5 w-3.5" /> 扩展经典片段
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[276px_1fr] lg:items-start">
        {/* 左侧目录 */}
        <aside className="card-editorial space-y-3.5 rounded-3xl p-4 lg:sticky lg:top-20">
          {/* 已精读进度 + 搜索框 */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--text-secondary)]">经典研习进度</span>
              <span className="font-semibold tabular-nums text-[var(--accent-jade)]">
                {completedClassics.length} / {allChapters.length}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-color)]">
              <div
                className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜书名 / 标题 / 宗师…"
                aria-label="搜索经典"
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] py-1.5 pr-7 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-amber)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="清除搜索"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTraditionFilter('all')}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                traditionFilter === 'all'
                  ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              全部 ({allChapters.length})
            </button>
            {TRADITIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTraditionFilter(t.id)}
                className="rounded-full px-2.5 py-1 text-[11px] font-semibold transition"
                style={{
                  backgroundColor:
                    traditionFilter === t.id
                      ? `var(${t.accentVar})`
                      : 'var(--bg-subtle)',
                  color: traditionFilter === t.id ? '#FFFDF8' : 'var(--text-secondary)',
                }}
              >
                {t.shortName}
              </button>
            ))}
          </div>

          <div className="max-h-[58vh] space-y-1.5 overflow-y-auto pr-1">
            {filteredChapters.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                未匹配到相关经典章节
              </p>
            ) : (
              filteredChapters.map((ch) => {
                const selected = ch.id === activeChapter?.id;
                const done = completedClassics.includes(ch.id);
                const tr = TRADITION_MAP[ch.traditionId];
                const isCustom = ch.id.startsWith('custom_');
                return (
                  <div
                    key={ch.id}
                    className={`flex items-start justify-between gap-2 rounded-2xl border p-3 transition ${
                      selected
                        ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_10%,var(--bg-surface))]'
                        : 'border-transparent hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <Link to={`/reader/${ch.id}`} className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[10px]">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: `var(${tr?.accentVar ?? '--accent-jade'})` }}
                        />
                        <span className="truncate text-[var(--text-muted)]">
                          {isCustom ? '自选扩展' : ch.difficulty} · {ch.masterName}
                        </span>
                      </div>
                      <div className="font-serif-editorial mt-0.5 truncate text-sm font-bold text-[var(--text-primary)]">
                        《{ch.workTitle}》
                      </div>
                      <div className="truncate text-xs text-[var(--text-secondary)]">{ch.title}</div>
                    </Link>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {done && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-jade)]" />}
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustom(ch.id)}
                          className="text-[var(--text-muted)] hover:text-[var(--accent-cinnabar)]"
                          title="删除自定义片段"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>

        {/* 右侧细读正文 */}
        <main className="space-y-6">
          {!activeChapter ? (
            <div className="card-editorial rounded-3xl p-10 text-center text-sm text-[var(--text-muted)]">
              暂无可展示的经典章节，请点击右上角「扩展经典片段」新建或稍后刷新。
            </div>
          ) : (
            <>
              <section
                className="card-editorial space-y-4 rounded-3xl p-6 sm:p-8"
                style={{
                  borderTop: `4px solid var(${TRADITION_MAP[activeChapter.traditionId]?.accentVar ?? '--accent-amber'})`,
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {TRADITION_MAP[activeChapter.traditionId]?.name} · {activeChapter.masterName} ·{' '}
                      {activeChapter.period} · {activeChapter.difficulty}
                    </div>
                    <h2 className="font-serif-editorial mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                      《{activeChapter.workTitle}》· {activeChapter.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleClassicComplete(activeChapter.id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition"
                    style={{
                      backgroundColor: completedClassics.includes(activeChapter.id)
                        ? 'var(--accent-jade)'
                        : 'color-mix(in srgb, var(--accent-jade) 13%, var(--bg-surface))',
                      color: completedClassics.includes(activeChapter.id)
                        ? '#FFFDF8'
                        : 'var(--accent-jade)',
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {completedClassics.includes(activeChapter.id) ? '已精读' : '标记精读完成'}
                  </button>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {activeChapter.intro}
                </p>

                {/* V5.0 即刻体证：经典 ↔ 实修 ↔ 雅集 ↔ 排雷沙盒直达 */}
                {(() => {
                  const linkInfo = CLASSIC_PRACTICE_LINK_MAP[activeChapter.id];
                  if (!linkInfo) return null;
                  return (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-jade)]/35 bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] px-4 py-3 text-xs">
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[var(--accent-jade)]">
                          即刻体证 · 把这一章落到身心上
                        </div>
                        <p className="text-[11px] text-[var(--text-secondary)]">{linkInfo.insight}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={linkInfo.practice.to}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[var(--accent-jade)] px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-92"
                        >
                          {linkInfo.practice.label}
                        </Link>
                        <Link
                          to={linkInfo.secondary.to}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--accent-amber)]"
                        >
                          {linkInfo.secondary.label}
                        </Link>
                      </div>
                    </div>
                  );
                })()}

                {/* 阅读工具条：单/双栏对照 + 离线语音朗诵控制 */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-color)] pt-3.5">
                  <div className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => toggleViewMode('single')}
                      className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 transition ${
                        viewMode === 'single'
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Rows3 className="h-3.5 w-3.5" /> 单栏精读
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleViewMode('split')}
                      className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 transition ${
                        viewMode === 'split'
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Columns2 className="h-3.5 w-3.5" /> 双栏对照
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleViewMode('vernacular')}
                      className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 transition ${
                        viewMode === 'vernacular'
                          ? 'bg-[var(--accent-jade)] text-white shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                      title="先读流畅现代白话精译，原书选段紧随下方对照"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> 白话优先
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => handleToggleChapterRead(activeChapter)}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-semibold transition"
                      style={{
                        backgroundColor:
                          readingChapterMode || readingPassageId !== null
                            ? 'var(--accent-cinnabar)'
                            : 'color-mix(in srgb, var(--accent-amber) 14%, var(--bg-surface))',
                        color:
                          readingChapterMode || readingPassageId !== null
                            ? '#FFFDF8'
                            : 'var(--accent-amber)',
                      }}
                    >
                      {readingChapterMode || readingPassageId !== null ? (
                        <>
                          <Square className="h-3 w-3 fill-current" /> 停止朗诵
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3 fill-current" /> 连读全章
                        </>
                      )}
                    </button>

                    <div className="inline-flex items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-0.5">
                      {RATE_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setSpeechRate(opt.value)}
                          className={`rounded-[9px] px-2 py-1 font-medium transition ${
                            speechRate === opt.value
                              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setWoodblockEnabled((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-medium transition ${
                        woodblockEnabled
                          ? 'border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] text-[var(--accent-jade)]'
                          : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                      }`}
                      title="朗诵句间轻敲木鱼节拍"
                    >
                      {woodblockEnabled ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                      句间木鱼
                    </button>
                  </div>
                </div>

                {speechNotice && (
                  <div className="rounded-xl border border-[var(--accent-amber)]/35 bg-[color-mix(in_srgb,var(--accent-amber)_8%,var(--bg-surface))] px-3.5 py-2 text-xs text-[var(--accent-amber)]">
                    {speechNotice}
                  </div>
                )}
              </section>

              {activeChapter.passages.map((p, pIdx) => {
                const annKey = `${activeChapter.id}::${p.id}`;
                const picked = quizChoice[p.id];
                const isReadingThis = readingPassageId === p.id;
                const isSplit = viewMode === 'split';
                const isVernacularFirst = viewMode === 'vernacular';

                const originalBlock = (
                  <div className={isSplit ? 'space-y-4 lg:sticky lg:top-24' : 'space-y-4'}>
                    <blockquote
                      className={`rounded-2xl border-l-4 border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_7%,var(--bg-surface))] p-5 transition ${
                        isReadingThis ? 'ring-2 ring-[var(--accent-jade)]/60' : ''
                      }`}
                    >
                      <p className={`whitespace-pre-line font-serif-editorial ${isVernacularFirst ? 'text-sm leading-relaxed text-[var(--text-secondary)]' : 'text-lg leading-loose text-[var(--text-primary)]'}`}>
                        {p.original}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                        <span>
                          {p.originalLang ?? `《${activeChapter.workTitle}》`}
                          {activeChapter.originalWorkTitle && !p.originalLang
                            ? ` · ${activeChapter.originalWorkTitle}`
                            : ''}
                        </span>
                        {isReadingThis && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-jade)]">
                            <Volume2 className="h-3 w-3" /> 朗诵中
                          </span>
                        )}
                      </div>
                    </blockquote>

                    {/* 双栏模式将核心词卡紧跟左侧原文便于对照 */}
                    {isSplit && p.keyWords.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-[11px] font-semibold text-[var(--text-secondary)]">
                          核心词考据
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                          {p.keyWords.map((kw) => (
                            <div
                              key={kw.word}
                              className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/70 p-3 text-xs"
                            >
                              <div className="font-semibold text-[var(--text-primary)]">
                                {kw.word}
                                {kw.original && (
                                  <span className="ml-1.5 font-normal italic text-[var(--accent-jade)]">
                                    {kw.original}
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                                {kw.gloss}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );

                const commentaryBlock = (
                  <div className="space-y-4">
                    {/* 白话 */}
                    <div className={`subtle-surface rounded-2xl p-4 leading-relaxed text-[var(--text-primary)] ${isVernacularFirst ? 'border border-[var(--accent-jade)]/35 text-[15.5px] leading-[1.9]' : 'text-sm'}`}>
                      <span className="font-semibold text-[var(--accent-jade)]">
                        {isVernacularFirst ? '现代白话精译：' : '白话直解：'}
                      </span>
                      {p.vernacular}
                    </div>
                    {isVernacularFirst && originalBlock}

                    {/* 逻辑拆骨 */}
                    {p.structure.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[var(--text-secondary)]">
                          逻辑与实修拆骨
                        </div>
                        <ol className="space-y-2">
                          {p.structure.map((step, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-primary)]"
                            >
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent-indigo)] text-[10px] font-bold text-white">
                                {i + 1}
                              </span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* 单栏模式关键词保持在拆骨下方 */}
                    {!isSplit && p.keyWords.length > 0 && (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {p.keyWords.map((kw) => (
                          <div
                            key={kw.word}
                            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/70 p-3 text-xs"
                          >
                            <div className="font-semibold text-[var(--text-primary)]">
                              {kw.word}
                              {kw.original && (
                                <span className="ml-1.5 font-normal italic text-[var(--accent-jade)]">
                                  {kw.original}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                              {kw.gloss}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 误读纠偏 */}
                    <div className="rounded-2xl border border-[var(--accent-cinnabar)]/30 bg-[color-mix(in_srgb,var(--accent-cinnabar)_6%,var(--bg-surface))] p-4 text-xs leading-relaxed">
                      <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-cinnabar)]">
                        <AlertTriangle className="h-3.5 w-3.5" /> 常见误读纠偏
                      </div>
                      <p className="text-[var(--text-primary)]">{p.misreading}</p>
                    </div>

                    {/* 实修提示 */}
                    {p.practiceNote && (
                      <div className="rounded-2xl border border-[var(--accent-jade)]/30 bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] p-4 text-xs leading-relaxed">
                        <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-jade)]">
                          <Sparkles className="h-3.5 w-3.5" /> 实修与生命科学提示
                        </div>
                        <p className="text-[var(--text-primary)]">{p.practiceNote}</p>
                      </div>
                    )}

                    {/* 互动检验题 */}
                    {p.microCheck && (
                      <div className="subtle-surface space-y-2.5 rounded-2xl p-4">
                        <div className="text-xs font-semibold text-[var(--text-primary)]">
                          小检验：{p.microCheck.question}
                        </div>
                        <div className="space-y-1.5">
                          {p.microCheck.options.map((opt, idx) => {
                            const isPicked = picked === idx;
                            const isCorrect = idx === p.microCheck!.correctIndex;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setQuizChoice((prev) => ({ ...prev, [p.id]: idx }))}
                                className="w-full rounded-xl border px-3 py-2 text-left text-xs transition"
                                style={{
                                  borderColor: isPicked
                                    ? isCorrect
                                      ? 'var(--accent-jade)'
                                      : 'var(--accent-cinnabar)'
                                    : 'var(--border-color)',
                                  backgroundColor: isPicked
                                    ? isCorrect
                                      ? 'color-mix(in srgb, var(--accent-jade) 12%, var(--bg-surface))'
                                      : 'color-mix(in srgb, var(--accent-cinnabar) 10%, var(--bg-surface))'
                                    : 'var(--bg-surface)',
                                }}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {picked !== undefined && (
                          <div className="rounded-xl bg-[var(--bg-surface)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                            <strong
                              style={{
                                color:
                                  picked === p.microCheck.correctIndex
                                    ? 'var(--accent-jade)'
                                    : 'var(--accent-cinnabar)',
                              }}
                            >
                              {picked === p.microCheck.correctIndex ? '契理！' : '再思：'}
                            </strong>
                            {p.microCheck.explanation}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 个人批注 */}
                    <div className="space-y-2 border-t border-[var(--border-color)] pt-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-secondary)]">
                          <PenLine className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 本段个人批注
                        </span>
                        <button
                          type="button"
                          onClick={() => saveReadingAnnotation(annKey, annotationDrafts[annKey] ?? '')}
                          className="font-semibold text-[var(--accent-jade)] hover:underline"
                        >
                          保存批注
                        </button>
                      </div>
                      <textarea
                        value={annotationDrafts[annKey] ?? ''}
                        onChange={(e) =>
                          setAnnotationDrafts((prev) => ({ ...prev, [annKey]: e.target.value }))
                        }
                        onBlur={() => saveReadingAnnotation(annKey, annotationDrafts[annKey] ?? '')}
                        rows={2}
                        placeholder="写下你的批注、质疑或今日印证…"
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-jade)] focus:outline-none"
                      />
                    </div>
                  </div>
                );

                return (
                  <article key={p.id} className="card-editorial space-y-5 rounded-3xl p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
                          第 {pIdx + 1} 节
                        </span>
                        <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                          {p.heading}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTogglePassageRead(activeChapter, pIdx, p.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition"
                        style={{
                          borderColor:
                            isReadingThis && !readingChapterMode
                              ? 'var(--accent-cinnabar)'
                              : 'var(--border-color)',
                          backgroundColor:
                            isReadingThis && !readingChapterMode
                              ? 'color-mix(in srgb, var(--accent-cinnabar) 10%, var(--bg-surface))'
                              : 'var(--bg-surface)',
                          color:
                            isReadingThis && !readingChapterMode
                              ? 'var(--accent-cinnabar)'
                              : 'var(--text-secondary)',
                        }}
                      >
                        {isReadingThis && !readingChapterMode ? (
                          <>
                            <Square className="h-3 w-3 fill-current" /> 停止
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5" /> 朗诵此段
                          </>
                        )}
                      </button>
                    </div>

                    {isSplit ? (
                      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
                        {originalBlock}
                        {commentaryBlock}
                      </div>
                    ) : isVernacularFirst ? (
                      <div className="space-y-5">
                        {commentaryBlock}
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {originalBlock}
                        {commentaryBlock}
                      </div>
                    )}
                  </article>
                );
              })}
            </>
          )}
        </main>
      </div>

      {/* 手动扩展经典片段弹窗 */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="扩展经典片段"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="card-editorial animate-fade-up w-full max-w-lg space-y-4 rounded-3xl p-6"
            style={{ boxShadow: 'var(--shadow-popover)' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  手动扩展经典片段
                </h3>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  支持通过 BYOK AI 生成完整精读拆解，也可直接生成离线模板后手动批注。
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {genError && (
              <div className="rounded-xl border border-[var(--accent-cinnabar)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_10%,var(--bg-surface))] p-3 text-xs text-[var(--accent-cinnabar)]">
                {genError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-[var(--text-secondary)]">典籍名称 *</label>
                  <input
                    value={formWork}
                    onChange={(e) => setFormWork(e.target.value)}
                    placeholder="如：金刚经 / 南华经 / 论语"
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--text-secondary)]">所属脉络</label>
                  <select
                    value={formTradition}
                    onChange={(e) => setFormTradition(e.target.value as TraditionId)}
                    className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                  >
                    {TRADITIONS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">章节或主题 *</label>
                <input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="如：应无所住而生其心"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">原文（可选）</label>
                <textarea
                  rows={2}
                  value={formOriginal}
                  onChange={(e) => setFormOriginal(e.target.value)}
                  placeholder="可粘贴原文，留空则由 AI 精选代表段…"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">研习侧重（可选）</label>
                <input
                  value={formHint}
                  onChange={(e) => setFormHint(e.target.value)}
                  placeholder="如：聚焦情绪反刍与工作焦虑调节"
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-2 text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={generating}
                onClick={() => handleCreateCustomChapter(false)}
                className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              >
                用离线模板保存
              </button>
              <button
                type="button"
                disabled={generating}
                onClick={() => {
                  if (!isAiConfigured(aiConfig)) {
                    setConfigOpen(true);
                    return;
                  }
                  handleCreateCustomChapter(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-amber)] px-4 py-2 text-xs font-semibold text-white hover:opacity-92 disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {generating
                  ? '正在生成精读…'
                  : isAiConfigured(aiConfig)
                    ? 'AI 生成精读并存入'
                    : '配置 AI 后生成'}
              </button>
            </div>
          </div>
        </div>
      )}

      <EbookImportModal
        open={ebookModalOpen}
        onClose={() => setEbookModalOpen(false)}
        aiConfig={aiConfig}
        onOpenAiConfig={() => setConfigOpen(true)}
        onBooksChange={setEbookCount}
        onChapterCreated={(chapter) => {
          const next = [chapter, ...customChapters];
          setCustomChapters(next);
          saveCustomClassics(next);
          navigate(`/reader/${chapter.id}`);
        }}
      />

      <AiConfigModal
        open={configOpen}
        config={aiConfig}
        onClose={() => setConfigOpen(false)}
        onSave={setAiConfig}
      />
    </div>
  );
};

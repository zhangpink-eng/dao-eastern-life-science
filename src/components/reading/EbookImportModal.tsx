import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BookMarked,
  BookOpen,
  CheckSquare,
  FileText,
  Library,
  Loader2,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { EbookConceptXray, extractGlossaryAliases, type XraySelectedItem } from './EbookConceptXray';
import type { GlossaryTerm } from '../../types/cultivation';
import { TRADITION_MAP, TRADITIONS } from '../../data/traditions';
import {
  callChatCompletion,
  isAiConfigured,
  type AiConfig,
} from '../../services/aiClient';
import { parseLlmJsonObject } from '../../services/jsonRepair';
import {
  detectExcerptStyle,
  groupPassagesToTarget,
  sanitizeSourceExcerpt,
} from '../../shared-core/readingTextTools';
import {
  deleteEbook,
  listEbooks,
  parseEbookFile,
  saveEbook,
  type EbookChapter,
  type EbookFormat,
  type ParsedEbook,
} from '../../services/ebookParser';
import type {
  ClassicChapter,
  ClassicMicroCheck,
  ClassicPassage,
  TraditionId,
} from '../../types/cultivation';

interface EbookImportModalProps {
  open: boolean;
  onClose: () => void;
  aiConfig: AiConfig;
  onOpenAiConfig: () => void;
  onChapterCreated: (chapter: ClassicChapter) => void;
  onBooksChange?: (count: number) => void;
}

const FORMAT_LABELS: Record<EbookFormat, { label: string; colorVar: string }> = {
  epub: { label: 'EPUB', colorVar: '--accent-jade' },
  txt: { label: 'TXT', colorVar: '--accent-amber' },
  md: { label: 'MD', colorVar: '--accent-indigo' },
  html: { label: 'HTML', colorVar: '--accent-lotus' },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatCharCount(count: number): string {
  if (count >= 10000) return `${(count / 10000).toFixed(1)} 万字`;
  return `${count.toLocaleString()} 字`;
}

function formatUploadDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString('zh-CN', {
      month: 'numeric',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function countOccurrences(text: string, lowerQuery: string): number {
  if (!lowerQuery) return 0;
  const hay = text.toLowerCase();
  let count = 0;
  let pos = 0;
  while (true) {
    const idx = hay.indexOf(lowerQuery, pos);
    if (idx === -1) break;
    count += 1;
    pos = idx + lowerQuery.length;
  }
  return count;
}

function renderHighlightedText(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const lowerText = text.toLowerCase();
  const lowerQ = q.toLowerCase();
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let hit = 0;

  while (cursor < text.length) {
    const idx = lowerText.indexOf(lowerQ, cursor);
    if (idx === -1) {
      parts.push(text.slice(cursor));
      break;
    }
    if (idx > cursor) {
      parts.push(text.slice(cursor, idx));
    }
    parts.push(
      <mark
        key={`hl_${hit}`}
        className="rounded px-0.5 text-[var(--text-primary)]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--accent-amber) 34%, transparent)',
        }}
      >
        {text.slice(idx, idx + q.length)}
      </mark>,
    );
    cursor = idx + q.length;
    hit += 1;
  }
  return parts;
}

function guessTraditionFromText(title: string, author: string): TraditionId {
  const sample = `${title} ${author}`;
  if (/道|老子|庄子|南华|黄庭|清静|抱朴|太上|悟真|列子|周易|易经/.test(sample)) {
    return 'daoism';
  }
  if (/论语|孟子|大学|中庸|传习录|阳明|儒|礼记|荀子|朱子|朱熹|近思录/.test(sample)) {
    return 'confucianism';
  }
  if (/瑜伽|薄伽梵|奥义|哈他|帕坦伽利|脉轮|吠陀|yoga|gita|upanishad/i.test(sample)) {
    return 'yoga';
  }
  return 'buddhism';
}

function sanitizeMicroCheck(raw: unknown): ClassicMicroCheck | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const question = typeof obj.question === 'string' ? obj.question.trim() : '';
  const options = Array.isArray(obj.options)
    ? obj.options.map((o) => String(o ?? '').trim()).filter(Boolean)
    : [];
  if (!question || options.length < 2) return undefined;
  const rawIdx = typeof obj.correctIndex === 'number' ? Math.floor(obj.correctIndex) : 0;
  const correctIndex = Math.max(0, Math.min(options.length - 1, rawIdx));
  const explanation =
    typeof obj.explanation === 'string' && obj.explanation.trim()
      ? obj.explanation.trim()
      : '请结合原文语境与白话直解再作体察。';
  return { question, options, correctIndex, explanation };
}

const ANCHORS_STORAGE_KEY = 'daoshu_ebook_anchors_v1';

interface BasketItem {
  key: string; // `${chapterIdx}::${paraIdx}`
  chapterIdx: number;
  paraIdx: number;
  chapterTitle: string;
  text: string;
}

function loadAnchorsMap(): Record<string, BasketItem[]> {
  try {
    const raw = window.localStorage.getItem(ANCHORS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, BasketItem[]>) : {};
  } catch {
    return {};
  }
}

function saveBookAnchors(bookId: string, items: BasketItem[]): void {
  try {
    const map = loadAnchorsMap();
    if (items.length === 0) {
      delete map[bookId];
    } else {
      map[bookId] = items.slice(0, 40);
    }
    window.localStorage.setItem(ANCHORS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

const GLOSSARY_ALIAS_MAP = extractGlossaryAliases();
const GLOSSARY_KEYS_SORTED = Array.from(GLOSSARY_ALIAS_MAP.keys()).sort(
  (a, b) => b.length - a.length,
);

function renderParagraphWithTerms(
  text: string,
  query: string,
  onPickTerm: (term: GlossaryTerm) => void,
): React.ReactNode {
  if (query.trim()) {
    return renderHighlightedText(text, query);
  }
  // 扫描前 40 个高频词条做轻量高亮弹窗（避免超长段落过多 DOM 节点）
  const segments: React.ReactNode[] = [];
  let cursor = 0;
  let count = 0;
  while (cursor < text.length && count < 18) {
    let bestIdx = -1;
    let bestKey = '';
    for (const key of GLOSSARY_KEYS_SORTED) {
      const idx = text.indexOf(key, cursor);
      if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
        bestIdx = idx;
        bestKey = key;
      }
    }
    if (bestIdx === -1) break;
    if (bestIdx > cursor) segments.push(text.slice(cursor, bestIdx));
    const matchedTerm = GLOSSARY_ALIAS_MAP.get(bestKey);
    if (matchedTerm) {
      segments.push(
        <button
          key={`gt_${bestIdx}_${bestKey}`}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPickTerm(matchedTerm);
          }}
          className="inline cursor-pointer rounded border-b border-dashed border-[var(--accent-jade)]/65 bg-[color-mix(in_srgb,var(--accent-jade)_9%,transparent)] px-0.5 font-medium text-[var(--accent-jade)] hover:bg-[color-mix(in_srgb,var(--accent-jade)_18%,transparent)]"
          title={`点击查看「${matchedTerm.term}」释义`}
        >
          {bestKey}
        </button>,
      );
      count += 1;
    } else {
      segments.push(bestKey);
    }
    cursor = bestIdx + bestKey.length;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}

export const EbookImportModal: React.FC<EbookImportModalProps> = ({
  open,
  onClose,
  aiConfig,
  onOpenAiConfig,
  onChapterCreated,
  onBooksChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeParaListRef = useRef<HTMLDivElement | null>(null);

  const [books, setBooks] = useState<ParsedEbook[]>([]);
  const [loadingShelf, setLoadingShelf] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parseStatus, setParseStatus] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeBook, setActiveBook] = useState<ParsedEbook | null>(null);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [workbenchTab, setWorkbenchTab] = useState<'toc' | 'xray'>('toc');
  const [selectedBasket, setSelectedBasket] = useState<BasketItem[]>([]);
  const [popoverTerm, setPopoverTerm] = useState<GlossaryTerm | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [workTitle, setWorkTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [chapterTitle, setChapterTitle] = useState('');
  const [traditionId, setTraditionId] = useState<TraditionId>('buddhism');
  const [cleanMarkers, setCleanMarkers] = useState(true);
  const [passageCount, setPassageCount] = useState<3 | 4>(3);
  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState<string | null>(null);

  const refreshShelf = useCallback(async () => {
    setLoadingShelf(true);
    try {
      const list = await listEbooks();
      setBooks(list);
      onBooksChange?.(list.length);
    } finally {
      setLoadingShelf(false);
    }
  }, [onBooksChange]);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    refreshShelf();
  }, [open, refreshShelf]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !generating && !parsing) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, generating, parsing, onClose]);

  const openBookInWorkbench = useCallback((book: ParsedEbook) => {
    const firstChapter = book.chapters[0] ?? null;
    const savedMap = loadAnchorsMap();
    const restored = Array.isArray(savedMap[book.id]) ? savedMap[book.id] : [];
    setActiveBook(book);
    setActiveChapterId(firstChapter?.id ?? null);
    setWorkbenchTab('toc');
    setSelectedBasket(restored);
    setPopoverTerm(null);
    setSearchQuery('');
    setWorkTitle(book.title);
    setAuthorName(book.author);
    setChapterTitle(firstChapter?.title ?? '');
    setTraditionId(guessTraditionFromText(book.title, book.author));
    setErrorMsg(null);
  }, []);

  useEffect(() => {
    if (!activeBook) return;
    saveBookAnchors(activeBook.id, selectedBasket);
  }, [activeBook, selectedBasket]);

  const handleSelectChapter = useCallback((chapter: EbookChapter) => {
    setActiveChapterId(chapter.id);
    setWorkbenchTab('toc');
    setChapterTitle(chapter.title);
    setErrorMsg(null);
    activeParaListRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const activeChapter = useMemo(() => {
    if (!activeBook) return null;
    return activeBook.chapters.find((c) => c.id === activeChapterId) ?? activeBook.chapters[0] ?? null;
  }, [activeBook, activeChapterId]);

  // 全书实时搜索统计
  const searchStats = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const hitsByChapter = new Map<string, number>();
    let matchedChapters = 0;
    let totalHits = 0;
    if (!activeBook || !q) {
      return { hitsByChapter, matchedChapters, totalHits, active: false };
    }
    for (const ch of activeBook.chapters) {
      let count = countOccurrences(ch.title, q);
      for (const p of ch.paragraphs) {
        count += countOccurrences(p, q);
      }
      if (count > 0) {
        hitsByChapter.set(ch.id, count);
        matchedChapters += 1;
        totalHits += count;
      }
    }
    return { hitsByChapter, matchedChapters, totalHits, active: true };
  }, [activeBook, searchQuery]);

  const activeChapterIdx = useMemo(() => {
    if (!activeBook || !activeChapter) return -1;
    return activeBook.chapters.findIndex((c) => c.id === activeChapter.id);
  }, [activeBook, activeChapter]);

  const selectedSet = useMemo(
    () => new Set(selectedBasket.map((item) => item.key)),
    [selectedBasket],
  );

  const selectedParagraphs = useMemo(
    () => selectedBasket.map((item) => item.text).filter((p) => p.length > 0),
    [selectedBasket],
  );

  const selectedCharCount = useMemo(
    () => selectedParagraphs.reduce((sum, p) => sum + p.length, 0),
    [selectedParagraphs],
  );

  const toggleParagraph = (idx: number) => {
    if (!activeChapter || activeChapterIdx < 0) return;
    const text = activeChapter.paragraphs[idx];
    if (!text) return;
    const key = `${activeChapterIdx}::${idx}`;
    setSelectedBasket((prev) => {
      if (prev.some((item) => item.key === key)) {
        return prev.filter((item) => item.key !== key);
      }
      return [
        ...prev,
        { key, chapterIdx: activeChapterIdx, paraIdx: idx, chapterTitle: activeChapter.title, text },
      ].sort((a, b) => a.chapterIdx - b.chapterIdx || a.paraIdx - b.paraIdx);
    });
  };

  const handleAddFromXray = useCallback((items: XraySelectedItem[]) => {
    setSelectedBasket((prev) => {
      const existing = new Set(prev.map((p) => p.key));
      const added: BasketItem[] = [];
      for (const it of items) {
        const key = `${it.chapterIdx}::${it.paraIdx}`;
        if (!existing.has(key)) {
          existing.add(key);
          added.push({
            key,
            chapterIdx: it.chapterIdx,
            paraIdx: it.paraIdx,
            chapterTitle: it.chapterTitle,
            text: it.text,
          });
        }
      }
      if (added.length === 0) return prev;
      return [...prev, ...added].sort((a, b) => a.chapterIdx - b.chapterIdx || a.paraIdx - b.paraIdx);
    });
  }, []);

  const handleSelectFirstThree = () => {
    if (!activeChapter || activeChapterIdx < 0) return;
    const count = Math.min(3, activeChapter.paragraphs.length);
    const items: XraySelectedItem[] = Array.from({ length: count }, (_, idx) => ({
      chapterIdx: activeChapterIdx,
      paraIdx: idx,
      chapterTitle: activeChapter.title,
      text: activeChapter.paragraphs[idx],
    }));
    handleAddFromXray(items);
  };

  const handleClearSelection = () => {
    setSelectedBasket([]);
  };

  const processFile = async (file: File) => {
    setErrorMsg(null);
    setParsing(true);
    setParseStatus(`正在解析《${file.name}》…`);
    try {
      const parsed = await parseEbookFile(file);
      setParseStatus(`已解析 ${parsed.chapters.length} 章 · ${formatCharCount(parsed.totalChars)}，正在存入本地书架…`);
      await saveEbook(parsed);
      const updatedList = await listEbooks();
      setBooks(updatedList);
      onBooksChange?.(updatedList.length);
      openBookInWorkbench(parsed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '电子书解析失败，请检查文件是否完整。');
    } finally {
      setParsing(false);
      setParseStatus(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const handleDeleteBook = async (e: React.MouseEvent, bookId: string) => {
    e.stopPropagation();
    try {
      await deleteEbook(bookId);
      const updated = books.filter((b) => b.id !== bookId);
      setBooks(updated);
      onBooksChange?.(updated.length);
      if (activeBook?.id === bookId) {
        setActiveBook(null);
        setActiveChapterId(null);
        setSelectedBasket([]);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '删除本地藏书失败。');
    }
  };

  const handleGenerateOffline = () => {
    if (!activeBook || !activeChapter || selectedParagraphs.length === 0) {
      setErrorMsg('请先在右侧勾选至少 1 个自然段。');
      return;
    }
    setErrorMsg(null);

    const newId = `custom_${Date.now()}`;
    const cleanWork = workTitle.trim() || activeBook.title;
    const cleanAuthor = authorName.trim() || activeBook.author || '佚名';
    const cleanTitle = chapterTitle.trim() || activeChapter.title;
    const traditionName = TRADITION_MAP[traditionId]?.name ?? traditionId;
    const cleanedSelected = selectedParagraphs
      .map((p) => (cleanMarkers ? sanitizeSourceExcerpt(p) : p))
      .filter(Boolean);
    const grouped = groupPassagesToTarget(cleanedSelected, passageCount);

    const passages: ClassicPassage[] = grouped.map((text, idx) => ({
      id: `${newId}_p${idx + 1}`,
      heading:
        grouped.length === 1 ? `${cleanTitle} · 选段精读` : `${cleanTitle} · 选段 ${idx + 1}`,
      original: text,
      originalLang: `《${cleanWork}》· ${activeChapter.title}`,
      vernacular: '（离线直出模式）可先对照原文慢读，开启双栏对照或朗诵跟读，并在下方批注中写下你的白话理解。',
      structure: [
        '圈出此段反复出现的核心词或转折处，辨析作者要回应的困惑',
        '区分其中的修心原则与具体的调身、调息或观察方法',
        '联系今日一件具体小事，写下一条可验证的微实践',
      ],
      keyWords: [
        {
          word: cleanWork,
          gloss: `出自电子书导入藏卷（${traditionName}脉络 · 作者：${cleanAuthor}）`,
        },
      ],
      misreading: '切忌脱离上下文断章取义，或将古典语汇神秘化；不妨保留疑问，与同书其他章节互证。',
      practiceNote: '可点击右上角「朗诵此段」配合句间木鱼慢诵一遍，同时觉察肩颈与呼吸节奏变化。',
    }));

    const chapter: ClassicChapter = {
      id: newId,
      title: cleanTitle,
      workTitle: cleanWork,
      traditionId,
      masterId: '',
      masterName: `${cleanAuthor} · 电子书藏卷`,
      period: `${FORMAT_LABELS[activeBook.format].label} 选段`,
      difficulty: '进阶',
      estimatedMinutes: Math.max(5, Math.ceil(selectedCharCount / 300)),
      intro: `摘自本地藏书《${cleanWork}》（${cleanAuthor}）之「${activeChapter.title}」，共选 ${selectedParagraphs.length} 段、${selectedCharCount} 字。支持双栏对照、离线朗诵与逐段批注。`,
      passages,
    };

    onChapterCreated(chapter);
    onClose();
  };

  const handleGenerateAi = async () => {
    if (!activeBook || !activeChapter || selectedParagraphs.length === 0) {
      setErrorMsg('请先在右侧勾选至少 1 个自然段。');
      return;
    }
    if (!isAiConfigured(aiConfig)) {
      onOpenAiConfig();
      return;
    }

    setErrorMsg(null);
    setGenerating(true);
    setGenProgress(null);

    const newId = `custom_${Date.now()}`;
    const cleanWork = workTitle.trim() || activeBook.title;
    const cleanAuthor = authorName.trim() || activeBook.author || '佚名';
    const cleanTitle = chapterTitle.trim() || activeChapter.title;
    const traditionName = TRADITION_MAP[traditionId]?.name ?? traditionId;

    const cleanedSelected = selectedParagraphs
      .map((p) => (cleanMarkers ? sanitizeSourceExcerpt(p) : p))
      .filter(Boolean);
    const aiParagraphs = groupPassagesToTarget(cleanedSelected, passageCount);
    const detectedStyle = detectExcerptStyle(cleanedSelected.join('\n\n'));
    const total = aiParagraphs.length;
    const BATCH_SIZE = 2;

    const generateBatch = async (
      batch: string[],
      startIndex: number,
      includeMeta: boolean,
    ): Promise<{
      title?: string;
      originalWorkTitle?: string;
      intro?: string;
      period?: string;
      difficulty?: ClassicChapter['difficulty'];
      passages: ClassicPassage[];
    }> => {
      const startLabel = startIndex + 1;
      const endLabel = startIndex + batch.length;
      const excerptBlock = batch
        .map((text, offset) => `【第 ${startIndex + offset + 1} 段】\n${text.slice(0, 2400)}`)
        .join('\n\n');
      const metaFields = includeMeta
        ? `  "title": "富有启发性的细读专题标题（8–18字）",\n  "originalWorkTitle": "典籍原名与成书年代",\n  "intro": "导读概述（70字内，点明此选段的核心关窍与现代价值）",\n  "period": "成书年代或版本标注",\n  "difficulty": "入门",\n`
        : '';

      const prompt = `请为东方生命科学修行网站「道枢」基于以下第 ${startLabel}–${endLabel} 段原书片段，生成精炼的结构化经典细读 JSON 数据。

书名：《${cleanWork}》
作者：${cleanAuthor}
原书章节：${activeChapter.title}
研习主题：${cleanTitle}
归属脉络：${traditionName}
识别文体/语种：${detectedStyle.detectedLang}

【第 ${startLabel}–${endLabel} 段原书片段】：
${excerptBlock}

重要规则：
1. 严禁输出 original 原文字段（系统已在本地完整保留净洗后的原段正文），请只输出晓畅白话与四维精解；
2. 每项必须带准确的 "index"（整数，对应段号 ${startLabel} 到 ${endLabel}）；
3. vernacular 为通透平实的现代白话精译（忠实原文、易读无翻译腔）；structure 2–3 条（每条 20–40 字）；keyWords 1–2 个词条（每条 gloss 20–45 字）；misreading 30–60 字；practiceNote 30–60 字；microCheck 含 1 题 + 3 个短选项 + explanation（40 字内）；
4. 严格只输出合法 JSON 对象（不要加 markdown 代码块；所有双引号内禁止出现未转义换行符或未转义英文双引号，如需引用请用中文弯引号“”或单引号，换行请用 \\n）。

结构如下：
{
${metaFields}  "passages": [
    {
      "index": ${startLabel},
      "heading": "段落小标题",
      "vernacular": "准确平实的现代白话直译",
      "structure": ["逻辑与实修拆骨步骤1（20–40字）", "步骤2"],
      "keyWords": [{"word": "关键词", "gloss": "精准考据释义（20–45字）"}],
      "misreading": "常见误读纠偏（30–60字）",
      "practiceNote": "可落地的现代实修提示（30–60字）",
      "microCheck": {
        "question": "一道检验是否读懂此段的单选题",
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
          {
            role: 'system',
            content: '你是精通佛道儒瑜伽典籍考据与现代神经科学的导师，只输出严格 JSON。',
          },
          { role: 'user', content: prompt },
        ],
        { autoContinue: false, jsonMode: true },
      );

      const parsed = parseLlmJsonObject(raw);
      const rawPassages: unknown[] = Array.isArray(parsed.passages) ? parsed.passages : [];
      const rawItems = rawPassages.filter(
        (item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'),
      );

      if (rawItems.length === 0) {
        throw new Error(`第 ${startLabel}–${endLabel} 段未返回有效细读数据，请重试。`);
      }

      const mapped: ClassicPassage[] = batch.map((origText, offset) => {
        const globalNumber = startIndex + offset + 1;
        const byIndex = rawItems.find(
          (item) => typeof item.index === 'number' && Math.round(item.index) === globalNumber,
        );
        const p = byIndex ?? rawItems[offset] ?? {};
        const heading =
          typeof p.heading === 'string' && p.heading.trim()
            ? p.heading.trim()
            : `${cleanTitle} · 第 ${globalNumber} 节`;
        const vernacular =
          typeof p.vernacular === 'string' && p.vernacular.trim()
            ? p.vernacular.trim()
            : '结合上下文，用平实白话转述此段核心含义。';
        const structure = Array.isArray(p.structure)
          ? p.structure.map((s) => String(s ?? '').trim()).filter(Boolean)
          : [];
        const keyWords = Array.isArray(p.keyWords)
          ? (p.keyWords as unknown[])
              .filter((kw): kw is Record<string, unknown> => Boolean(kw && typeof kw === 'object'))
              .map((kw) => ({
                word: String(kw.word ?? '').trim(),
                ...(typeof kw.original === 'string' && kw.original.trim()
                  ? { original: kw.original.trim() }
                  : {}),
                gloss: String(kw.gloss ?? '').trim(),
              }))
              .filter((kw) => kw.word && kw.gloss)
          : [];
        const misreading =
          typeof p.misreading === 'string' && p.misreading.trim()
            ? p.misreading.trim()
            : '切忌把古典修心语汇神秘化或断章取义。';
        const practiceNote =
          typeof p.practiceNote === 'string' && p.practiceNote.trim()
            ? p.practiceNote.trim()
            : undefined;
        const microCheck = sanitizeMicroCheck(p.microCheck);

        return {
          id: `${newId}_p${globalNumber}`,
          heading,
          original: origText,
          originalLang:
            detectedStyle.kind === 'modern-zh'
              ? `《${cleanWork}》· 原书选段`
              : `${detectedStyle.detectedLang} · 《${cleanWork}》`,
          vernacular,
          structure,
          keyWords,
          misreading,
          ...(practiceNote ? { practiceNote } : {}),
          ...(microCheck ? { microCheck } : {}),
        };
      });

      return {
        title:
          includeMeta && typeof parsed.title === 'string' && parsed.title.trim()
            ? parsed.title.trim()
            : undefined,
        originalWorkTitle:
          includeMeta &&
          typeof parsed.originalWorkTitle === 'string' &&
          parsed.originalWorkTitle.trim()
            ? parsed.originalWorkTitle.trim()
            : undefined,
        intro:
          includeMeta && typeof parsed.intro === 'string' && parsed.intro.trim()
            ? parsed.intro.trim()
            : undefined,
        period:
          includeMeta && typeof parsed.period === 'string' && parsed.period.trim()
            ? parsed.period.trim()
            : undefined,
        difficulty:
          includeMeta && (parsed.difficulty === '入门' || parsed.difficulty === '深修')
            ? parsed.difficulty
            : undefined,
        passages: mapped,
      };
    };

    try {
      const passages: ClassicPassage[] = new Array(total);
      let metaTitle: string | undefined;
      let metaOriginalWorkTitle: string | undefined;
      let metaIntro: string | undefined;
      let metaPeriod: string | undefined;
      let metaDifficulty: ClassicChapter['difficulty'] = '进阶';

      for (let start = 0; start < total; start += BATCH_SIZE) {
        const end = Math.min(start + BATCH_SIZE, total);
        const batch = aiParagraphs.slice(start, end);
        const isFirstBatch = start === 0;
        setGenProgress(
          start + 1 === end
            ? `正在生成第 ${start + 1} / ${total} 段…`
            : `正在生成第 ${start + 1}–${end} / ${total} 段…`,
        );

        try {
          const result = await generateBatch(batch, start, isFirstBatch);
          if (result.title) metaTitle = result.title;
          if (result.originalWorkTitle) metaOriginalWorkTitle = result.originalWorkTitle;
          if (result.intro) metaIntro = result.intro;
          if (result.period) metaPeriod = result.period;
          if (result.difficulty) metaDifficulty = result.difficulty;
          result.passages.forEach((p, offset) => {
            passages[start + offset] = p;
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : '';
          if (batch.length > 1 && msg.includes('finish_reason: length')) {
            for (let offset = 0; offset < batch.length; offset += 1) {
              const singleStart = start + offset;
              setGenProgress(`正在生成第 ${singleStart + 1} / ${total} 段…`);
              const singleResult = await generateBatch(
                [batch[offset]],
                singleStart,
                isFirstBatch && offset === 0,
              );
              if (singleResult.title) metaTitle = singleResult.title;
              if (singleResult.originalWorkTitle) {
                metaOriginalWorkTitle = singleResult.originalWorkTitle;
              }
              if (singleResult.intro) metaIntro = singleResult.intro;
              if (singleResult.period) metaPeriod = singleResult.period;
              if (singleResult.difficulty) metaDifficulty = singleResult.difficulty;
              passages[singleStart] = singleResult.passages[0];
            }
          } else {
            throw err;
          }
        }
      }

      const chapter: ClassicChapter = {
        id: newId,
        title: metaTitle ?? cleanTitle,
        workTitle: cleanWork,
        ...(metaOriginalWorkTitle ? { originalWorkTitle: metaOriginalWorkTitle } : {}),
        traditionId,
        masterId: '',
        masterName: `${cleanAuthor} · AI 电子书细读`,
        period: metaPeriod ?? `${FORMAT_LABELS[activeBook.format].label} 选段`,
        difficulty: metaDifficulty,
        estimatedMinutes: Math.max(5, passages.length * 5),
        intro:
          metaIntro ??
          `基于《${cleanWork}》「${activeChapter.title}」选段（${selectedParagraphs.length} 段 · ${selectedCharCount} 字）生成的结构化深度细读。`,
        passages,
      };

      onChapterCreated(chapter);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'AI 生成细读失败，请检查配置或改用离线即时生成。',
      );
    } finally {
      setGenerating(false);
      setGenProgress(null);
    }
  };

  if (!open) return null;

  const charHintColor =
    selectedCharCount === 0
      ? 'var(--text-muted)'
      : selectedCharCount >= 200 && selectedCharCount <= 2500
        ? 'var(--accent-jade)'
        : 'var(--accent-amber)';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-5"
      onClick={() => {
        if (!generating && !parsing) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="导入整本电子书"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card-editorial animate-fade-up flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
        style={{ boxShadow: 'var(--shadow-popover)' }}
      >
        {/* 顶部栏 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {activeBook && (
              <button
                type="button"
                disabled={generating}
                onClick={() => {
                  setActiveBook(null);
                  setActiveChapterId(null);
                  setSelectedBasket([]);
                  setPopoverTerm(null);
                  setSearchQuery('');
                  setErrorMsg(null);
                }}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-amber)] hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> 返回书架
              </button>
            )}
            <div className="min-w-0">
              <h3 className="font-serif-editorial flex items-center gap-2 truncate text-lg font-bold text-[var(--text-primary)]">
                <Library className="h-4.5 w-4.5 shrink-0 text-[var(--accent-amber)]" />
                {activeBook ? `《${activeBook.title}》选段细读工作台` : '道枢 · 本地电子书架与导入'}
              </h3>
              <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                {activeBook
                  ? `${activeBook.author} · ${FORMAT_LABELS[activeBook.format].label} · ${activeBook.chapters.length} 章 · ${formatCharCount(activeBook.totalChars)}`
                  : '纯本地零依赖解析 EPUB / TXT / MD / HTML（自动兼容 GBK/GB18030），藏书仅存浏览器 IndexedDB'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeBook && (
              <button
                type="button"
                disabled={generating || parsing}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)] disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" /> 导入新书
              </button>
            )}
            <button
              type="button"
              disabled={generating || parsing}
              onClick={onClose}
              aria-label="关闭电子书工作台"
              className="rounded-xl p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] disabled:opacity-50"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* 隐藏文件选择框（含 .pdf 以便触发友好引导提示） */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".epub,.txt,.md,.markdown,.html,.htm,.pdf"
          className="hidden"
          onChange={handleFileInputChange}
        />

        {/* 错误 / 状态横幅 */}
        {(errorMsg || parseStatus) && (
          <div className="border-b border-[var(--border-color)] px-5 py-2.5 sm:px-6">
            {errorMsg && (
              <div className="flex items-start justify-between gap-2 rounded-xl border border-[var(--accent-cinnabar)]/40 bg-[color-mix(in_srgb,var(--accent-cinnabar)_9%,var(--bg-surface))] px-3.5 py-2 text-xs leading-relaxed text-[var(--accent-cinnabar)]">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  className="shrink-0 rounded p-0.5 hover:bg-black/5"
                  aria-label="关闭提示"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {parseStatus && (
              <div className="mt-1 inline-flex items-center gap-2 text-xs text-[var(--accent-jade)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{parseStatus}</span>
              </div>
            )}
          </div>
        )}

        {/* 视图一：本地书架与上传区 */}
        {!activeBook ? (
          <div className="flex-1 space-y-6 overflow-y-auto bg-[var(--bg-page)]/55 p-5 sm:p-6">
            {/* 拖拽上传区 */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => {
                if (!parsing) fileInputRef.current?.click();
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !parsing) {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-9 text-center transition ${
                isDragging
                  ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_10%,var(--bg-surface))]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-amber)]'
              }`}
            >
              <div
                className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--accent-amber) 14%, var(--bg-page))',
                  color: 'var(--accent-amber)',
                }}
              >
                {parsing ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <Upload className="h-6 w-6" />
                )}
              </div>
              <p className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                {parsing ? '正在静心拆卷解析…' : '拖入或点击上传整本电子书'}
              </p>
              <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-[var(--text-muted)]">
                支持 <strong className="text-[var(--text-secondary)]">.epub</strong>、
                <strong className="text-[var(--text-secondary)]">.txt</strong>、
                <strong className="text-[var(--text-secondary)]">.md</strong>、
                <strong className="text-[var(--text-secondary)]">.html / .htm</strong>。
                中文 GBK 典籍自动识别转码；无目录长文自动按约 4,000 字切分选卷。
              </p>
            </div>

            {/* 本地 IndexedDB 书架列表 */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <BookMarked className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
                  本地 IndexedDB 藏书（{books.length}）
                </h4>
                <span className="text-[11px] text-[var(--text-muted)]">
                  不占用 localStorage 5MB 配额，不影响 E2EE 云同步速度
                </span>
              </div>

              {loadingShelf ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] py-10 text-xs text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin" /> 正在读取本地书架…
                </div>
              ) : books.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-6 py-10 text-center">
                  <BookOpen className="mx-auto mb-2 h-7 w-7 text-[var(--text-muted)] opacity-60" />
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    书架尚空，先导入一本典籍或修行著作吧
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    上传后可随时离线检索全书、自由勾选段落，并输出为道枢双栏对照细读。
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {books.map((book) => {
                    const fmt = FORMAT_LABELS[book.format];
                    return (
                      <div
                        key={book.id}
                        onClick={() => openBookInWorkbench(book)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            openBookInWorkbench(book);
                          }
                        }}
                        className="group flex cursor-pointer flex-col justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--accent-amber)] hover:shadow-xs"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide"
                              style={{
                                backgroundColor: `color-mix(in srgb, var(${fmt.colorVar}) 14%, transparent)`,
                                color: `var(${fmt.colorVar})`,
                              }}
                            >
                              {fmt.label}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteBook(e, book.id)}
                              title="从本地书架移除"
                              aria-label={`删除 ${book.title}`}
                              className="rounded-lg p-1 text-[var(--text-muted)] opacity-70 transition hover:bg-[color-mix(in_srgb,var(--accent-cinnabar)_12%,transparent)] hover:text-[var(--accent-cinnabar)] hover:opacity-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="font-serif-editorial line-clamp-2 text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-amber)]">
                            《{book.title}》
                          </div>
                          <div className="truncate text-xs text-[var(--text-secondary)]">
                            {book.author}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-[var(--border-color)] pt-2.5 text-[11px] text-[var(--text-muted)]">
                          <span>
                            {book.chapters.length} 章 · {formatCharCount(book.totalChars)}
                          </span>
                          <span>
                            {formatFileSize(book.fileSize)}
                            {book.uploadedAt ? ` · ${formatUploadDate(book.uploadedAt)}` : ''}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : (
          /* 视图二：整书目录 + 概念 X 光机 + 跨章选段篮工作台 */
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-subtle)] px-5 py-2 sm:px-6">
              <div className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setWorkbenchTab('toc')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-semibold transition ${
                    workbenchTab === 'toc'
                      ? 'bg-[var(--accent-jade)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" /> 目录选段
                </button>
                <button
                  type="button"
                  onClick={() => setWorkbenchTab('xray')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-semibold transition ${
                    workbenchTab === 'xray'
                      ? 'bg-[var(--accent-amber)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" /> 概念 X 光机
                </button>
              </div>
              <span className="text-[11px] text-[var(--text-muted)]">
                支持跨章拼篮（自动记忆上次选段），点击原文虚线术语可查看释义
              </span>
            </div>

            {workbenchTab === 'xray' ? (
              <EbookConceptXray book={activeBook} onAddParagraphs={handleAddFromXray} />
            ) : (
            <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[300px_1fr]">
              {/* 左侧：典籍元数据 + 全书搜索 + 章节目录 */}
              <aside className="flex min-h-0 flex-col border-b border-[var(--border-color)] bg-[var(--bg-surface)] lg:border-r lg:border-b-0">
                <div className="space-y-2.5 border-b border-[var(--border-color)] p-4 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                        典籍名
                      </span>
                      <input
                        value={workTitle}
                        onChange={(e) => setWorkTitle(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                        作者
                      </span>
                      <input
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-amber)] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div>
                    <span className="mb-1 block text-[11px] font-semibold text-[var(--text-muted)]">
                      归属脉络
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TRADITIONS.map((t) => {
                        const active = traditionId === t.id;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setTraditionId(t.id)}
                            className="rounded-lg border px-1 py-1 text-[11px] font-semibold transition"
                            style={{
                              borderColor: active ? `var(${t.accentVar})` : 'var(--border-color)',
                              backgroundColor: active
                                ? `var(${t.accentVar})`
                                : 'var(--bg-page)',
                              color: active ? '#FFFDF8' : 'var(--text-secondary)',
                            }}
                          >
                            {t.shortName}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 全书关键词实时检索 */}
                  <div className="space-y-1">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="全书检索关键词…"
                        aria-label="全书关键词检索"
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-page)] py-1.5 pr-7 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-amber)] focus:outline-none"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label="清除全书检索"
                          className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    {searchStats.active && (
                      <div className="text-[11px] text-[var(--accent-amber)]">
                        {searchStats.totalHits > 0
                          ? `命中 ${searchStats.matchedChapters} 章 · 共 ${searchStats.totalHits} 处`
                          : '全书未检索到该关键词'}
                      </div>
                    )}
                  </div>
                </div>

                {/* 章节目录列表 */}
                <div className="max-h-48 space-y-1 overflow-y-auto p-2.5 lg:max-h-none lg:flex-1">
                  {activeBook.chapters.map((ch) => {
                    const isSelected = ch.id === activeChapter?.id;
                    const hitCount = searchStats.hitsByChapter.get(ch.id) ?? 0;
                    const isDimmed = searchStats.active && hitCount === 0;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSelectChapter(ch)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                          isSelected
                            ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_11%,var(--bg-surface))]'
                            : 'border-transparent hover:bg-[var(--bg-subtle)]'
                        } ${isDimmed ? 'opacity-45' : ''}`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-[var(--text-primary)]">
                            {searchStats.active ? renderHighlightedText(ch.title, searchQuery) : ch.title}
                          </div>
                          <div className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                            第 {ch.index + 1} 章 · {formatCharCount(ch.charCount)}
                          </div>
                        </div>
                        {hitCount > 0 && (
                          <span
                            className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums"
                            style={{
                              backgroundColor: 'color-mix(in srgb, var(--accent-amber) 20%, transparent)',
                              color: 'var(--accent-amber)',
                            }}
                          >
                            {hitCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* 右侧：当前章节编号自然段卡片 */}
              <div className="flex min-h-0 flex-col bg-[var(--bg-page)]/55">
                {activeChapter && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-3 sm:px-5">
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        <FileText className="h-4 w-4 shrink-0 text-[var(--accent-jade)]" />
                        <input
                          value={chapterTitle}
                          onChange={(e) => setChapterTitle(e.target.value)}
                          aria-label="研习章节标题"
                          placeholder="章节标题…"
                          className="font-serif-editorial min-w-0 flex-1 truncate rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-bold text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] focus:outline-none"
                        />
                        <span className="hidden shrink-0 text-[11px] text-[var(--text-muted)] sm:inline">
                          {activeChapter.paragraphs.length} 段 · {formatCharCount(activeChapter.charCount)}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleSelectFirstThree}
                          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                        >
                          选前 3 段
                        </button>
                        <button
                          type="button"
                          disabled={selectedBasket.length === 0}
                          onClick={handleClearSelection}
                          className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-cinnabar)] hover:text-[var(--accent-cinnabar)] disabled:opacity-45"
                        >
                          清空选段篮
                        </button>
                      </div>
                    </div>

                    <div
                      ref={activeParaListRef}
                      className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-4 sm:p-5"
                    >
                      {activeChapter.paragraphs.map((para, idx) => {
                        const checked = selectedSet.has(`${activeChapterIdx}::${idx}`);
                        return (
                          <div
                            key={`${activeChapter.id}_p_${idx}`}
                            onClick={() => toggleParagraph(idx)}
                            role="checkbox"
                            aria-checked={checked}
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                toggleParagraph(idx);
                              }
                            }}
                            className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition ${
                              checked
                                ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))]'
                                : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="mt-0.5 flex shrink-0 flex-col items-center gap-1">
                              {checked ? (
                                <CheckSquare className="h-4 w-4 text-[var(--accent-jade)]" />
                              ) : (
                                <Square className="h-4 w-4 text-[var(--text-muted)]" />
                              )}
                              <span className="text-[10px] font-semibold tabular-nums text-[var(--text-muted)]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                            </div>
                            <p className="font-serif-editorial flex-1 text-sm leading-relaxed text-[var(--text-primary)]">
                              {renderParagraphWithTerms(para, searchQuery, setPopoverTerm)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            </div>
            )}

            {popoverTerm && (
              <div className="flex items-start justify-between gap-3 border-t border-[var(--accent-jade)]/35 bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] px-5 py-2.5 text-xs">
                <div className="space-y-0.5">
                  <div className="font-bold text-[var(--accent-jade)]">
                    {popoverTerm.term}
                    <span className="ml-1.5 font-normal text-[var(--text-muted)]">
                      {popoverTerm.original} · {popoverTerm.language}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {popoverTerm.definition}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    实修提示：{popoverTerm.practiceTip}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPopoverTerm(null)}
                  className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  aria-label="关闭术语释义"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* 底部操作栏 */}
            <div className="space-y-2.5 border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-5 py-3 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCleanMarkers((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-medium transition ${
                      cleanMarkers
                        ? 'border-[var(--accent-jade)]/50 bg-[color-mix(in_srgb,var(--accent-jade)_12%,transparent)] text-[var(--accent-jade)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-page)] text-[var(--text-muted)]'
                    }`}
                    title="自动去除脚注角标 [1]/①/[^1]、页码夹注、注音与 Markdown 残留符号（对已上传旧书实时生效）"
                  >
                    {cleanMarkers ? '✓ 净洗标记' : '保留原标记'}
                  </button>
                  <div
                    className="inline-flex items-center rounded-full border border-[var(--border-color)] bg-[var(--bg-page)] p-0.5"
                    title="超过目标段数时按顺序无损归并，一字不丢"
                  >
                    {([3, 4] as const).map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => setPassageCount(cnt)}
                        className={`rounded-full px-2.5 py-0.5 font-medium transition ${
                          passageCount === cnt
                            ? 'bg-[var(--text-primary)] text-[var(--bg-page)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        归并 {cnt} 段
                      </button>
                    ))}
                  </div>
                </div>
                {selectedParagraphs.length > 0 && (() => {
                  const st = detectExcerptStyle(
                    selectedParagraphs
                      .map((p) => (cleanMarkers ? sanitizeSourceExcerpt(p) : p))
                      .join('\n\n'),
                  );
                  return (
                    <span
                      className="rounded-full px-2.5 py-0.5 font-medium"
                      style={{
                        backgroundColor: st.needsReadableTranslation
                          ? 'color-mix(in srgb, var(--accent-indigo) 12%, transparent)'
                          : 'color-mix(in srgb, var(--accent-jade) 12%, transparent)',
                        color: st.needsReadableTranslation
                          ? 'var(--accent-indigo)'
                          : 'var(--accent-jade)',
                      }}
                    >
                      {st.badgeLabel}
                    </span>
                  );
                })()}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-semibold text-[var(--text-primary)]">
                    已选 <span className="tabular-nums text-[var(--accent-jade)]">{selectedParagraphs.length}</span> 段 · 共{' '}
                    <span className="tabular-nums" style={{ color: charHintColor }}>
                      {selectedCharCount}
                    </span>{' '}
                    字
                  </span>
                  <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">
                    （无损归并为 ≤{passageCount} 个精读段，保留净洗原文 + 白话精译）
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={generating || selectedParagraphs.length === 0}
                    onClick={handleGenerateOffline}
                    className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-page)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    离线即时生成细读
                  </button>
                  <button
                    type="button"
                    disabled={generating || selectedParagraphs.length === 0}
                    onClick={handleGenerateAi}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-amber)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> {genProgress ?? '正在生成深度细读…'}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        {isAiConfigured(aiConfig)
                          ? 'AI 生成深度细读（BYOK）'
                          : '配置 AI 后生成深度细读'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

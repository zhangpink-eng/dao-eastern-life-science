/**
 * shared-core/readingTextTools.ts
 * 电子书原文净洗、语种/文体识别与无损归段通用底座（零外部依赖）
 * 由 scripts/sync-shared.mjs 镜像至《爱智之径 · Sophia》与《道枢 · DaoShu》双站。
 */

export type ExcerptStyleKind = 'foreign' | 'classical-zh' | 'modern-zh';

export interface ExcerptStyleInfo {
  kind: ExcerptStyleKind;
  detectedLang: string;
  needsReadableTranslation: boolean;
  badgeLabel: string;
}

const SUP_NOISE_RE = /^[\s[\]()（）〔〕【】*†‡§#0-9a-zA-Z注译校①-⑳❶-❿.,-]+$/;
const CLASS_NOISE_RE = /\b(?:footnote-?ref|note-?ref|noteref|page-?break|page-?num|pagenum)\b/i;

/**
 * 在浏览器 DOMParser 产生的文档节点上安全剥离非正文噪声：
 * - script / style / svg / noscript / iframe / template / math / rt / rp
 * - 短脚注上标 <sup>
 * - epub:type="noteref|pagebreak"、role="doc-noteref|doc-pagebreak" 及典型脚注/页码 class
 */
export function stripDomNoiseNodes(root: Document | Element): void {
  root
    .querySelectorAll('script, style, svg, noscript, iframe, template, math, rt, rp')
    .forEach((el) => el.remove());

  root.querySelectorAll('sup').forEach((el) => {
    const txt = (el.textContent ?? '').trim();
    if (txt.length === 0 || (txt.length <= 10 && SUP_NOISE_RE.test(txt))) {
      el.remove();
    }
  });

  root.querySelectorAll('a, span, div').forEach((el) => {
    // 跳过已脱离文档树的节点或包裹了子段落的大容器，避免误删正文
    if (!el.parentNode) return;
    if (el.tagName.toLowerCase() !== 'a' && el.querySelector('p, li, blockquote, h1, h2, h3')) {
      return;
    }
    const epubType = (el.getAttribute('epub:type') ?? '').toLowerCase();
    const role = (el.getAttribute('role') ?? '').toLowerCase();
    const className =
      typeof el.className === 'string'
        ? el.className
        : (el.getAttribute('class') ?? '');
    const isNoteref =
      epubType.includes('noteref') ||
      epubType.includes('pagebreak') ||
      role.includes('doc-noteref') ||
      role.includes('doc-pagebreak') ||
      CLASS_NOISE_RE.test(className);
    if (isNoteref) {
      const txt = (el.textContent ?? '').trim();
      // 防误删：只移除空锚点或短标记（<= 16 字符）
      if (txt.length <= 16) {
        el.remove();
      }
    }
  });
}

/**
 * 非 DOMParser 环境的正则兜底 HTML 噪声剥离。
 */
export function stripHtmlNoiseRegex(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(
      /<(script|style|svg|noscript|head|iframe|template|math|rt|rp)\b[^>]*>[\s\S]*?<\/\1>/gi,
      '',
    )
    .replace(/<sup\b[^>]*>([\s\S]*?)<\/sup>/gi, (full, inner: string) => {
      const plain = inner.replace(/<[^>]+>/g, '').trim();
      if (plain.length === 0 || (plain.length <= 10 && SUP_NOISE_RE.test(plain))) {
        return '';
      }
      return full;
    })
    .replace(
      /<a\b[^>]*(?:noteref|footnote|page-?break|page-?num)[^>]*>([\s\S]*?)<\/a>/gi,
      (full, inner: string) => {
        const plain = inner.replace(/<[^>]+>/g, '').trim();
        return plain.length <= 16 ? '' : full;
      },
    );
}

function decodeResidualEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ensp;/gi, ' ')
    .replace(/&emsp;/gi, ' ')
    .replace(/&thinsp;/gi, ' ')
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rsquo;/gi, '’')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&hellip;/gi, '…')
    .replace(/&middot;/gi, '·')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    });
}

/**
 * 文本/Markdown 级原文净洗：清除脚注号、页码夹注、残留 HTML/Markdown 标记、断行连字符等。
 * 严格保留原文语义与正常标点，同时对已入库旧书实时可用。
 */
export function sanitizeSourceExcerpt(raw: string): string {
  if (!raw) return '';
  let text = raw
    // 1. 零宽字符、软连字符与替换符
    .replace(/[\u200B-\u200D\uFEFF\u2060\u00AD\uFFFD]/g, '')
    .replace(/\u00a0/g, ' ')
    // 2. 残留 HTML 实体与标签
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[a-zA-Z][a-zA-Z0-9:-]*(?:\s+[^<>]*)?\/?>/g, '');
  text = decodeResidualEntities(text);

  text = text
    // 3. Markdown 语法噪点（保留可读文字）
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')
    .replace(/\{#[^}]+\}/g, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*>\s?/gm, '')
    // 4. 书籍脚注、校注与页码夹注
    .replace(/\[(?:注|译注|校注|原注|按|p\.?|pp\.?)?\s*\d{1,4}\]/gi, '')
    .replace(/〔(?:注|译注|校注|页)?\s*\d{1,4}〕/g, '')
    .replace(/【(?:注|译注|校注|原注|页)\s*\d{1,4}】/g, '')
    .replace(/[（(](?:注|译注|校注|p\.?)\s*\d{1,4}[)）]/gi, '')
    .replace(/[\u2460-\u2473\u2776-\u277F]/g, '')
    .replace(/[†‡]/g, '')
    .replace(/([。！？，、；：”’》）,.!?;:])\s*\*(?!\*)/g, '$1')
    // 5. 修复英文跨行断词连字符
    .replace(/([a-zA-Z]{2,})-\s+([a-z]{2,})/g, '$1$2')
    // 6. 规范空白
    .replace(/\u3000+/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return text;
}

const MODERN_ZH_MARKERS = [
  '我们', '他们', '她们', '它们', '一个', '不是', '可以', '因为', '所以', '但是',
  '如果', '这个', '那个', '没有', '已经', '认为', '通过', '虽然', '因此', '然而',
  '时候', '问题', '世界', '存在', '自己', '应该', '或者', '并且', '为了', '由于',
];

const CLASSICAL_ZH_SINGLE_RE = /[之乎者也矣焉哉曰谓夫盖乃遂莫弗毋岂]/g;
const CLASSICAL_ZH_PHRASE_RE = /何以|是以|所谓|然则|不可|未尝|吾尝|君子|无为|故曰|夫子/g;

function detectForeignLanguage(text: string): string {
  if (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(text)) return '古希腊语';
  if (/[äöüßÄÖÜ]/.test(text) && /\b(?:der|die|das|und|ist|nicht|von|ein|eine|sich)\b/i.test(text)) {
    return '德语';
  }
  if (/[éèêëàâùûôîçœæÉÈÊËÀÂ]/.test(text) && /\b(?:le|la|les|des|est|que|qui|dans|pour|pas|une)\b/i.test(text)) {
    return '法语';
  }
  if (/\b(?:est|non|et|sed|quod|cum|esse|ergo|atque|enim|autem|vel|nihil|rerum)\b/i.test(text)) {
    const latinHits = (
      text.match(/\b(?:est|non|et|sed|quod|cum|esse|ergo|atque|enim|autem|vel|nihil|rerum|animus|natura|ratio)\b/gi) ?? []
    ).length;
    const engHits = (
      text.match(/\b(?:the|and|that|with|from|this|have|which|their|would|about|being)\b/gi) ?? []
    ).length;
    if (latinHits >= 3 && latinHits > engHits) return '拉丁语';
  }
  if (/[\u3040-\u30FF]/.test(text)) return '日语';
  if (/[a-zA-Z]/.test(text)) return '英语';
  return '外文';
}

/**
 * 识别选段文本属于外文、古文（文言）还是现代中文。
 */
export function detectExcerptStyle(text: string): ExcerptStyleInfo {
  const sample = text.trim().slice(0, 3000);
  if (!sample) {
    return {
      kind: 'modern-zh',
      detectedLang: '中文',
      needsReadableTranslation: false,
      badgeLabel: '现代中文 · 净洗保留原书正文',
    };
  }

  const cjkCount = (sample.match(/[\u4E00-\u9FFF]/g) ?? []).length;
  const nonCjkAlphaCount = (
    sample.match(/[A-Za-z\u00C0-\u024F\u0370-\u03FF\u1F00-\u1FFF\u3040-\u30FF]/g) ?? []
  ).length;

  const totalLetters = cjkCount + nonCjkAlphaCount;
  if (totalLetters > 0 && nonCjkAlphaCount / totalLetters >= 0.45 && cjkCount < 40) {
    const lang = detectForeignLanguage(sample);
    return {
      kind: 'foreign',
      detectedLang: lang,
      needsReadableTranslation: true,
      badgeLabel: `检测到外文（${lang}）· 自动现代中文精译 + 保留净洗原文`,
    };
  }

  // 中文语境：区分文言文与现代白话
  let modernHits = 0;
  for (const w of MODERN_ZH_MARKERS) {
    if (sample.includes(w)) modernHits += 1;
  }
  const deCount = (sample.match(/的|了|吗|呢|啊|吧/g) ?? []).length;
  const classicalSingle = (sample.match(CLASSICAL_ZH_SINGLE_RE) ?? []).length;
  const classicalPhrase = (sample.match(CLASSICAL_ZH_PHRASE_RE) ?? []).length;
  const cjkLen = Math.max(1, cjkCount);
  const classicalDensity = (classicalSingle + classicalPhrase * 2) / cjkLen;
  const modernSignal = modernHits + deCount * 0.45;

  if (
    cjkCount >= 12 &&
    ((classicalDensity >= 0.055 && modernSignal < cjkLen * 0.025) ||
      (classicalSingle >= 4 && deCount === 0 && modernHits <= 1))
  ) {
    return {
      kind: 'classical-zh',
      detectedLang: '古汉语',
      needsReadableTranslation: true,
      badgeLabel: '检测到古文（文言）· 自动白话精译 + 保留净洗原文',
    };
  }

  return {
    kind: 'modern-zh',
    detectedLang: '中文',
    needsReadableTranslation: false,
    badgeLabel: '现代中文 · 净洗保留原书正文（可切易读精译）',
  };
}

/**
 * 无损归段（一字不丢）：
 * - 1 段且长度 > 380 字时按句子边界均衡切分；
 * - 1 <= paragraphs.length <= targetCount 时保持原段数；
 * - paragraphs.length > targetCount 时按字符目标顺序均衡合并为 targetCount 组。
 */
export function groupPassagesToTarget(paragraphs: string[], targetCount: 3 | 4): string[] {
  const clean = paragraphs.map((p) => p.trim()).filter(Boolean);
  if (clean.length === 0) return [];

  if (clean.length === 1) {
    const single = clean[0];
    if (single.length <= 380) return [single];
    const desired = Math.min(targetCount, Math.max(2, Math.round(single.length / 280)));
    const sentences = single.match(/[^。！？.!?\n]+[。！？.!?\n]?/g) ?? [single];
    if (sentences.length <= 1) return [single];

    const totalLen = single.length;
    const chunks: string[] = [];
    let buf = '';
    for (let i = 0; i < sentences.length; i += 1) {
      const s = sentences[i];
      const remainingSentences = sentences.length - i;
      const remainingGroups = desired - chunks.length;
      const targetPerGroup = totalLen / desired;
      if (
        buf &&
        remainingGroups > 1 &&
        (buf.length + s.length > targetPerGroup * 1.18 || remainingSentences < remainingGroups)
      ) {
        chunks.push(buf.trim());
        buf = s;
      } else {
        buf += s;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
    return chunks.length > 0 ? chunks : [single];
  }

  if (clean.length <= targetCount) {
    return clean;
  }

  // 有序无损合并为 targetCount 组
  const totalChars = clean.reduce((sum, p) => sum + p.length, 0);
  const groups: string[] = [];
  let current: string[] = [];
  let currentChars = 0;
  let consumedChars = 0;

  for (let i = 0; i < clean.length; i += 1) {
    const para = clean[i];
    const remainingParas = clean.length - i;
    const remainingGroups = targetCount - groups.length;

    if (current.length > 0 && remainingGroups > 1) {
      const remainingTotal = totalChars - consumedChars;
      const idealGroupSize = remainingTotal / remainingGroups;
      const shouldFlushByCount = remainingParas <= remainingGroups - 1;
      const shouldFlushBySize =
        currentChars >= idealGroupSize * 0.82 &&
        Math.abs(currentChars - idealGroupSize) <=
          Math.abs(currentChars + para.length - idealGroupSize);
      if (shouldFlushByCount || shouldFlushBySize) {
        groups.push(current.join('\n'));
        current = [];
        currentChars = 0;
      }
    }

    current.push(para);
    currentChars += para.length;
    consumedChars += para.length;
  }
  if (current.length > 0) {
    groups.push(current.join('\n'));
  }

  return groups;
}

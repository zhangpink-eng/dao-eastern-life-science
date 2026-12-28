export type EbookFormat = 'epub' | 'txt' | 'md' | 'html';

export interface EbookChapter {
  id: string;
  index: number;
  title: string;
  paragraphs: string[];
  charCount: number;
}

export interface ParsedEbook {
  id: string;
  title: string;
  author: string;
  format: EbookFormat;
  fileName: string;
  fileSize: number;
  totalChars: number;
  chapters: EbookChapter[];
  uploadedAt: number;
}

export interface ZipEntry {
  name: string;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
}

const EBOOK_DB_NAME = 'daoshu_ebooks_idb_v1';
const EBOOK_DB_VERSION = 1;
const EBOOK_STORE_NAME = 'books';

const AUTO_SPLIT_TARGET = 4000;
const AUTO_SPLIT_MIN = 3500;
const AUTO_SPLIT_MAX = 4500;
const GIANT_CHAPTER_THRESHOLD = 8000;

function generateEbookId(prefix = 'ebook'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function stripFileExtension(fileName: string): string {
  const base = fileName.replace(/^.*[\\/]/, '');
  const idx = base.lastIndexOf('.');
  return idx > 0 ? base.slice(0, idx) : base;
}

function getFileExtension(fileName: string): string {
  const base = fileName.replace(/^.*[\\/]/, '');
  const idx = base.lastIndexOf('.');
  return idx >= 0 ? base.slice(idx + 1).toLowerCase() : '';
}

function detectFormat(fileName: string): EbookFormat {
  const ext = getFileExtension(fileName);
  if (ext === 'pdf') {
    throw new Error(
      '暂不支持直接解析 PDF 文件。目前支持 EPUB、TXT、MD 与 HTML/HTM 格式；建议先将 PDF 转为 EPUB/TXT，或复制所需段落到「扩展经典片段」中粘贴。',
    );
  }
  if (ext === 'epub') return 'epub';
  if (ext === 'txt' || ext === 'text') return 'txt';
  if (ext === 'md' || ext === 'markdown') return 'md';
  if (ext === 'html' || ext === 'htm' || ext === 'xhtml') return 'html';
  throw new Error(
    `暂不支持「.${ext || '未知'}」格式。请上传 .epub、.txt、.md、.html 或 .htm 电子书文件。`,
  );
}

/**
 * 智能文本解码：优先 UTF-8 (fatal)，支持 UTF-16 BOM，失败自动回退 GB18030（兼容 GBK/GB2312 中文典籍）
 */
export function decodeTextBytes(bytes: Uint8Array): string {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder('utf-8').decode(bytes.subarray(3));
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  }

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    try {
      return new TextDecoder('gb18030').decode(bytes);
    } catch {
      try {
        return new TextDecoder('gbk').decode(bytes);
      } catch {
        return new TextDecoder('utf-8').decode(bytes);
      }
    }
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ensp;/gi, ' ')
    .replace(/&emsp;/gi, '　')
    .replace(/&thinsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&ldquo;/gi, '“')
    .replace(/&rdquo;/gi, '”')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rsquo;/gi, '’')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&hellip;/gi, '…')
    .replace(/&middot;/gi, '·')
    .replace(/&copy;/gi, '©')
    .replace(/&amp;/gi, '&');
}

function normalizeInlineText(input: string): string {
  return input
    .replace(/\u00a0/g, ' ')
    .replace(/[\t\f\v]+/g, ' ')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/ {2,}/g, ' ')
    .replace(/^[\u3000 ]+|[\u3000 ]+$/g, '')
    .trim();
}

function stripTagsToText(html: string): string {
  return normalizeInlineText(
    decodeHtmlEntities(
      html
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<(?:script|style|noscript|svg|math|head)[^>]*>[\s\S]*?<\/(?:script|style|noscript|svg|math|head)>/gi, ' ')
        .replace(/<[^>]+>/g, ' '),
    ),
  );
}

function getAttr(tag: string, name: string): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:^|\\s)${escaped}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`, 'i');
  const m = tag.match(re);
  if (!m) return null;
  return decodeHtmlEntities(m[1] ?? m[2] ?? m[3] ?? '').trim();
}

function sumChars(paragraphs: string[]): number {
  let total = 0;
  for (const p of paragraphs) total += p.length;
  return total;
}

function buildChapter(bookId: string, index: number, title: string, paragraphs: string[]): EbookChapter {
  return {
    id: `${bookId}_ch_${index + 1}`,
    index,
    title: title.trim() || `选卷 ${index + 1}`,
    paragraphs,
    charCount: sumChars(paragraphs),
  };
}

/**
 * 将过长段落列表按 3,500–4,500 字智能拆分为多个「选卷」
 */
function splitParagraphsIntoVolumes(
  paragraphs: string[],
  baseTitle?: string,
): Array<{ title: string; paragraphs: string[] }> {
  const clean = paragraphs.map((p) => p.trim()).filter(Boolean);
  if (clean.length === 0) return [];

  const total = sumChars(clean);
  if (total <= GIANT_CHAPTER_THRESHOLD && baseTitle) {
    return [{ title: baseTitle, paragraphs: clean }];
  }

  const volumes: Array<{ title: string; paragraphs: string[] }> = [];
  let bucket: string[] = [];
  let bucketChars = 0;

  const flush = () => {
    if (bucket.length === 0) return;
    const partNum = volumes.length + 1;
    volumes.push({
      title: baseTitle ? `${baseTitle}（${partNum}）` : `选卷 ${partNum}`,
      paragraphs: bucket,
    });
    bucket = [];
    bucketChars = 0;
  };

  for (let i = 0; i < clean.length; i += 1) {
    const para = clean[i];
    if (bucketChars >= AUTO_SPLIT_MIN && bucketChars + para.length > AUTO_SPLIT_MAX) {
      flush();
    }
    bucket.push(para);
    bucketChars += para.length;
    if (bucketChars >= AUTO_SPLIT_TARGET && i < clean.length - 1) {
      // 检查剩余字符是否太少，避免留下零碎尾巴
      let remain = 0;
      for (let j = i + 1; j < clean.length && remain < 800; j += 1) {
        remain += clean[j].length;
      }
      if (remain >= 800) {
        flush();
      }
    }
  }
  flush();
  return volumes;
}

function finalizeChapters(
  bookId: string,
  rawChapters: Array<{ title: string; paragraphs: string[] }>,
): EbookChapter[] {
  const nonEmpty = rawChapters
    .map((ch) => ({
      title: ch.title.trim(),
      paragraphs: ch.paragraphs.map((p) => p.trim()).filter(Boolean),
    }))
    .filter((ch) => ch.paragraphs.length > 0 && sumChars(ch.paragraphs) > 0);

  if (nonEmpty.length === 0) return [];

  // 若整本书只有 1 个超大章节，自动切分为「选卷 1 / 选卷 2 …」
  const expanded: Array<{ title: string; paragraphs: string[] }> = [];
  if (nonEmpty.length === 1 && sumChars(nonEmpty[0].paragraphs) > GIANT_CHAPTER_THRESHOLD) {
    const singleTitle = nonEmpty[0].title;
    const useBase = singleTitle && singleTitle !== '正文' && singleTitle !== '全文' ? singleTitle : undefined;
    expanded.push(...splitParagraphsIntoVolumes(nonEmpty[0].paragraphs, useBase));
  } else {
    for (const ch of nonEmpty) {
      expanded.push(ch);
    }
  }

  return expanded.map((ch, idx) => buildChapter(bookId, idx, ch.title || `第 ${idx + 1} 节`, ch.paragraphs));
}

/* ============================================================================
 * 1. 纯 TypeScript ZIP Central Directory 读取器 + DecompressionStream 解压
 * ============================================================================ */

function findEocdOffset(bytes: Uint8Array): number {
  const minOffset = Math.max(0, bytes.length - 22 - 65535);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      return i;
    }
  }
  return -1;
}

function decodeZipFileName(raw: Uint8Array, utf8Flag: boolean): string {
  if (utf8Flag) {
    return new TextDecoder('utf-8').decode(raw);
  }
  return decodeTextBytes(raw);
}

export function readZipEntries(bytes: Uint8Array): Map<string, ZipEntry> {
  if (bytes.length < 22) {
    throw new Error('EPUB 文件损坏或为空（无效的 ZIP 结构）。');
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocdOffset = findEocdOffset(bytes);
  if (eocdOffset === -1) {
    throw new Error('无法识别 EPUB 压缩包目录（未找到 EOCD 标记），请确认文件未损坏且非加密文件。');
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  if (cdOffset === 0xffffffff || totalEntries === 0xffff) {
    throw new Error('暂不支持 ZIP64 超大 EPUB 文件，请改用 TXT/MD 或精简版本。');
  }

  const entries = new Map<string, ZipEntry>();
  let pos = cdOffset;

  for (let i = 0; i < totalEntries && pos + 46 <= bytes.length; i += 1) {
    const sig = view.getUint32(pos, true);
    if (sig !== 0x02014b50) break;

    const flags = view.getUint16(pos + 8, true);
    const compressionMethod = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const uncompressedSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localHeaderOffset = view.getUint32(pos + 42, true);

    const nameStart = pos + 46;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > bytes.length) break;

    const nameBytes = bytes.subarray(nameStart, nameEnd);
    const rawName = decodeZipFileName(nameBytes, Boolean(flags & 0x0800));
    const normalizedName = rawName.replace(/\\/g, '/').replace(/^\/+/, '');

    if (!normalizedName.endsWith('/')) {
      entries.set(normalizedName, {
        name: normalizedName,
        compressionMethod,
        compressedSize,
        uncompressedSize,
        localHeaderOffset,
      });
    }

    pos = nameEnd + extraLen + commentLen;
  }

  return entries;
}

async function inflateRawBytes(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('当前运行环境不支持原生 DecompressionStream，请使用新版浏览器打开。');
  }

  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const reader = ds.readable.getReader();

  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);

  const writePromise = writer.write(copy).then(() => writer.close());

  const chunks: Uint8Array[] = [];
  let totalLen = 0;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      totalLen += value.byteLength;
    }
  }

  await writePromise;

  const out = new Uint8Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

async function extractZipEntryBytes(bytes: Uint8Array, entry: ZipEntry): Promise<Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const local = entry.localHeaderOffset;
  if (local + 30 > bytes.length || view.getUint32(local, true) !== 0x04034b50) {
    throw new Error(`EPUB 条目读取失败：${entry.name}`);
  }
  const nameLen = view.getUint16(local + 26, true);
  const extraLen = view.getUint16(local + 28, true);
  const dataStart = local + 30 + nameLen + extraLen;
  const dataEnd = dataStart + entry.compressedSize;
  if (dataEnd > bytes.length) {
    throw new Error(`EPUB 条目数据越界：${entry.name}`);
  }

  const compressed = bytes.subarray(dataStart, dataEnd);
  if (entry.compressionMethod === 0) {
    return compressed.slice();
  }
  if (entry.compressionMethod === 8) {
    return inflateRawBytes(compressed);
  }
  throw new Error(`暂不支持该 EPUB 压缩方式（method ${entry.compressionMethod}）。`);
}

function findZipEntryCaseInsensitive(entries: Map<string, ZipEntry>, targetPath: string): ZipEntry | undefined {
  const direct = entries.get(targetPath);
  if (direct) return direct;

  let decoded = targetPath;
  try {
    decoded = decodeURIComponent(targetPath);
  } catch {
    // ignore malformed URI sequence
  }
  const decodedDirect = entries.get(decoded);
  if (decodedDirect) return decodedDirect;

  const lower = decoded.toLowerCase();
  for (const [k, v] of entries.entries()) {
    if (k.toLowerCase() === lower) return v;
  }
  return undefined;
}

function resolveEpubPath(baseFilePath: string, relativeHref: string): string {
  const withoutHash = relativeHref.split('#')[0].split('?')[0].trim();
  let decoded = withoutHash;
  try {
    decoded = decodeURIComponent(withoutHash);
  } catch {
    // keep raw href if percent-encoding is malformed
  }
  const cleaned = decoded.replace(/\\/g, '/');
  if (cleaned.startsWith('/')) {
    return cleaned.replace(/^\/+/, '');
  }

  const baseDir = baseFilePath.includes('/')
    ? baseFilePath.slice(0, baseFilePath.lastIndexOf('/'))
    : '';
  const combined = baseDir ? `${baseDir}/${cleaned}` : cleaned;
  const parts = combined.split('/');
  const resolved: string[] = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      resolved.pop();
    } else {
      resolved.push(part);
    }
  }
  return resolved.join('/');
}

/* ============================================================================
 * 2. HTML / XHTML 清洁段落提取（兼容浏览器与 Node 环境）
 * ============================================================================ */

function extractHtmlDocumentTitle(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch) {
    const t = stripTagsToText(titleMatch[1]);
    if (t) return t;
  }
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match) {
    const t = stripTagsToText(h1Match[1]);
    if (t) return t;
  }
  return '';
}

function extractHtmlAuthor(html: string): string {
  const metaMatches = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of metaMatches) {
    const name = (getAttr(tag, 'name') ?? '').toLowerCase();
    if (name === 'author' || name === 'dc.creator') {
      const content = getAttr(tag, 'content');
      if (content) return content;
    }
  }
  return '';
}

function extractBodyHtml(html: string): string {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1] : html;
}

function cleanHtmlForExtraction(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|svg|math|head|template|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n');
}

function extractCleanParagraphsFromHtml(rawHtml: string): {
  heading: string;
  paragraphs: string[];
} {
  const body = cleanHtmlForExtraction(extractBodyHtml(rawHtml));
  let heading = '';

  const headingMatch = body.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
  if (headingMatch) {
    const h = stripTagsToText(headingMatch[1]);
    if (h && h.length <= 80) heading = h;
  }

  // 把常见块级标签统一转换为换行分隔符
  const blockNormalized = body
    .replace(/<\/?(?:p|div|h[1-6]|li|blockquote|pre|tr|section|article|header|footer|aside|dd|dt|figcaption|hr)\b[^>]*>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');

  const decoded = decodeHtmlEntities(blockNormalized).replace(/\r\n?/g, '\n');
  const rawLines = decoded.split(/\n+/);
  const paragraphs: string[] = [];

  for (const line of rawLines) {
    const clean = normalizeInlineText(line);
    if (!clean) continue;
    // 跳过极短纯页码或纯符号噪点
    if (/^[—\-–=_*·•\s\d]{1,4}$/.test(clean) && !/[\u4e00-\u9fa5a-zA-Z]/.test(clean)) {
      continue;
    }
    paragraphs.push(clean);
  }

  return { heading, paragraphs };
}

/* ============================================================================
 * 3. EPUB 解析（container.xml -> OPF -> NCX/NAV -> spine）
 * ============================================================================ */

function parseOpfPathFromContainer(xml: string): string {
  const rootfiles = xml.match(/<rootfile\b[^>]*>/gi) ?? [];
  for (const tag of rootfiles) {
    const fullPath = getAttr(tag, 'full-path');
    if (fullPath) return fullPath.replace(/^\/+/, '');
  }
  throw new Error('EPUB 缺少有效的 META-INF/container.xml 索引信息。');
}

function parseOpfMetadata(opfXml: string): { title: string; author: string } {
  const titleMatch = opfXml.match(/<(?:[\w-]+:)?title\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?title>/i);
  const title = titleMatch ? stripTagsToText(titleMatch[1]) : '';

  const creators: string[] = [];
  const creatorRe = /<(?:[\w-]+:)?creator\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?creator>/gi;
  let m: RegExpExecArray | null;
  while ((m = creatorRe.exec(opfXml)) !== null) {
    const name = stripTagsToText(m[1]);
    if (name && !creators.includes(name)) creators.push(name);
  }
  return {
    title,
    author: creators.join('、'),
  };
}

interface ManifestItem {
  id: string;
  href: string;
  mediaType: string;
  properties: string;
}

function parseOpfManifest(opfXml: string): Map<string, ManifestItem> {
  const manifest = new Map<string, ManifestItem>();
  const itemTags = opfXml.match(/<item\b[^>]*>/gi) ?? [];
  for (const tag of itemTags) {
    const id = getAttr(tag, 'id');
    const href = getAttr(tag, 'href');
    if (!id || !href) continue;
    manifest.set(id, {
      id,
      href,
      mediaType: (getAttr(tag, 'media-type') ?? '').toLowerCase(),
      properties: (getAttr(tag, 'properties') ?? '').toLowerCase(),
    });
  }
  return manifest;
}

function parseOpfSpine(opfXml: string): {
  tocId: string | null;
  items: Array<{ idref: string; linear: boolean }>;
} {
  const spineTagMatch = opfXml.match(/<spine\b[^>]*>/i);
  const tocId = spineTagMatch ? getAttr(spineTagMatch[0], 'toc') : null;

  const items: Array<{ idref: string; linear: boolean }> = [];
  const spineSectionMatch = opfXml.match(/<spine\b[^>]*>([\s\S]*?)<\/spine>/i);
  if (!spineSectionMatch) return { tocId, items };

  const itemRefs = spineSectionMatch[1].match(/<itemref\b[^>]*>/gi) ?? [];
  for (const tag of itemRefs) {
    const idref = getAttr(tag, 'idref');
    if (!idref) continue;
    const linearAttr = (getAttr(tag, 'linear') ?? 'yes').toLowerCase();
    items.push({ idref, linear: linearAttr !== 'no' });
  }
  return { tocId, items };
}

function parseNcxTocTitles(ncxXml: string, ncxPath: string): Map<string, string> {
  const titles = new Map<string, string>();
  const navPointRe = /<navPoint\b[^>]*>([\s\S]*?)(?=<navPoint\b|<\/navMap>)/gi;
  let m: RegExpExecArray | null;
  while ((m = navPointRe.exec(ncxXml)) !== null) {
    const chunk = m[1];
    const textMatch = chunk.match(/<text[^>]*>([\s\S]*?)<\/text>/i);
    const contentTagMatch = chunk.match(/<content\b[^>]*>/i);
    if (!textMatch || !contentTagMatch) continue;
    const label = stripTagsToText(textMatch[1]);
    const src = getAttr(contentTagMatch[0], 'src');
    if (!label || !src) continue;
    const resolved = resolveEpubPath(ncxPath, src);
    if (!titles.has(resolved)) {
      titles.set(resolved, label);
    }
  }
  return titles;
}

function parseNavXhtmlTocTitles(navHtml: string, navPath: string): Map<string, string> {
  const titles = new Map<string, string>();
  const tocNavMatch = navHtml.match(/<nav\b[^>]*(?:type\s*=\s*["']toc["']|role\s*=\s*["']doc-toc["'])[^>]*>([\s\S]*?)<\/nav>/i);
  const scope = tocNavMatch ? tocNavMatch[1] : navHtml;

  const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = anchorRe.exec(scope)) !== null) {
    const href = getAttr(`<a ${m[1]}>`, 'href');
    const label = stripTagsToText(m[2]);
    if (!href || !label) continue;
    const resolved = resolveEpubPath(navPath, href);
    if (!titles.has(resolved)) {
      titles.set(resolved, label);
    }
  }
  return titles;
}

async function parseEpubBytes(
  bytes: Uint8Array,
  fileName: string,
  fileSize: number,
  bookId: string,
): Promise<ParsedEbook> {
  const entries = readZipEntries(bytes);
  const containerEntry = findZipEntryCaseInsensitive(entries, 'META-INF/container.xml');
  if (!containerEntry) {
    throw new Error('EPUB 缺少 META-INF/container.xml，请确认是标准未加密的 EPUB 电子书。');
  }

  const containerXml = decodeTextBytes(await extractZipEntryBytes(bytes, containerEntry));
  const opfPath = parseOpfPathFromContainer(containerXml);
  const opfEntry = findZipEntryCaseInsensitive(entries, opfPath);
  if (!opfEntry) {
    throw new Error(`EPUB 索引指向的文件不存在：${opfPath}`);
  }

  const opfXml = decodeTextBytes(await extractZipEntryBytes(bytes, opfEntry));
  const meta = parseOpfMetadata(opfXml);
  const manifest = parseOpfManifest(opfXml);
  const spine = parseOpfSpine(opfXml);

  if (spine.items.length === 0) {
    throw new Error('EPUB 目录为空，未找到可读的正文章节。');
  }

  // 解析章节标题映射：优先 EPUB3 nav.xhtml，再用 toc.ncx 补全
  const tocTitles = new Map<string, string>();
  const navItem = Array.from(manifest.values()).find((item) =>
    item.properties.split(/\s+/).includes('nav'),
  );
  if (navItem) {
    const navPath = resolveEpubPath(opfPath, navItem.href);
    const navEntry = findZipEntryCaseInsensitive(entries, navPath);
    if (navEntry) {
      const navHtml = decodeTextBytes(await extractZipEntryBytes(bytes, navEntry));
      for (const [k, v] of parseNavXhtmlTocTitles(navHtml, navPath)) {
        tocTitles.set(k, v);
      }
    }
  }

  const ncxItem =
    (spine.tocId ? manifest.get(spine.tocId) : undefined) ??
    Array.from(manifest.values()).find((item) => item.mediaType.includes('dtbncx'));
  if (ncxItem) {
    const ncxPath = resolveEpubPath(opfPath, ncxItem.href);
    const ncxEntry = findZipEntryCaseInsensitive(entries, ncxPath);
    if (ncxEntry) {
      const ncxXml = decodeTextBytes(await extractZipEntryBytes(bytes, ncxEntry));
      for (const [k, v] of parseNcxTocTitles(ncxXml, ncxPath)) {
        if (!tocTitles.has(k)) tocTitles.set(k, v);
      }
    }
  }

  const linearItems = spine.items.filter((i) => i.linear);
  const spineOrder = linearItems.length > 0 ? linearItems : spine.items;
  const rawChapters: Array<{ title: string; paragraphs: string[] }> = [];

  for (const ref of spineOrder) {
    const item = manifest.get(ref.idref);
    if (!item) continue;
    // 跳过显式标记为 nav 的目录文件（除非没有其他内容）
    if (item.properties.split(/\s+/).includes('nav') && spineOrder.length > 1) continue;
    if (
      item.mediaType &&
      !item.mediaType.includes('html') &&
      !item.mediaType.includes('xml')
    ) {
      continue;
    }

    const docPath = resolveEpubPath(opfPath, item.href);
    const docEntry = findZipEntryCaseInsensitive(entries, docPath);
    if (!docEntry) continue;

    const docHtml = decodeTextBytes(await extractZipEntryBytes(bytes, docEntry));
    const { heading, paragraphs } = extractCleanParagraphsFromHtml(docHtml);
    if (paragraphs.length === 0) continue;

    const titleFromToc = tocTitles.get(docPath);
    const titleFromDoc = heading || extractHtmlDocumentTitle(docHtml);
    const chapterTitle = titleFromToc || titleFromDoc || `第 ${rawChapters.length + 1} 章`;

    rawChapters.push({ title: chapterTitle, paragraphs });
  }

  const chapters = finalizeChapters(bookId, rawChapters);
  if (chapters.length === 0) {
    throw new Error('未能从该 EPUB 中提取到有效正文内容（可能是纯扫描图片版或加密书）。');
  }

  const totalChars = chapters.reduce((acc, ch) => acc + ch.charCount, 0);
  return {
    id: bookId,
    title: meta.title || stripFileExtension(fileName) || '未命名典籍',
    author: meta.author || '佚名',
    format: 'epub',
    fileName,
    fileSize,
    totalChars,
    chapters,
    uploadedAt: Date.now(),
  };
}

/* ============================================================================
 * 4. TXT / MD 智能分章解析
 * ============================================================================ */

const CHINESE_CHAPTER_RE =
  /^(?:第\s*[一二三四五六七八九十百千万零〇兩两0-9]+\s*[章回卷节篇品部集讲课](?:[\s:：·、\-—–].*)?|卷[一二三四五六七八九十百千零〇0-9]+(?:[\s:：·、\-—–].*|$))$/;

const SPECIAL_SECTION_RE =
  /^(?:序言|自序|总序|序论|前言|导言|引子|绪论|楔子|后记|跋|附录|结语|尾声)(?:[\s:：·\-—–].*)?$/;

const ENGLISH_CHAPTER_RE =
  /^(?:Chapter|Part|Book|Section)\s+(?:[IVXLCDM]+|\d+|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve)(?:[\s:.\-—–].*)?$/i;

function cleanMarkdownInline(line: string): string {
  return line
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(^|\s)(\*|_)(.*?)\2(?=\s|$)/g, '$1$3')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s?/, '')
    .trim();
}

function detectChapterHeading(line: string, isMarkdown: boolean): string | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  if (isMarkdown) {
    const mdMatch = trimmed.match(/^#{1,3}\s+(.+?)\s*#*$/);
    if (mdMatch) {
      const cleaned = cleanMarkdownInline(mdMatch[1]);
      if (cleaned && cleaned.length <= 80) return cleaned;
    }
  }

  // 避免将普通叙述长句误判为章节标题
  if (trimmed.length > 60) return null;

  if (trimmed.length <= 42 && CHINESE_CHAPTER_RE.test(trimmed)) {
    // 若以句号/问号/感叹号结尾且偏长，多为正文句子
    if (/[。！？]$/.test(trimmed) && trimmed.length > 16) return null;
    return trimmed;
  }

  if (trimmed.length <= 24 && SPECIAL_SECTION_RE.test(trimmed) && !/[。！？，；]/.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.length <= 60 && ENGLISH_CHAPTER_RE.test(trimmed) && !/\.$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function parsePlainTextOrMarkdown(
  text: string,
  format: 'txt' | 'md',
  fileName: string,
  fileSize: number,
  bookId: string,
): ParsedEbook {
  const isMd = format === 'md';
  const normalized = text.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');

  let bookTitle = stripFileExtension(fileName) || '未命名典籍';
  let author = '佚名';
  let inCodeFence = false;
  let hasExplicitTitle = false;

  const sections: Array<{ title: string; paragraphs: string[] }> = [];
  let currentTitle = '';
  let currentParagraphs: string[] = [];
  let pendingParaLines: string[] = [];

  const flushParagraph = () => {
    if (pendingParaLines.length === 0) return;
    const joined = pendingParaLines.map((l) => (isMd ? cleanMarkdownInline(l) : l.trim())).join(' ');
    const clean = normalizeInlineText(joined);
    if (clean) currentParagraphs.push(clean);
    pendingParaLines = [];
  };

  const flushSection = () => {
    flushParagraph();
    if (currentParagraphs.length > 0) {
      sections.push({
        title: currentTitle || (sections.length === 0 ? '开篇' : `第 ${sections.length + 1} 节`),
        paragraphs: currentParagraphs,
      });
    }
    currentParagraphs = [];
  };

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (isMd && /^```/.test(trimmed)) {
      inCodeFence = !inCodeFence;
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    if (isMd && /^(?:---+|\*\*\*+|___+)$/.test(trimmed)) {
      flushParagraph();
      continue;
    }

    // 检查前几行的作者元信息（如 “作者：XXX”）
    if (i < 10 && author === '佚名') {
      const authorMatch = trimmed.match(/^(?:作者|著|编著|译者)[：:\s]+(.{1,30})$/);
      if (authorMatch) {
        author = authorMatch[1].trim();
        continue;
      }
    }

    const heading = inCodeFence ? null : detectChapterHeading(trimmed, isMd);
    if (heading) {
      flushSection();
      // MD 文件的首个 # 大标题作为书名
      if (isMd && !hasExplicitTitle && /^#\s+/.test(trimmed) && sections.length === 0) {
        bookTitle = heading;
        hasExplicitTitle = true;
      }
      currentTitle = heading;
      continue;
    }

    if (isMd) {
      // Markdown 列表中每项独立成段
      if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        flushParagraph();
        const itemText = cleanMarkdownInline(trimmed.replace(/^(?:[-*+]|\d+\.)\s+/, ''));
        if (itemText) currentParagraphs.push(itemText);
        continue;
      }
      pendingParaLines.push(trimmed);
    } else {
      // TXT 常见每行即自然段（尤其是中文典籍），若缩进或有标点结尾则独立成段
      flushParagraph();
      const cleaned = normalizeInlineText(trimmed);
      if (cleaned) currentParagraphs.push(cleaned);
    }
  }
  flushSection();

  // 如果全书没有识别出任何章节标题，直接按 3,500–4,500 字切分「选卷 1 / 选卷 2 …」
  let finalRaw = sections;
  const recognizedHeadingCount = sections.filter((s) => s.title !== '开篇').length;
  if (recognizedHeadingCount === 0 && sections.length === 1) {
    finalRaw = splitParagraphsIntoVolumes(sections[0].paragraphs);
  }

  const chapters = finalizeChapters(bookId, finalRaw);
  if (chapters.length === 0) {
    throw new Error('文件内容为空，未能提取到可阅读的文本段落。');
  }

  const totalChars = chapters.reduce((acc, ch) => acc + ch.charCount, 0);
  return {
    id: bookId,
    title: bookTitle,
    author,
    format,
    fileName,
    fileSize,
    totalChars,
    chapters,
    uploadedAt: Date.now(),
  };
}

/* ============================================================================
 * 5. HTML / HTM 解析
 * ============================================================================ */

function parseHtmlDocument(
  html: string,
  fileName: string,
  fileSize: number,
  bookId: string,
): ParsedEbook {
  const title = extractHtmlDocumentTitle(html) || stripFileExtension(fileName) || '未命名典籍';
  const author = extractHtmlAuthor(html) || '佚名';
  const body = cleanHtmlForExtraction(extractBodyHtml(html));

  // 尝试按 h1 / h2 切分章节
  const headingSplitRe = /<h([12])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  const sections: Array<{ title: string; paragraphs: string[] }> = [];
  let lastIndex = 0;
  let currentTitle = '开篇';
  let match: RegExpExecArray | null;

  while ((match = headingSplitRe.exec(body)) !== null) {
    const segmentHtml = body.slice(lastIndex, match.index);
    const { paragraphs } = extractCleanParagraphsFromHtml(segmentHtml);
    if (paragraphs.length > 0) {
      sections.push({ title: currentTitle, paragraphs });
    }
    currentTitle = stripTagsToText(match[2]) || `第 ${sections.length + 1} 节`;
    lastIndex = headingSplitRe.lastIndex;
  }

  const tailHtml = body.slice(lastIndex);
  const { paragraphs: tailParas } = extractCleanParagraphsFromHtml(tailHtml);
  if (tailParas.length > 0) {
    sections.push({ title: currentTitle, paragraphs: tailParas });
  }

  let rawChapters = sections;
  if (rawChapters.length === 0) {
    const fallback = extractCleanParagraphsFromHtml(body);
    if (fallback.paragraphs.length > 0) {
      rawChapters = splitParagraphsIntoVolumes(fallback.paragraphs);
    }
  } else if (rawChapters.length === 1 && rawChapters[0].title === '开篇') {
    rawChapters = splitParagraphsIntoVolumes(rawChapters[0].paragraphs);
  }

  const chapters = finalizeChapters(bookId, rawChapters);
  if (chapters.length === 0) {
    throw new Error('未能从该 HTML 文件中提取到有效正文段落。');
  }

  const totalChars = chapters.reduce((acc, ch) => acc + ch.charCount, 0);
  return {
    id: bookId,
    title,
    author,
    format: 'html',
    fileName,
    fileSize,
    totalChars,
    chapters,
    uploadedAt: Date.now(),
  };
}

/* ============================================================================
 * 6. 对外统一解析入口
 * ============================================================================ */

export async function parseEbookBuffer(buffer: ArrayBuffer, fileName: string): Promise<ParsedEbook> {
  const format = detectFormat(fileName);
  const bytes = new Uint8Array(buffer);
  if (bytes.byteLength === 0) {
    throw new Error('所选文件为空，请重新选择有效的电子书文件。');
  }
  const bookId = generateEbookId('ebook');

  if (format === 'epub') {
    return parseEpubBytes(bytes, fileName, bytes.byteLength, bookId);
  }

  const text = decodeTextBytes(bytes);
  if (format === 'html') {
    return parseHtmlDocument(text, fileName, bytes.byteLength, bookId);
  }
  return parsePlainTextOrMarkdown(text, format, fileName, bytes.byteLength, bookId);
}

export async function parseEbookFile(file: File): Promise<ParsedEbook> {
  // 先校验格式，避免用户选了超大 PDF 还读入内存
  detectFormat(file.name);
  const buffer = await file.arrayBuffer();
  return parseEbookBuffer(buffer, file.name);
}

/* ============================================================================
 * 7. IndexedDB 本地电子书架（绝不占用 localStorage 5MB 配额或拖慢云同步）
 * ============================================================================ */

function openEbookDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前浏览器不支持 IndexedDB 本地藏书库。'));
      return;
    }
    const request = indexedDB.open(EBOOK_DB_NAME, EBOOK_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(EBOOK_STORE_NAME)) {
        db.createObjectStore(EBOOK_STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('打开本地电子书架数据库失败。'));
  });
}

export async function listEbooks(): Promise<ParsedEbook[]> {
  try {
    const db = await openEbookDb();
    return await new Promise<ParsedEbook[]>((resolve, reject) => {
      const tx = db.transaction(EBOOK_STORE_NAME, 'readonly');
      const store = tx.objectStore(EBOOK_STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = Array.isArray(req.result) ? (req.result as ParsedEbook[]) : [];
        items.sort((a, b) => (b.uploadedAt || 0) - (a.uploadedAt || 0));
        resolve(items);
      };
      req.onerror = () => reject(req.error ?? new Error('读取本地书架失败。'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveEbook(book: ParsedEbook): Promise<void> {
  const db = await openEbookDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(EBOOK_STORE_NAME, 'readwrite');
    const store = tx.objectStore(EBOOK_STORE_NAME);
    const req = store.put(book);
    req.onerror = () => reject(req.error ?? new Error('保存电子书到本地书架失败。'));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('保存电子书事务失败。'));
    };
  });
}

export async function deleteEbook(id: string): Promise<void> {
  const db = await openEbookDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(EBOOK_STORE_NAME, 'readwrite');
    const store = tx.objectStore(EBOOK_STORE_NAME);
    const req = store.delete(id);
    req.onerror = () => reject(req.error ?? new Error('删除本地电子书失败。'));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('删除电子书事务失败。'));
    };
  });
}

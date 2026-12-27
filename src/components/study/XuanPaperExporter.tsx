import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Image as ImageIcon, ScrollText, Sparkles } from 'lucide-react';
import { usePractice } from '../../context/PracticeContext';
import { TRADITION_MAP } from '../../data/traditions';
import { MASTERS } from '../../data/masters';
import { CLASSIC_CHAPTERS } from '../../data/classics';
import { evaluateUnlockedSeals, SEALS, type SealDefinition } from '../../data/alchemy';

type TemplateId = 'quote' | 'card' | 'weekly';
type PaperTheme = 'xuan' | 'moyu';

interface QuoteOption {
  id: string;
  text: string;
  author: string;
  source: string;
  isUser?: boolean;
}

const WEEKLY_REVIEW_KEY = 'daoshu_weekly_review_v1';

const FALLBACK_QUOTES: QuoteOption[] = [
  {
    id: 'fb-1',
    text: '应无所住，而生其心。',
    author: '释迦牟尼',
    source: '金刚般若波罗蜜经',
  },
  {
    id: 'fb-2',
    text: '致虚极，守静笃。万物并作，吾以观复。',
    author: '老子',
    source: '道德经 · 第十六章',
  },
  {
    id: 'fb-3',
    text: '人须在事上磨，方立得住，方能静亦定，动亦定。',
    author: '王阳明',
    source: '传习录',
  },
  {
    id: 'fb-4',
    text: '瑜伽即心意波动的平息；彼时观者安住于自身本性。',
    author: '波颠阇利',
    source: '瑜伽经 · 第一章',
  },
  {
    id: 'fb-5',
    text: '喜怒哀乐之未发，谓之中；发而皆中节，谓之和。',
    author: '子思',
    source: '礼记 · 中庸',
  },
  {
    id: 'fb-6',
    text: '至人之用心若镜，不将不迎，应而不藏，故能胜物而不伤。',
    author: '庄子',
    source: '庄子 · 应帝王',
  },
];

interface Palette {
  bg: string;
  bgInner: string;
  fiberLight: string;
  fiberDark: string;
  borderOuter: string;
  borderInner: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentJade: string;
  accentAmber: string;
  sealRed: string;
  sealBgText: string;
  chipBg: string;
  divider: string;
}

function getPalette(theme: PaperTheme): Palette {
  if (theme === 'moyu') {
    return {
      bg: '#1A1714',
      bgInner: '#211E1A',
      fiberLight: 'rgba(235, 224, 204, 0.03)',
      fiberDark: 'rgba(0, 0, 0, 0.22)',
      borderOuter: '#8B7349',
      borderInner: 'rgba(216, 178, 110, 0.38)',
      textPrimary: '#F0E8DA',
      textSecondary: '#C8BCAE',
      textMuted: '#918575',
      accentJade: '#67B59E',
      accentAmber: '#DAB065',
      sealRed: '#C84C3F',
      sealBgText: '#F5EDE0',
      chipBg: 'rgba(103, 181, 158, 0.14)',
      divider: 'rgba(216, 178, 110, 0.25)',
    };
  }
  return {
    bg: '#F6F0E3',
    bgInner: '#FBF7EE',
    fiberLight: 'rgba(255, 255, 255, 0.35)',
    fiberDark: 'rgba(148, 126, 94, 0.06)',
    borderOuter: '#8D7A5E',
    borderInner: 'rgba(141, 122, 94, 0.42)',
    textPrimary: '#221E1A',
    textSecondary: '#544B40',
    textMuted: '#867B6B',
    accentJade: '#2D6B59',
    accentAmber: '#A47126',
    sealRed: '#B5352B',
    sealBgText: '#FAF4EA',
    chipBg: 'rgba(45, 107, 89, 0.1)',
    divider: 'rgba(141, 122, 94, 0.28)',
  };
}

/** 确定性伪随机宣纸纤维纹理（避免每次重绘闪烁） */
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawPaperBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, w, h);

  // 柔和宣纸晕染径向光晕
  const gradTop = ctx.createRadialGradient(w * 0.15, h * 0.12, 10, w * 0.15, h * 0.12, w * 0.6);
  gradTop.addColorStop(0, `${p.accentJade}12`);
  gradTop.addColorStop(1, 'transparent');
  ctx.fillStyle = gradTop;
  ctx.fillRect(0, 0, w, h);

  const gradBot = ctx.createRadialGradient(w * 0.85, h * 0.88, 10, w * 0.85, h * 0.88, w * 0.55);
  gradBot.addColorStop(0, `${p.accentAmber}12`);
  gradBot.addColorStop(1, 'transparent');
  ctx.fillStyle = gradBot;
  ctx.fillRect(0, 0, w, h);

  // 细微宣纸纤维与斑点
  const rand = seededRandom(20261227);
  for (let i = 0; i < 420; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.6 + rand() * 1.4;
    ctx.fillStyle = i % 2 === 0 ? p.fiberDark : p.fiberLight;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 75; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 10 + rand() * 24;
    const angle = rand() * Math.PI * 2;
    ctx.strokeStyle = i % 3 === 0 ? p.fiberLight : p.fiberDark;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  // 典雅细双框线与四角回纹饰角
  const m1 = 22;
  const m2 = 30;
  ctx.strokeStyle = p.borderOuter;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(m1, m1, w - m1 * 2, h - m1 * 2);

  ctx.strokeStyle = p.borderInner;
  ctx.lineWidth = 0.9;
  ctx.strokeRect(m2, m2, w - m2 * 2, h - m2 * 2);

  const corner = 12;
  ctx.strokeStyle = p.borderOuter;
  ctx.lineWidth = 1.8;
  const corners: Array<[number, number, number, number]> = [
    [m2, m2, 1, 1],
    [w - m2, m2, -1, 1],
    [m2, h - m2, 1, -1],
    [w - m2, h - m2, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * corner, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * corner);
    ctx.stroke();
  }
}

function wrapChineseText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  for (const para of paragraphs) {
    const clean = para.trim();
    if (!clean) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const ch of Array.from(clean)) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        // 避免常见行尾标点孤立至下一行首
        if ('，。！？；：、”’）》'.includes(ch)) {
          lines.push(test);
          current = '';
        } else {
          lines.push(current);
          current = ch;
        }
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** 在 Canvas 上绘制朱砂篆刻印章（兼容方印/圆印、朱文/白文） */
function drawCanvasSeal(
  ctx: CanvasRenderingContext2D,
  seal: Pick<SealDefinition, 'inscription' | 'shape' | 'style'>,
  cx: number,
  cy: number,
  size: number,
  unlocked: boolean,
  p: Palette,
) {
  const half = size / 2;
  const x = cx - half;
  const y = cy - half;
  const chars = Array.from(seal.inscription.trim());
  const isBaiwen = seal.style === 'baiwen';
  const color = unlocked ? p.sealRed : p.textMuted;

  ctx.save();
  if (!unlocked) ctx.globalAlpha = 0.35;

  if (seal.shape === 'round') {
    ctx.beginPath();
    ctx.arc(cx, cy, half - 1, 0, Math.PI * 2);
    if (isBaiwen) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.fillStyle = unlocked ? 'rgba(255,252,246,0.06)' : 'transparent';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.6, size * 0.048);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, half - Math.max(4.5, size * 0.11), 0, Math.PI * 2);
    ctx.strokeStyle = isBaiwen ? p.sealBgText : color;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  } else {
    drawRoundedRect(ctx, x + 1, y + 1, size - 2, size - 2, Math.max(4, size * 0.1));
    if (isBaiwen) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.fillStyle = unlocked ? 'rgba(255,252,246,0.06)' : 'transparent';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(1.6, size * 0.048);
      ctx.stroke();
    }
    const inset = Math.max(4, size * 0.1);
    drawRoundedRect(ctx, x + inset, y + inset, size - inset * 2, size - inset * 2, Math.max(2, size * 0.05));
    ctx.strokeStyle = isBaiwen ? p.sealBgText : color;
    ctx.globalAlpha = unlocked ? (isBaiwen ? 0.45 : 0.72) : 0.3;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.globalAlpha = unlocked ? 1 : 0.35;
  }

  ctx.fillStyle = isBaiwen ? p.sealBgText : color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontFamily = "'Noto Serif SC', 'Songti SC', 'STSong', serif";

  if (chars.length === 4) {
    ctx.font = `700 ${Math.round(size * 0.25)}px ${fontFamily}`;
    const dx = size * 0.19;
    const dy = size * 0.19;
    ctx.fillText(chars[0], cx + dx, cy - dy);
    ctx.fillText(chars[1], cx + dx, cy + dy);
    ctx.fillText(chars[2], cx - dx, cy - dy);
    ctx.fillText(chars[3], cx - dx, cy + dy);
  } else if (chars.length === 3) {
    ctx.font = `700 ${Math.round(size * 0.21)}px ${fontFamily}`;
    ctx.fillText(chars[0], cx, cy - size * 0.25);
    ctx.fillText(chars[1], cx, cy);
    ctx.fillText(chars[2], cx, cy + size * 0.25);
  } else if (chars.length === 2) {
    ctx.font = `700 ${Math.round(size * 0.3)}px ${fontFamily}`;
    ctx.fillText(chars[0], cx, cy - size * 0.18);
    ctx.fillText(chars[1], cx, cy + size * 0.18);
  } else {
    ctx.font = `700 ${Math.round(size * 0.34)}px ${fontFamily}`;
    ctx.fillText(chars[0] ?? '道', cx, cy);
  }

  ctx.restore();
}

function stripMarkdown(md: string): string {
  return md
    .replace(/\r\n/g, '\n')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*]\s+/gm, '· ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractWeeklyHighlights(content: string): string[] {
  const lines = stripMarkdown(content)
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length >= 6 && l !== '---' && !l.startsWith('注：'));
  return lines.slice(0, 7);
}

export const XuanPaperExporter: React.FC = () => {
  const {
    bookmarkedQuotes,
    completedMasters,
    completedClassics,
    completedProgramDays,
    practiceLogs,
    totalMinutes,
    streakDays,
    pathDiagnosis,
    completedKoans,
    completedAlchemy,
    constitutionResult,
    exploredResonanceAudio,
  } = usePractice();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [template, setTemplate] = useState<TemplateId>('quote');
  const [theme, setTheme] = useState<PaperTheme>('xuan');
  const [downloadedNotice, setDownloadedNotice] = useState<string | null>(null);

  const quoteOptions = useMemo<QuoteOption[]>(() => {
    const userQuotes: QuoteOption[] = bookmarkedQuotes.map((q) => ({
      id: `user-${q.id}`,
      text: q.text,
      author: q.masterName,
      source: q.source,
      isUser: true,
    }));
    return [...userQuotes, ...FALLBACK_QUOTES];
  }, [bookmarkedQuotes]);

  const [selectedQuoteId, setSelectedQuoteId] = useState<string>(
    () => quoteOptions[0]?.id ?? 'fb-1',
  );

  const activeQuote = useMemo(
    () => quoteOptions.find((q) => q.id === selectedQuoteId) ?? quoteOptions[0],
    [quoteOptions, selectedQuoteId],
  );

  const unlockedSealIds = useMemo(
    () =>
      evaluateUnlockedSeals({
        completedMastersCount: completedMasters.length,
        completedClassicsCount: completedClassics.length,
        practiceLogsCount: practiceLogs.length,
        totalMinutes,
        streakDays,
        completedProgramDaysCount: completedProgramDays.length,
        hasPathDiagnosis: Boolean(pathDiagnosis),
        completedKoansCount: completedKoans.length,
        completedAlchemyCount: completedAlchemy.length,
        hasConstitutionResult: Boolean(constitutionResult),
        exploredResonanceAudio,
        bookmarkedQuotesCount: bookmarkedQuotes.length,
      }),
    [
      completedMasters.length,
      completedClassics.length,
      practiceLogs.length,
      totalMinutes,
      streakDays,
      completedProgramDays.length,
      pathDiagnosis,
      completedKoans.length,
      completedAlchemy.length,
      constitutionResult,
      exploredResonanceAudio,
      bookmarkedQuotes.length,
    ],
  );

  const storedWeekly = useMemo(() => {
    try {
      const raw = localStorage.getItem(WEEKLY_REVIEW_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as {
        content?: string;
        dateLabel?: string;
        mode?: string;
      };
      if (typeof parsed.content === 'string' && parsed.content.trim()) {
        return {
          content: parsed.content,
          dateLabel: parsed.dateLabel ?? new Date().toLocaleDateString('zh-CN'),
          mode: parsed.mode === 'ai' ? 'AI 深度复盘' : '结构化周报',
        };
      }
      return null;
    } catch {
      return null;
    }
  }, [template]);

  const todayLabel = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
  }, []);

  const primaryTraditionName = pathDiagnosis
    ? TRADITION_MAP[pathDiagnosis.primaryTradition]?.shortName ?? '未测定'
    : '待诊断';

  // 实时渲染 2x 高分屏宣纸长图
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalW = 540;
    const logicalH = template === 'weekly' ? 780 : 720;
    const dpr = 2;

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const p = getPalette(theme);
    const serif = "'Noto Serif SC', 'Songti SC', 'STSong', Georgia, serif";
    const sans = "'Inter', 'PingFang SC', 'Hiragino Sans GB', sans-serif";

    drawPaperBackdrop(ctx, logicalW, logicalH, p);

    // 顶部雅致题头
    ctx.fillStyle = p.textMuted;
    ctx.font = `500 11px ${serif}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('明 心 见 性 · 道 枢 藏 卷', logicalW / 2, 60);

    ctx.strokeStyle = p.divider;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(150, 76);
    ctx.lineTo(390, 76);
    ctx.stroke();

    if (template === 'quote') {
      // 模板 1：原典法语书摘卡
      ctx.fillStyle = p.accentJade;
      ctx.font = `600 12px ${sans}`;
      ctx.fillText('原 典 法 语 书 摘', logicalW / 2, 108);

      // 装饰开引号
      ctx.fillStyle = p.accentAmber;
      ctx.globalAlpha = 0.32;
      ctx.font = `700 84px ${serif}`;
      ctx.textAlign = 'left';
      ctx.fillText('“', 64, 178);
      ctx.globalAlpha = 1;

      // 正文自动排版
      const quoteFontSize = activeQuote.text.length > 48 ? 22 : activeQuote.text.length > 26 ? 25 : 29;
      const lineHeight = Math.round(quoteFontSize * 1.72);
      ctx.font = `700 ${quoteFontSize}px ${serif}`;
      ctx.fillStyle = p.textPrimary;
      ctx.textAlign = 'left';
      const lines = wrapChineseText(ctx, activeQuote.text, 384);
      const blockHeight = lines.length * lineHeight;
      const startY = Math.max(220, Math.round(335 - blockHeight / 2));

      lines.forEach((line, i) => {
        ctx.fillText(line, 78, startY + i * lineHeight);
      });

      // 出处落款
      const citeY = Math.min(545, startY + blockHeight + 38);
      ctx.strokeStyle = p.accentJade;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(78, citeY - 18);
      ctx.lineTo(132, citeY - 18);
      ctx.stroke();

      ctx.fillStyle = p.textSecondary;
      ctx.font = `600 16px ${serif}`;
      ctx.fillText(`—— ${activeQuote.author}`, 78, citeY + 6);

      ctx.fillStyle = p.textMuted;
      ctx.font = `400 13px ${serif}`;
      ctx.fillText(`《${activeQuote.source}》`, 102, citeY + 32);

      // 底部朱砂印章与日期
      ctx.textAlign = 'left';
      ctx.fillStyle = p.textMuted;
      ctx.font = `400 11.5px ${serif}`;
      ctx.fillText(todayLabel, 56, logicalH - 64);
      ctx.fillText('东方生命科学修行工作台', 56, logicalH - 46);

      drawCanvasSeal(
        ctx,
        { inscription: '道枢', shape: 'square', style: 'baiwen' },
        logicalW - 84,
        logicalH - 72,
        52,
        true,
        p,
      );
    } else if (template === 'card') {
      // 模板 2：道枢修学印章名片
      ctx.fillStyle = p.textPrimary;
      ctx.font = `700 28px ${serif}`;
      ctx.fillText('道枢修学印章名片', logicalW / 2, 118);

      ctx.fillStyle = p.textMuted;
      ctx.font = `400 12.5px ${serif}`;
      ctx.fillText(`${todayLabel} · 观心澄虑 · 性命双修`, logicalW / 2, 148);

      // 核心 4 项数据卡
      const metrics = [
        { label: '累计实修', value: `${totalMinutes}`, unit: '分钟' },
        { label: '连续打卡', value: `${streakDays}`, unit: '天' },
        { label: '已修宗师', value: `${completedMasters.length}/${MASTERS.length}`, unit: '位' },
        { label: '精读经典', value: `${completedClassics.length}/${CLASSIC_CHAPTERS.length}`, unit: '篇' },
      ];

      const cardW = 112;
      const cardH = 82;
      const gap = 10;
      const totalRowW = cardW * 4 + gap * 3;
      const startX = (logicalW - totalRowW) / 2;
      metrics.forEach((m, i) => {
        const x = startX + i * (cardW + gap);
        const y = 178;
        drawRoundedRect(ctx, x, y, cardW, cardH, 10);
        ctx.fillStyle = p.bgInner;
        ctx.fill();
        ctx.strokeStyle = p.divider;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = p.textMuted;
        ctx.font = `400 11px ${sans}`;
        ctx.fillText(m.label, x + cardW / 2, y + 23);

        ctx.fillStyle = p.textPrimary;
        ctx.font = `700 20px ${serif}`;
        ctx.fillText(m.value, x + cardW / 2, y + 49);

        ctx.fillStyle = p.accentJade;
        ctx.font = `500 10px ${sans}`;
        ctx.fillText(m.unit, x + cardW / 2, y + 68);
      });

      // 主契合法脉徽标条
      drawRoundedRect(ctx, 56, 280, logicalW - 112, 42, 10);
      ctx.fillStyle = p.chipBg;
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = p.accentJade;
      ctx.font = `600 13px ${serif}`;
      ctx.fillText(
        `主契合法脉：${primaryTraditionName}   ·   已钤印 ${unlockedSealIds.length} / ${SEALS.length} 方朱砂印记`,
        logicalW / 2,
        301,
      );

      // 十方朱砂印章阵列（2 行 × 5 列）
      ctx.fillStyle = p.textSecondary;
      ctx.font = `600 12.5px ${serif}`;
      ctx.fillText('— 十 方 红 泥 篆 刻 印 匣 —', logicalW / 2, 358);

      const unlockedSet = new Set(unlockedSealIds);
      const cols = 5;
      const cellSpacingX = 88;
      const cellSpacingY = 104;
      const gridStartX = logicalW / 2 - ((cols - 1) * cellSpacingX) / 2;
      const gridStartY = 420;

      SEALS.forEach((seal, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const sx = gridStartX + col * cellSpacingX;
        const sy = gridStartY + row * cellSpacingY;
        const unlocked = unlockedSet.has(seal.id);

        drawCanvasSeal(ctx, seal, sx, sy, 56, unlocked, p);

        ctx.textAlign = 'center';
        ctx.fillStyle = unlocked ? p.textPrimary : p.textMuted;
        ctx.font = `600 11px ${serif}`;
        ctx.fillText(seal.title, sx, sy + 42);
      });

      // 底部落款
      ctx.strokeStyle = p.divider;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(80, logicalH - 86);
      ctx.lineTo(logicalW - 80, logicalH - 86);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = p.textMuted;
      ctx.font = `400 11.5px ${serif}`;
      ctx.fillText('佛 · 道 · 儒 · 瑜伽 × 现代生命科学互证', logicalW / 2, logicalH - 60);
      ctx.fillText('daoshu · 东方心性修行档案', logicalW / 2, logicalH - 42);
    } else {
      // 模板 3：私人修学周报精华卡
      ctx.fillStyle = p.textPrimary;
      ctx.font = `700 26px ${serif}`;
      ctx.fillText('私人修学周报精华', logicalW / 2, 114);

      ctx.fillStyle = p.accentJade;
      ctx.font = `500 12px ${sans}`;
      ctx.fillText(
        storedWeekly
          ? `${storedWeekly.mode} · 生成于 ${storedWeekly.dateLabel}`
          : `即时修学摘要 · ${todayLabel}`,
        logicalW / 2,
        142,
      );

      // 顶部紧凑数据条
      const statsText = `累计 ${totalMinutes} 分钟   ·   连续 ${streakDays} 天   ·   宗师 ${completedMasters.length} 位   ·   经典 ${completedClassics.length} 篇`;
      drawRoundedRect(ctx, 50, 166, logicalW - 100, 38, 10);
      ctx.fillStyle = p.chipBg;
      ctx.fill();
      ctx.fillStyle = p.accentJade;
      ctx.font = `600 12px ${sans}`;
      ctx.fillText(statsText, logicalW / 2, 185);

      // 正文摘要段落
      ctx.textAlign = 'left';
      const maxTextW = logicalW - 116;
      ctx.font = `400 14px ${serif}`;

      const paragraphs: string[] = storedWeekly
        ? extractWeeklyHighlights(storedWeekly.content)
        : [
            `主契合法脉：${primaryTraditionName}。当前已累计完成 ${practiceLogs.length} 次实修打卡，共计 ${totalMinutes} 分钟。`,
            `经典与心法：精读完成 ${completedClassics.length} / ${CLASSIC_CHAPTERS.length} 篇经典篇章，参学 ${completedMasters.length} / ${MASTERS.length} 位先贤宗师。`,
            `修心历练：已参公案 ${completedKoans.length} 场，完成烦恼炼金 ${completedAlchemy.length} 项，解锁红泥篆刻印章 ${unlockedSealIds.length} / ${SEALS.length} 方。`,
            '下周建议：每日预留十至十五分钟静心调息（如 4-7-8 或 5-2-7-2 长呼气法），配合一节经典慢读与两句随笔留痕，重在连续而非猛进。',
            '注：前往「修学全景 → 私人修学周报」生成最新结构化或 AI 深度周报后，此处会自动同步精华。',
          ];

      let cursorY = 236;
      const lineH = 26;
      const maxY = logicalH - 122;

      for (const para of paragraphs) {
        if (cursorY > maxY) break;
        const wrapped = wrapChineseText(ctx, para, maxTextW);
        const isHeading = para.length <= 16 && !para.startsWith('·') && !para.includes('。');

        ctx.font = isHeading ? `700 15px ${serif}` : `400 13.5px ${serif}`;
        ctx.fillStyle = isHeading ? p.accentAmber : p.textSecondary;

        for (const line of wrapped) {
          if (cursorY > maxY) break;
          ctx.fillText(line, 58, cursorY);
          cursorY += isHeading ? lineH + 2 : lineH;
        }
        cursorY += isHeading ? 6 : 14;
      }

      // 底部印章与落款
      ctx.strokeStyle = p.divider;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(56, logicalH - 104);
      ctx.lineTo(logicalW - 56, logicalH - 104);
      ctx.stroke();

      ctx.fillStyle = p.textMuted;
      ctx.font = `400 11.5px ${serif}`;
      ctx.textAlign = 'left';
      ctx.fillText(`存档日期：${todayLabel}`, 56, logicalH - 68);
      ctx.fillText('明心见性 · 道枢个人修学书房', 56, logicalH - 49);

      drawCanvasSeal(
        ctx,
        { inscription: '修学记', shape: 'round', style: 'zhuwen' },
        logicalW - 84,
        logicalH - 64,
        52,
        true,
        p,
      );
    }
  }, [
    template,
    theme,
    activeQuote,
    totalMinutes,
    streakDays,
    completedMasters.length,
    completedClassics.length,
    practiceLogs.length,
    completedKoans.length,
    completedAlchemy.length,
    primaryTraditionName,
    unlockedSealIds,
    storedWeekly,
    todayLabel,
  ]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.download = `daoshu-${template}-${theme}-${dateStamp}.png`;
    a.click();
    setDownloadedNotice(`已导出高清 PNG 宣纸长图（${template === 'quote' ? '原典法语书摘卡' : template === 'card' ? '修学印章名片' : '周报精华卡'}）。`);
    window.setTimeout(() => setDownloadedNotice(null), 3200);
  };

  return (
    <section
      id="xuan-paper-exporter"
      className="card-editorial space-y-5 rounded-3xl p-6"
      style={{ borderTop: '3px solid var(--accent-amber)' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <ImageIcon className="h-4.5 w-4.5 text-[var(--accent-amber)]" />
            宣纸精装 PNG 长图导出器
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            纯前端 Canvas 2D 2× 高清离线渲染，零外部图源依赖，一键珍藏或分享修学印记。
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent-cinnabar)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-92"
        >
          <Download className="h-3.5 w-3.5" /> 下载高清 PNG 宣纸图
        </button>
      </div>

      {downloadedNotice && (
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-jade)]/45 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-3.5 py-2 text-xs font-medium text-[var(--accent-jade)]">
          <Check className="h-3.5 w-3.5" /> {downloadedNotice}
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* 左：模板与主题控制栏 */}
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-primary)]">一、选择藏图模板</div>
            <div className="grid gap-2">
              {(
                [
                  {
                    id: 'quote',
                    title: '原典法语书摘卡',
                    desc: '细双框线、经典中文断行、出处落款与底部朱砂印',
                  },
                  {
                    id: 'card',
                    title: '道枢修学印章名片',
                    desc: '汇总时长、连续天数与十方已解锁篆刻印章阵列',
                  },
                  {
                    id: 'weekly',
                    title: '私人修学周报精华卡',
                    desc: '自动读取最新周报摘要，若无则生成即时档案卡',
                  },
                ] as Array<{ id: TemplateId; title: string; desc: string }>
              ).map((item) => {
                const active = template === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTemplate(item.id)}
                    className={`rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-[var(--accent-amber)] bg-[color-mix(in_srgb,var(--accent-amber)_10%,var(--bg-surface))]'
                        : 'border-[var(--border-color)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                      {active && (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-[var(--accent-amber)] px-2 py-0.5 text-[10px] font-semibold text-white">
                          当前
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-[var(--text-primary)]">二、选择宣纸底版</div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTheme('xuan')}
                className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-xs transition ${
                  theme === 'xuan'
                    ? 'border-[var(--accent-cinnabar)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-cinnabar)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="h-6 w-6 shrink-0 rounded-full border border-[#8D7A5E] bg-[#F6F0E3]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">温润宣纸</div>
                  <div className="text-[10px] text-[var(--text-muted)]">素雅米黄底</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setTheme('moyu')}
                className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 text-left text-xs transition ${
                  theme === 'moyu'
                    ? 'border-[var(--accent-amber)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-amber)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="h-6 w-6 shrink-0 rounded-full border border-[#8B7349] bg-[#1A1714]" />
                <div>
                  <div className="font-semibold text-[var(--text-primary)]">墨韵墨玉</div>
                  <div className="text-[10px] text-[var(--text-muted)]">暗金胡桃底</div>
                </div>
              </button>
            </div>
          </div>

          {template === 'quote' && (
            <div className="space-y-2">
              <label
                htmlFor="xuan-quote-select"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                三、选择法语出处（优先展示个人收藏）
              </label>
              <select
                id="xuan-quote-select"
                value={activeQuote.id}
                onChange={(e) => setSelectedQuoteId(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent-amber)]"
              >
                {quoteOptions.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.isUser ? '★ 收藏｜' : '镇馆｜'}
                    {q.author}《{q.source}》— {q.text.slice(0, 18)}
                    {q.text.length > 18 ? '…' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {template === 'weekly' && (
            <div className="subtle-surface flex items-start gap-2 rounded-2xl p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              <ScrollText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-indigo)]" />
              <span>
                {storedWeekly
                  ? `已自动载入「${storedWeekly.dateLabel}」保存的${storedWeekly.mode}。`
                  : '当前本地尚无已保存周报，已为你基于修学档案即时生成精致摘要；也可前往「修学全景」生成 AI 深度周报。'}
              </span>
            </div>
          )}

          <div className="subtle-surface flex items-start gap-2 rounded-2xl p-3.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-amber)]" />
            <span>
              所有绘制与 PNG 编码均在浏览器本地完成，不会向任何服务器上传你的修学笔记或个人数据。
            </span>
          </div>
        </div>

        {/* 右：实时高清预览画布 */}
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-4 sm:p-6">
          <canvas
            ref={canvasRef}
            className="h-auto w-full max-w-[380px] rounded-xl shadow-[0_12px_32px_rgba(30,28,26,0.18)]"
            aria-label="宣纸精装长图实时预览"
          />
          <span className="text-[10px] text-[var(--text-muted)]">
            导出分辨率：{template === 'weekly' ? '1080 × 1560' : '1080 × 1440'} px（2× PNG）
          </span>
        </div>
      </div>
    </section>
  );
};

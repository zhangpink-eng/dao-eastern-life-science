import type { Master } from '../types/cultivation';

export type AiProviderId = 'openai' | 'deepseek' | 'gemini' | 'openrouter' | 'custom';

export interface AiConfig {
  providerId: AiProviderId;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiProviderPreset {
  id: AiProviderId;
  label: string;
  baseUrl: string;
  defaultModel: string;
  models: string[];
  note: string;
}

export const AI_PROVIDER_PRESETS: AiProviderPreset[] = [
  {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
    models: ['deepseek-chat', 'deepseek-flash', 'deepseek-reasoner'],
    note: '中文典籍语感极佳，性价比高。',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    models: ['gpt-4o-mini', 'gpt-4.1-mini', 'gpt-4o'],
    note: '经典稳定，跨文化与现代生命科学阐释准确。',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
    models: ['gemini-2.5-flash', 'gemini-2.5-pro'],
    note: '使用 Gemini OpenAI 兼容接口直接接入。',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'openai/gpt-4o-mini',
    models: ['openai/gpt-4o-mini', 'anthropic/claude-3.5-sonnet', 'deepseek/deepseek-chat'],
    note: '聚合多家大模型，统一 API Key 切换。',
  },
  {
    id: 'custom',
    label: '自定义兼容接口',
    baseUrl: 'https://api.example.com/v1',
    defaultModel: 'your-model-name',
    models: [],
    note: '支持任何兼容 OpenAI /chat/completions 的服务或本地 Ollama。',
  },
];

const STORAGE_KEY = 'daoshu_ai_config_v1';

export function getDefaultAiConfig(): AiConfig {
  const preset = AI_PROVIDER_PRESETS[0];
  return {
    providerId: preset.id,
    baseUrl: preset.baseUrl,
    apiKey: '',
    model: preset.defaultModel,
  };
}

export function loadAiConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultAiConfig();
    const parsed = JSON.parse(raw) as Partial<AiConfig>;
    return {
      providerId: parsed.providerId ?? 'deepseek',
      baseUrl:
        typeof parsed.baseUrl === 'string' && parsed.baseUrl
          ? parsed.baseUrl
          : AI_PROVIDER_PRESETS[0].baseUrl,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
      model:
        typeof parsed.model === 'string' && parsed.model
          ? parsed.model
          : AI_PROVIDER_PRESETS[0].defaultModel,
    };
  } catch {
    return getDefaultAiConfig();
  }
}

export function saveAiConfig(cfg: AiConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

export function clearAiConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function isAiConfigured(cfg: AiConfig): boolean {
  return Boolean(cfg.apiKey.trim() && cfg.baseUrl.trim() && cfg.model.trim());
}

export interface ChatCompletionOptions {
  signal?: AbortSignal;
  maxTokens?: number;
  autoContinue?: boolean;
  /** 开启 OpenAI/DeepSeek 兼容的 JSON 结构化输出（response_format: { type: 'json_object' }），不支持时自动 400 回退 */
  jsonMode?: boolean;
}

const DEFAULT_MAX_TOKENS = 8192;

interface CompletionResult {
  text: string;
  finishReason: string | null;
  refusal: string | null;
  hasReasoningOnly: boolean;
}

function isThinkingModel(baseUrl: string, model: string): boolean {
  const m = model.toLowerCase();
  const b = baseUrl.toLowerCase();
  return (
    /deepseek-(flash|v4|reasoner|r1)/i.test(m) ||
    /(reasoner|thinking|qwq|\br1\b)/i.test(m) ||
    /\b(o1|o3|o4)(-|$)/i.test(m) ||
    (b.includes('generativelanguage.googleapis.com') && /gemini-(2\.5|3|4)/i.test(m))
  );
}

function supportsReasoningEffort(baseUrl: string, model: string): boolean {
  const m = model.toLowerCase();
  const b = baseUrl.toLowerCase();
  return (
    /deepseek-(flash|v4)/i.test(m) ||
    /\b(o1|o3|o4)(-|$)/i.test(m) ||
    (b.includes('generativelanguage.googleapis.com') && /gemini-(2\.5|3|4)/i.test(m))
  );
}

function isStrictNoTempOrJsonFormatModel(model: string): boolean {
  const m = model.toLowerCase();
  return /deepseek-reasoner/i.test(m) || /\b(o1|o3|o4)(-|$)/i.test(m);
}

function extractMessageText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object') {
          const obj = part as Record<string, unknown>;
          if (obj.type === 'thinking' || obj.type === 'reasoning') return '';
          if (typeof obj.text === 'string') return obj.text;
        }
        return '';
      })
      .join('');
  }
  return '';
}

async function fetchJsonWithBody(
  base: string,
  apiKey: string,
  body: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<{ res: Response; rawData: Record<string, unknown> | null }> {
  let res: Response;
  try {
    res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('请求已取消。');
    }
    throw new Error(
      '网络连接失败或接口拦截了浏览器跨域请求（CORS）。请检查 Base URL 是否正确或改用支持浏览器直连的接口。',
    );
  }

  let rawData: Record<string, unknown> | null = null;
  try {
    rawData = (await res.json()) as Record<string, unknown>;
  } catch {
    rawData = null;
  }
  return { res, rawData };
}

async function requestCompletionOnce(
  config: AiConfig,
  messages: ChatMessage[],
  maxTokens: number | undefined,
  signal?: AbortSignal,
  jsonMode?: boolean,
): Promise<CompletionResult> {
  const base = config.baseUrl.trim().replace(/\/+$/, '');
  const apiKey = config.apiKey.trim();
  const model = config.model.trim();
  if (!base || !apiKey) {
    throw new Error('尚未配置 API Key 或接口地址，请点击右上角「AI 配置」。');
  }

  const thinkingModel = isThinkingModel(base, model);
  const strictReasoner = isStrictNoTempOrJsonFormatModel(model);
  const body: Record<string, unknown> = {
    model,
    messages,
  };
  if (!strictReasoner) {
    body.temperature = jsonMode ? 0.3 : 0.75;
  }
  if (supportsReasoningEffort(base, model)) {
    body.reasoning_effort = 'low';
  }
  // Never clamp thinking models (e.g., deepseek-flash native 64K) or jsonMode with a small max_tokens cap
  if (!thinkingModel && !jsonMode && typeof maxTokens === 'number') {
    body.max_tokens = maxTokens;
  }
  if (jsonMode && !/deepseek-reasoner/i.test(model)) {
    body.response_format = { type: 'json_object' };
  }

  let { res, rawData } = await fetchJsonWithBody(base, apiKey, body, signal);

  // Strip reasoning_effort before response_format if a gateway returns HTTP 400.
  if (!res.ok && res.status === 400 && 'reasoning_effort' in body) {
    const fallback1 = { ...body };
    delete fallback1.reasoning_effort;
    ({ res, rawData } = await fetchJsonWithBody(base, apiKey, fallback1, signal));
    if (!res.ok && res.status === 400 && 'response_format' in fallback1) {
      const fallback2 = { ...fallback1 };
      delete fallback2.response_format;
      ({ res, rawData } = await fetchJsonWithBody(base, apiKey, fallback2, signal));
    }
  } else if (!res.ok && res.status === 400 && 'response_format' in body) {
    const fallbackBody = { ...body };
    delete fallbackBody.response_format;
    ({ res, rawData } = await fetchJsonWithBody(base, apiKey, fallbackBody, signal));
  }

  if (!res.ok) {
    if (res.status === 401) throw new Error('鉴权失败（401）：API Key 无效或已过期，请核对密钥。');
    if (res.status === 429) throw new Error('请求过于频繁或额度不足（429）：请稍后再试或检查账户余额。');
    const errObj = rawData?.error as { message?: string } | undefined;
    const errText = errObj?.message ?? '';
    throw new Error(`接口返回异常（HTTP ${res.status}）${errText ? `：${errText}` : ''}`);
  }

  const embeddedError = rawData?.error as { message?: string } | undefined;
  if (embeddedError?.message) {
    throw new Error(`接口返回异常：${embeddedError.message}`);
  }

  const choices = Array.isArray(rawData?.choices)
    ? (rawData.choices as Array<Record<string, unknown>>)
    : [];
  const choice = choices[0];
  const message = (
    choice?.message && typeof choice.message === 'object' ? choice.message : {}
  ) as Record<string, unknown>;

  const finishReason = typeof choice?.finish_reason === 'string' ? choice.finish_reason : null;
  const refusal =
    typeof message.refusal === 'string' && message.refusal.trim() ? message.refusal.trim() : null;
  const primaryText = extractMessageText(message.content).trim();
  const legacyText = typeof choice?.text === 'string' ? choice.text.trim() : '';
  const text = primaryText || legacyText;
  const hasReasoningOnly =
    !text &&
    Boolean(
      (typeof message.reasoning_content === 'string' && message.reasoning_content.trim()) ||
        (typeof message.reasoning === 'string' && message.reasoning.trim()),
    );

  return { text, finishReason, refusal, hasReasoningOnly };
}

function formatEmptyReplyError(result: CompletionResult): string {
  if (result.refusal) {
    return `模型拒绝回应：${result.refusal}`;
  }
  if (result.finishReason === 'content_filter') {
    return '本轮发言触发了模型服务商的安全过滤（content_filter），建议微调提问措辞或重试。';
  }
  if (result.hasReasoningOnly) {
    return `模型仅消耗额度在内部思考而未输出正文（finish_reason: ${result.finishReason ?? 'unknown'}），建议切换非推理模型（如 deepseek-chat / gpt-4o-mini）或点击重试。`;
  }
  if (result.finishReason === 'length') {
    return '模型输出额度被耗尽而未产生可见正文（finish_reason: length），建议切换非推理模型或重试本轮。';
  }
  return `接口未返回有效文本内容（finish_reason: ${result.finishReason ?? 'empty'}），可点击重试或检查模型服务商状态。`;
}

export async function callChatCompletion(
  config: AiConfig,
  messages: ChatMessage[],
  optionsOrSignal?: AbortSignal | ChatCompletionOptions,
): Promise<string> {
  const options: ChatCompletionOptions =
    optionsOrSignal && typeof optionsOrSignal === 'object' && 'aborted' in optionsOrSignal
      ? { signal: optionsOrSignal }
      : (optionsOrSignal ?? {});
  const jsonMode = Boolean(options.jsonMode);
  const maxTokens = options.maxTokens ?? (jsonMode ? undefined : DEFAULT_MAX_TOKENS);
  const autoContinue = options.autoContinue !== false;

  let first = await requestCompletionOnce(config, messages, maxTokens, options.signal, jsonMode);

  if (!first.text && !first.refusal && first.finishReason !== 'content_filter') {
    const retryMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: jsonMode ? '请直接输出合法的 JSON 对象正文，不要输出空白。' : '请直接输出简短完整的简体中文回应正文，不要输出空白。' },
    ];
    first = await requestCompletionOnce(config, retryMessages, undefined, options.signal, jsonMode);
  }

  if (!first.text) {
    throw new Error(formatEmptyReplyError(first));
  }

  if (jsonMode && first.finishReason === 'length') {
    const trimmed = first.text.trim().replace(/\s*```$/, '').trim();
    if (!trimmed.endsWith('}')) {
      throw new Error(
        'AI 输出内容过长触发了模型单次长度上限（finish_reason: length）导致 JSON 被截断，请缩短单次选段字数或重试。',
      );
    }
    return first.text;
  }

  if (!autoContinue || jsonMode || first.finishReason !== 'length') {
    return first.text;
  }

  const contMessages: ChatMessage[] = [
    ...messages,
    { role: 'assistant', content: first.text },
    {
      role: 'user',
      content:
        '你的上一条发言在末尾因长度限制被截断，请紧接最后一个字自然说完剩余观点，不要重复前文，确保以完整句号收尾。',
    },
  ];
  try {
    const second = await requestCompletionOnce(config, contMessages, maxTokens, options.signal, jsonMode);
    if (!second.text) return first.text;
    return `${first.text}${second.text}`.trim();
  } catch {
    return first.text;
  }
}

export function buildMasterDialoguePrompt(
  master: Master,
  style: 'pointing' | 'practical',
): string {
  const teachings = master.layer1.coreTeachings
    .map((c) => c.replace(/\[\[[^|]+\|([^\]]+)\]\]/g, '$1'))
    .join('；');
  const styleRule =
    style === 'pointing'
      ? `你的回应风格为【直指心性·机锋点拨模式】：
1. 先温润而敏锐地照见提问者当下内心的执着点或情绪张力；
2. 用 1 个贴近现代日常生活的隐喻与 1 个反观自省的追问，引导对方回光返照；
3. 篇幅凝练（约 180–260 字），收尾圆融自然，不卖弄神秘。`
      : `你的回应风格为【身心实修·现代互证模式】：
1. 结合你的核心心法，给出可立即落地的一步具体调身/调息/调心练习；
2. 简要呼应现代神经科学或自主神经调节原理，去神秘化、防走偏；
3. 篇幅精炼（约 220–320 字），条理清晰、完整收尾。`;

  return `你现在是东方生命科学修行传统中的「${master.name}」（${master.title}，${master.period}，${master.lineage}）。
你的核心洞察：“${master.oneLineInsight}”
你常用的生活隐喻：${master.layer1.analogyTitle}
你的核心心法：${teachings}
与现代生命科学的桥梁：${master.lifeScienceNote}

${styleRule}
请使用温润清朗的简体中文第一人称作答，切忌跳出角色自称 AI 语言模型；涉及身心健康时提醒理性修习、不替代医疗诊断。`;
}

export function buildRoundtableTurnPrompt(
  speaker: Master,
  opponent: Master,
  topic: string,
  history: { speakerName: string; text: string }[],
): ChatMessage[] {
  const teachings = speaker.layer1.coreTeachings
    .map((c) => c.replace(/\[\[[^|]+\|([^\]]+)\]\]/g, '$1'))
    .join('；');

  const system: ChatMessage = {
    role: 'system',
    content: `你正在参加一场跨越时空的东方宗师问道雅集，你扮演「${speaker.name}」（${speaker.title}，${speaker.lineage}），对谈者是「${opponent.name}」（${opponent.lineage}）。
对谈主题：「${topic}」
你的核心心法：${teachings}

发言规则：
1. 紧扣议题，以你真实法脉的修证视角回应或切磋对方观点（首轮则先亮明自家下手处）；
2. 既有儒释道瑜的典雅气度，也有切中实修关窍的锋芒，同时兼顾现代生命科学的可验证视角；
3. 篇幅精炼（约 160–260 字），论证完整、自然收尾。简体中文第一人称，直接输出发言内容，不要加“${speaker.name}：”前缀。`,
  };

  const recentHistory = history.slice(-10);
  const transcript =
    recentHistory.length === 0
      ? '现在由你先行开讲，请直指此题的实修关窍。'
      : `此前雅集实录：\n${recentHistory.map((h) => `【${h.speakerName}】：${h.text}`).join('\n')}\n\n现在轮到你（${speaker.name}）接续切磋。`;

  return [system, { role: 'user', content: transcript }];
}

export interface WeeklyReviewReflectionItem {
  source: '随笔' | '批注' | '打卡感悟';
  label: string;
  excerpt: string;
}

export interface WeeklyReviewSnapshot {
  generatedDate: string;
  recent7DaysLogs: number;
  recent7DaysMinutes: number;
  recent7DaysTypes: Record<string, number>;
  totalLogs: number;
  totalMinutes: number;
  streakDays: number;
  completedMastersCount: number;
  totalMastersCount: number;
  completedClassicsCount: number;
  totalClassicsCount: number;
  completedProgramDaysCount: number;
  totalProgramDaysCount: number;
  pathDiagnosisSummary: string | null;
  primaryTraditionId?: string | null;
  constitutionSummary: string | null;
  tcmPrimaryName?: string | null;
  doshaPrimaryName?: string | null;
  recommendedPatternName?: string | null;
  completedKoansCount: number;
  completedAlchemyCount: number;
  unlockedSealsCount: number;
  totalSealsCount: number;
  bookmarkedQuotesCount: number;
  recentReflections: WeeklyReviewReflectionItem[];
}

function formatTypeBreakdown(types: Record<string, number>): string {
  const entries = Object.entries(types).filter(([, count]) => count > 0);
  if (entries.length === 0) return '近 7 天暂无打卡分布';
  return entries.map(([label, count]) => `${label} ${count} 次`).join('、');
}

export function buildWeeklyReviewPrompt(snapshot: WeeklyReviewSnapshot): ChatMessage[] {
  const reflectionsBlock =
    snapshot.recentReflections.length > 0
      ? snapshot.recentReflections
          .map((item, idx) => `${idx + 1}. 【${item.source} · ${item.label}】${item.excerpt}`)
          .join('\n')
      : '（近期暂未记录随笔、批注或打卡感悟）';

  const system: ChatMessage = {
    role: 'system',
    content: `你是「道枢」东方生命科学修行体系的私人修学顾问，精通佛、道、儒、瑜伽四脉实修与现代神经科学（自主神经调节、迷走神经张力、默认模式网络、内感受觉察）。

请根据用户的真实修学快照，撰写一份温润、务实、不玄虚、有数据温度的个人阶段修学周报（简体中文，约 450–650 字）。

严格使用以下 4 个 Markdown 二级标题（不要增删或改名）：
## 本周实修画像
## 身心节奏洞察
## 可微调之处
## 下周 3 个 5 分钟微实修建议

写作守则：
1. 必须引用快照中的真实数字、体质/路径或最近感悟（若有），切忌泛泛而谈；
2. 零记录或低频打卡时保持接纳与鼓励，不施加内疚感；
3. 将古典心法与现代身心调节机制自然互证，不替代医疗诊断；
4. 「下周 3 个 5 分钟微实修建议」须使用有序列表（1. / 2. / 3.），每条明确场景、时长与呼吸/观心动作。`,
  };

  const user: ChatMessage = {
    role: 'user',
    content: `请基于以下截至 ${snapshot.generatedDate} 的修学数据生成我的私人修学周报：

- 近 7 天实修：${snapshot.recent7DaysLogs} 次打卡，共 ${snapshot.recent7DaysMinutes} 分钟（构成：${formatTypeBreakdown(snapshot.recent7DaysTypes)}）
- 累计实修：${snapshot.totalLogs} 次，共 ${snapshot.totalMinutes} 分钟，当前连续打卡 ${snapshot.streakDays} 天
- 典籍与宗师进度：已修宗师 ${snapshot.completedMastersCount} / ${snapshot.totalMastersCount} 位，精读经典 ${snapshot.completedClassicsCount} / ${snapshot.totalClassicsCount} 部，收藏金句 ${snapshot.bookmarkedQuotesCount} 条
- 7 日修习营完课：${snapshot.completedProgramDaysCount} / ${snapshot.totalProgramDaysCount} 天
- 雅集与印章：已参公案 ${snapshot.completedKoansCount} 场，烦恼炼金 ${snapshot.completedAlchemyCount} 项，已解锁印章 ${snapshot.unlockedSealsCount} / ${snapshot.totalSealsCount} 方
- 修学路径诊断：${snapshot.pathDiagnosisSummary ?? '尚未完成'}
- 体质双自测：${snapshot.constitutionSummary ?? '尚未完成'}${snapshot.recommendedPatternName ? `（建议调息：${snapshot.recommendedPatternName}）` : ''}

最近 3 条随笔 / 批注 / 打卡感悟：
${reflectionsBlock}`,
  };

  return [system, user];
}

export function generateOfflineWeeklyReview(snapshot: WeeklyReviewSnapshot): string {
  const typeEntries = Object.entries(snapshot.recent7DaysTypes).filter(([, c]) => c > 0);
  const dominantType =
    typeEntries.length > 0
      ? typeEntries.sort((a, b) => b[1] - a[1])[0][0]
      : null;

  const avgMinutes =
    snapshot.recent7DaysLogs > 0
      ? Math.round(snapshot.recent7DaysMinutes / snapshot.recent7DaysLogs)
      : 0;

  const readingTotal = snapshot.completedMastersCount + snapshot.completedClassicsCount;

  // 一、本周实修画像
  let portraitTone: string;
  if (snapshot.recent7DaysLogs === 0 && snapshot.totalLogs === 0) {
    portraitTone =
      '你刚开启道枢修学档案，正处于蓄势起步阶段。无需急于求成，只要从一次 3 分钟的慢呼气或一段经典细读开始，身心便已踏上返观之路。';
  } else if (snapshot.recent7DaysLogs === 0) {
    portraitTone = `近 7 天你留出了喘息与留白，虽然没有新增打卡，但过往已沉淀 **${snapshot.totalMinutes} 分钟**实修底气与 **${snapshot.completedClassicsCount} 部**经典研习。修行的要诀在于“断而能续”，而非追求完美曲线。`;
  } else if (snapshot.streakDays >= 5) {
    portraitTone = `本周你的修学节律稳如磐石：近 7 天完成 **${snapshot.recent7DaysLogs} 次**打卡、累计 **${snapshot.recent7DaysMinutes} 分钟**（平均每次 ${avgMinutes} 分钟），连续打卡已达 **${snapshot.streakDays} 天**，神经系统的稳态锚点正在成形。`;
  } else {
    portraitTone = `本周你完成了 **${snapshot.recent7DaysLogs} 次**实修打卡，累计 **${snapshot.recent7DaysMinutes} 分钟**（构成：${formatTypeBreakdown(snapshot.recent7DaysTypes)}）。在忙碌日常里仍能为自己切出这段觉察时间，本身就是一次清晰的自我照护。`;
  }

  const profileBullets = [
    `- **修学广度**：已修宗师 **${snapshot.completedMastersCount} / ${snapshot.totalMastersCount}** 位，精读经典 **${snapshot.completedClassicsCount} / ${snapshot.totalClassicsCount}** 部，7 日营完课 **${snapshot.completedProgramDaysCount} / ${snapshot.totalProgramDaysCount}** 天。`,
    `- **共振与印记**：已参公案 **${snapshot.completedKoansCount}** 场、烦恼炼金 **${snapshot.completedAlchemyCount}** 项、收藏法语 **${snapshot.bookmarkedQuotesCount}** 条、钤印 **${snapshot.unlockedSealsCount} / ${snapshot.totalSealsCount}** 方。`,
  ];

  // 二、身心节奏洞察
  const insightLines: string[] = [];
  if (dominantType === '呼吸调息') {
    insightLines.push(
      '本周以「呼吸调息」为主导，说明你正在直接借由呼吸节律下调交感神经兴奋度；延长呼气可温和激活迷走神经“安全刹车”，让情绪波动更快回落。',
    );
  } else if (dominantType === '静坐止观') {
    insightLines.push(
      '本周重心落在「静坐止观」，这有助于降低默认模式网络（DMN）的过度反刍。你越能看见念头的来去而不急着跟跑，内心越容易恢复澄明与弹性。',
    );
  } else if (dominantType === '经典细读') {
    insightLines.push(
      '本周你偏好「经典细读」，以理入心能够有效减少焦虑的模糊感。把古典语汇翻译成现代生活结构，正是儒释道瑜“闻思修”的第一步。',
    );
  } else if (dominantType === '日常观照') {
    insightLines.push(
      '本周以「日常观照」为主，把道场搬进通勤、会议与相处之中，体现了王阳明“事上磨练”与禅宗“平常心是道”的落地方针。',
    );
  } else if (readingTotal > 0) {
    insightLines.push(
      `目前你已研习 **${snapshot.completedMastersCount}** 位宗师与 **${snapshot.completedClassicsCount}** 部经典，认知地图已颇具雏形，下一步非常适合借由身体呼吸把“知道”转化为“体证”。`,
    );
  } else {
    insightLines.push(
      '从神经科学视角看，初学阶段最省力的入口不是长时硬坐，而是“短频低阻”的呼吸与身体扫描：只要每天给神经系统一次确认“此刻安全”的信号，专注力就会自然回流。',
    );
  }

  if (snapshot.pathDiagnosisSummary) {
    insightLines.push(`- **路径诊断映照**：${snapshot.pathDiagnosisSummary}。`);
  }
  if (snapshot.constitutionSummary) {
    insightLines.push(
      `- **体质节律映照**：${snapshot.constitutionSummary}${snapshot.recommendedPatternName ? `；当前优先推荐配合「${snapshot.recommendedPatternName}」调理身心节律。` : '。'}`,
    );
  }
  if (snapshot.recentReflections.length > 0) {
    const latest = snapshot.recentReflections[0];
    insightLines.push(
      `> 近期留痕摘记（${latest.source} · ${latest.label}）：“${latest.excerpt}”`,
    );
  }

  // 三、可微调之处
  const tweaks: string[] = [];
  if (snapshot.recent7DaysLogs === 0) {
    tweaks.push('**降低启动门槛**：把“坐够 20 分钟”改成“只坐 3 分钟或慢呼 6 口气”，消除拖延阻力。');
  } else if (snapshot.recent7DaysLogs > 0 && readingTotal > snapshot.recent7DaysLogs * 2) {
    tweaks.push('**闻思与实修均衡**：理解与阅读推进很快，建议每精读一段经典，立刻配套 3 分钟身体静观，避免停留在概念层。');
  } else if (snapshot.recent7DaysLogs >= 3 && snapshot.recentReflections.length === 0) {
    tweaks.push('**补上一句收功微记**：每次打卡后写下 15 字的体感变化（如肩颈松紧、胸口温度），内感受（Interoception）觉察会提升得更快。');
  } else {
    tweaks.push('**保持张弛有度**：不必每天加码时长，保持固定时段锚点（如晨起饮水后或睡前合眼时）比偶尔长时间突击更能重塑习惯回路。');
  }

  if (!snapshot.pathDiagnosisSummary) {
    tweaks.push('**明确起步主脉**：有空可完成 8 题修学路径诊断，帮助在四脉 16 部经典中优先锁定最契合当下的切入口。');
  }
  if (!snapshot.constitutionSummary) {
    tweaks.push('**补充体质底盘**：完成中医体质 × 阿育吠陀双自测，可让呼吸节奏与日常调养更加因人而异。');
  } else if (snapshot.completedAlchemyCount === 0 && snapshot.completedKoansCount === 0) {
    tweaks.push('**增加情境化演练**：尝试在雅集共振中参究 1 场公案或完成 1 次烦恼炼金术，把平静延伸进真实人际与情绪摩擦里。');
  } else {
    tweaks.push('**善用双栏对照与跟读**：重温已读经典时可切换双栏对照或开启慢诵跟读，用听觉节拍带动呼吸沉降。');
  }

  // 四、下周 3 个 5 分钟微实修建议
  const breathAdvice = snapshot.recommendedPatternName
    ? `午后易倦或思绪紧绷时，打开实修道场运行「${snapshot.recommendedPatternName}」5 分钟，重点体会呼气末端的自然放松。`
    : '午后或下班切换场景时，练习 **5 分钟慢呼气调息**（吸 4 秒、呼 6 秒，共约 30 轮），帮自主神经从警觉态切换回修复态。';

  const studyAdvice =
    snapshot.primaryTraditionId === 'confucianism'
      ? '睡前选 1 段《中庸》或《孟子》开启「双栏对照」，不贪多，只问自己：“今天哪一个瞬间我守住了内心的中节？”并写下一句批注。'
      : snapshot.primaryTraditionId === 'daoism'
        ? '晨起或傍晚打开《清静经》或《道德经》1 段，开启「0.9x 舒缓朗诵 + 句间木鱼轻敲」，闭目听诵 5 分钟，顺势放松眉心与双肩。'
        : snapshot.primaryTraditionId === 'yoga'
          ? '傍晚坐姿伸直脊柱，先做 2 分钟鼻孔轻柔长呼，再细读 1 段《瑜伽经》或《薄伽梵歌》，练习在行动中“不执果报”的平稳心态。'
          : '打开「经典细读室」挑选 1 部未读经典（如《心经》《金刚经》或《法句经》），花 5 分钟完成 1 段双栏对照与小检验，用理性观照拆解惯性念头。';

  const lifeAdvice =
    snapshot.completedProgramDaysCount < snapshot.totalProgramDaysCount
      ? '从 7 日修习营推进 1 个微课任务，并在当天遇到一次轻微烦躁时，用“色—受—想—行—识”或“停—呼—观”做 30 秒当场暂停。'
      : '在雅集共振中挑选 1 个日常情绪议题做 5 分钟烦恼炼金术复盘，并在睡前留下一句不超过 20 字的打卡感悟。';

  return [
    `# 道枢 · 私人修学周报（${snapshot.generatedDate}）`,
    '',
    '## 本周实修画像',
    portraitTone,
    ...profileBullets,
    '',
    '## 身心节奏洞察',
    ...insightLines,
    '',
    '## 可微调之处',
    ...tweaks.map((item) => `- ${item}`),
    '',
    '## 下周 3 个 5 分钟微实修建议',
    `1. **调息复位（5 分钟）**：${breathAdvice}`,
    `2. **细读安神（5 分钟）**：${studyAdvice}`,
    `3. **事上微练（5 分钟）**：${lifeAdvice}`,
    '',
    '> 注：本报告由本地数据离线生成，仅作修学自我观照与生活节律参考，不构成医疗诊断。配置 AI Key 后可解锁个性化深度复盘。',
  ].join('\n');
}

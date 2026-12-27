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
    models: ['deepseek-chat', 'deepseek-reasoner'],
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
}

const DEFAULT_MAX_TOKENS = 8192;

interface CompletionResult {
  text: string;
  finishReason: string | null;
  refusal: string | null;
  hasReasoningOnly: boolean;
}

function isGeminiOfficial25(baseUrl: string, model: string): boolean {
  return (
    baseUrl.toLowerCase().includes('generativelanguage.googleapis.com') &&
    /gemini-2\.5/i.test(model)
  );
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
): Promise<CompletionResult> {
  const base = config.baseUrl.trim().replace(/\/+$/, '');
  const apiKey = config.apiKey.trim();
  const model = config.model.trim();
  if (!base || !apiKey) {
    throw new Error('尚未配置 API Key 或接口地址，请点击右上角「AI 配置」。');
  }

  const useGemini25Tuning = isGeminiOfficial25(base, model);
  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.75,
  };
  if (useGemini25Tuning) {
    body.reasoning_effort = 'low';
  } else if (typeof maxTokens === 'number') {
    body.max_tokens = maxTokens;
  }

  let { res, rawData } = await fetchJsonWithBody(base, apiKey, body, signal);

  // 部分中转网关不支持 reasoning_effort，遇到 400 自动去除重试一次
  if (!res.ok && res.status === 400 && 'reasoning_effort' in body) {
    const fallbackBody = { ...body };
    delete fallbackBody.reasoning_effort;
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
  const maxTokens = options.maxTokens ?? DEFAULT_MAX_TOKENS;
  const autoContinue = options.autoContinue !== false;

  let first = await requestCompletionOnce(config, messages, maxTokens, options.signal);

  if (!first.text && !first.refusal && first.finishReason !== 'content_filter') {
    const retryMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: '请直接输出简短完整的简体中文回应正文，不要输出空白。' },
    ];
    first = await requestCompletionOnce(config, retryMessages, undefined, options.signal);
  }

  if (!first.text) {
    throw new Error(formatEmptyReplyError(first));
  }

  if (!autoContinue || first.finishReason !== 'length') {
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
    const second = await requestCompletionOnce(config, contMessages, maxTokens, options.signal);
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

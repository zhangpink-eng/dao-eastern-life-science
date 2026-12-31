import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpenText,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mic,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  evaluatePracticeSandbox,
  PRACTICE_SANDBOX_CASES,
  PRACTICE_SANDBOX_MAP,
  type NodeState,
} from '../../data/practiceSandbox';
import { getClassicLinksForSandbox } from '../../data/classicPracticeLinks';
import { naturalAudio } from '../../services/naturalAudio';
import { callChatCompletion, isAiConfigured, loadAiConfig, type AiConfig } from '../../services/aiClient';
import { AiConfigModal } from '../ai/AiConfigModal';

const NODE_STYLE: Record<
  NodeState,
  { fill: string; stroke: string; badge: string; label: string }
> = {
  balanced: {
    fill: 'var(--bg-surface)',
    stroke: 'var(--accent-jade)',
    badge: 'var(--accent-jade)',
    label: '平稳',
  },
  strained: {
    fill: 'color-mix(in srgb, var(--accent-amber) 14%, var(--bg-surface))',
    stroke: 'var(--accent-amber)',
    badge: 'var(--accent-amber)',
    label: '受牵',
  },
  imbalanced: {
    fill: 'color-mix(in srgb, var(--accent-cinnabar) 16%, var(--bg-surface))',
    stroke: 'var(--accent-cinnabar)',
    badge: 'var(--accent-cinnabar)',
    label: '失衡',
  },
  rescued: {
    fill: 'color-mix(in srgb, var(--accent-indigo) 14%, var(--bg-surface))',
    stroke: 'var(--accent-indigo)',
    badge: 'var(--accent-indigo)',
    label: '已纠偏',
  },
};

export const PracticeSandbox: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string>(() => {
    const param = searchParams.get('case');
    if (param && param in PRACTICE_SANDBOX_MAP) return param;
    return PRACTICE_SANDBOX_CASES[0].id;
  });

  const [activeTraps, setActiveTraps] = useState<string[]>(() => {
    const param = searchParams.get('case');
    const first = param && param in PRACTICE_SANDBOX_MAP
      ? PRACTICE_SANDBOX_MAP[param]
      : PRACTICE_SANDBOX_CASES[0];
    return first.traps[0] ? [first.traps[0].id] : [];
  });
  const [appliedRemedies, setAppliedRemedies] = useState<string[]>([]);

  // Optional BYOK AI self-check
  const [aiConfig, setAiConfig] = useState<AiConfig>(loadAiConfig);
  const [configOpen, setConfigOpen] = useState(false);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const activeCase = PRACTICE_SANDBOX_MAP[selectedId] ?? PRACTICE_SANDBOX_CASES[0];

  const evaluation = useMemo(
    () => evaluatePracticeSandbox(activeCase, activeTraps, appliedRemedies),
    [activeCase, activeTraps, appliedRemedies],
  );

  const linkedClassics = useMemo(
    () => getClassicLinksForSandbox(activeCase.id),
    [activeCase.id],
  );

  const handleSelectCase = (id: string) => {
    const target = PRACTICE_SANDBOX_MAP[id];
    if (!target) return;
    naturalAudio.stopNarration();
    setSelectedId(id);
    setActiveTraps(target.traps[0] ? [target.traps[0].id] : []);
    setAppliedRemedies([]);
    setAiReply(null);
    setAiError(null);
  };

  const toggleTrap = (id: string) => {
    setActiveTraps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleRemedy = (id: string) => {
    setAppliedRemedies((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleAiDiagnose = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = aiQuestion.trim();
    if (!q || aiLoading) return;
    if (!isAiConfigured(aiConfig)) {
      setConfigOpen(true);
      return;
    }
    setAiLoading(true);
    setAiError(null);
    setAiReply(null);
    try {
      const prompt = `你是一位兼具佛道儒瑜伽正统心法与现代呼吸/神经科学素养的修学顾问。
当前排雷场景：《${activeCase.title}》（核心误区：${activeCase.coreMistake}）。
学习者自述遇到的实修困惑：${q}
请用温和、平实、去神秘化的中文给出：
1. 可能的火候偏差原因（1-2句）
2. 一条立刻可操作的温柔纠偏动作（1-2句）
3. 适用边界与安全提醒（1句，如有眩晕/心悸/创伤闪回须暂停并寻求专业帮助）。
总字数控制在 220 字以内。`;
      const res = await callChatCompletion(aiConfig, [
        { role: 'system', content: '你是一名严谨温和的东方生命科学修学教练，拒绝神棍话术与夸大疗效。' },
        { role: 'user', content: prompt },
      ]);
      setAiReply(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : '诊断请求失败，请检查 AI 接口配置。');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <section className="space-y-6" aria-label="实修排雷与火候诊断沙盒">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cinnabar)]">
            <ShieldAlert className="h-4 w-4" /> 实修排雷与火候诊断沙盒 · 8 大经典偏差拓扑
          </div>
          <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            先懂雷区与边界，再谈精进与火候
          </h2>
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)]">
            点击触发常见偏差节点，观察「身 · 息 · 心」的级联失衡；再施加佛道儒瑜伽与现代科学对治药方，并看清每味药方的副作用边界。
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTraps([]);
            setAppliedRemedies([]);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> 归零复盘
        </button>
      </div>

      {/* Case Switcher */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {PRACTICE_SANDBOX_CASES.map((c) => {
          const active = c.id === activeCase.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleSelectCase(c.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                active
                  ? 'border-[var(--accent-cinnabar)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))] shadow-xs'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="text-[10px] font-semibold text-[var(--text-muted)]">
                {c.traditionLabel}
              </div>
              <div className="mt-1 font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                {c.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Sandbox Workbench */}
      <div className="card-editorial space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                {activeCase.title}
              </h3>
              <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                {activeCase.traditionLabel}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeCase.summary}
            </p>
            <p className="text-xs font-medium text-[var(--accent-cinnabar)]">
              核心误区：{activeCase.coreMistake}
            </p>
          </div>

          <div className="subtle-surface flex shrink-0 items-center gap-4 rounded-2xl px-4 py-3 text-center">
            <div>
              <div className="text-[10px] text-[var(--text-muted)]">当前平衡度</div>
              <div
                className="font-mono text-2xl font-bold tabular-nums"
                style={{
                  color:
                    evaluation.healthScore >= 80
                      ? 'var(--accent-jade)'
                      : evaluation.healthScore >= 50
                        ? 'var(--accent-amber)'
                        : 'var(--accent-cinnabar)',
                }}
              >
                {evaluation.healthScore}
              </div>
            </div>
            <div className="h-8 w-px bg-[var(--border-color)]" />
            <div className="space-y-0.5 text-left text-[11px]">
              <div className="text-[var(--accent-cinnabar)]">
                失衡节点：{evaluation.activeImbalancedCount}
              </div>
              <div className="text-[var(--accent-indigo)]">
                已纠偏：{evaluation.rescuedCount}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive SVG Topology Graph */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/80 p-3 sm:p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
            <span>因果连锁拓扑图（实时不动点传播）</span>
            <div className="flex flex-wrap gap-3">
              {(['balanced', 'strained', 'imbalanced', 'rescued'] as NodeState[]).map((st) => (
                <span key={st} className="inline-flex items-center gap-1">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: NODE_STYLE[st].badge }}
                  />
                  {NODE_STYLE[st].label}
                </span>
              ))}
            </div>
          </div>

          <svg
            viewBox="0 0 760 360"
            className="h-auto w-full"
            aria-label={`${activeCase.title}因果拓扑图`}
          >
            <defs>
              <marker
                id="sb-arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--border-strong)" />
              </marker>
              <marker
                id="sb-arrow-bad"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-cinnabar)" />
              </marker>
            </defs>

            {activeCase.edges.map((edge) => {
              const fromNode = activeCase.nodes.find((n) => n.id === edge.from);
              const toNode = activeCase.nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const isHot =
                evaluation.nodeStates[edge.from] === 'imbalanced' &&
                (evaluation.nodeStates[edge.to] === 'imbalanced' ||
                  evaluation.nodeStates[edge.to] === 'strained');
              const dx = toNode.x - fromNode.x;
              const dy = toNode.y - fromNode.y;
              const len = Math.max(1, Math.hypot(dx, dy));
              const padStart = 58;
              const padEnd = 62;
              const x1 = fromNode.x + (dx / len) * padStart;
              const y1 = fromNode.y + (dy / len) * Math.min(30, padStart * 0.65);
              const x2 = toNode.x - (dx / len) * padEnd;
              const y2 = toNode.y - (dy / len) * Math.min(30, padEnd * 0.65);
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2 - 6;

              return (
                <g key={`${edge.from}-${edge.to}`}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isHot ? 'var(--accent-cinnabar)' : 'var(--border-strong)'}
                    strokeWidth={isHot ? 2.4 : 1.5}
                    strokeDasharray={isHot ? undefined : '4 3'}
                    markerEnd={isHot ? 'url(#sb-arrow-bad)' : 'url(#sb-arrow-muted)'}
                  />
                  <text
                    x={mx}
                    y={my}
                    textAnchor="middle"
                    fontSize={10}
                    fill={isHot ? 'var(--accent-cinnabar)' : 'var(--text-muted)'}
                  >
                    {edge.relation}
                  </text>
                </g>
              );
            })}

            {activeCase.nodes.map((node) => {
              const st = evaluation.nodeStates[node.id] ?? 'balanced';
              const style = NODE_STYLE[st];
              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  <rect
                    x={-68}
                    y={-28}
                    width={136}
                    height={56}
                    rx={14}
                    fill={style.fill}
                    stroke={style.stroke}
                    strokeWidth={st === 'balanced' ? 1.6 : 2.4}
                  />
                  <text
                    y={-5}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={700}
                    fill="var(--text-primary)"
                  >
                    {node.label}
                  </text>
                  <text
                    y={14}
                    textAnchor="middle"
                    fontSize={10}
                    fill="var(--text-muted)"
                  >
                    {node.role} · {style.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Traps & Remedies Controls */}
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Triggers */}
          <div className="space-y-3">
            <h4 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-cinnabar)]">
              <AlertTriangle className="h-4 w-4" /> 第一步：点击触发常见火候雷区
            </h4>
            <div className="space-y-2.5">
              {activeCase.traps.map((trap) => {
                const active = activeTraps.includes(trap.id);
                return (
                  <button
                    key={trap.id}
                    type="button"
                    onClick={() => toggleTrap(trap.id)}
                    className={`w-full rounded-2xl border p-3.5 text-left text-xs transition ${
                      active
                        ? 'border-[var(--accent-cinnabar)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_10%,var(--bg-surface))]'
                        : 'border-[var(--border-color)] bg-[var(--bg-page)] hover:border-[var(--accent-cinnabar)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold text-[var(--text-primary)]">
                      <span>{trap.title}</span>
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{
                        backgroundColor: active ? 'var(--accent-cinnabar)' : 'var(--bg-subtle)',
                        color: active ? '#fff' : 'var(--text-muted)',
                      }}>
                        {active ? '已触发' : '点击触发'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{trap.shortDesc}</p>
                    <p className="mt-1 text-[10px] text-[var(--text-muted)]">典型征兆：{trap.symptomNote}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Remedies */}
          <div className="space-y-3">
            <h4 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--accent-indigo)]">
              <ShieldCheck className="h-4 w-4" /> 第二步：施加传统心法与科学对治药方
            </h4>
            <div className="space-y-2.5">
              {activeCase.remedies.map((rem) => {
                const applied = appliedRemedies.includes(rem.id);
                return (
                  <div
                    key={rem.id}
                    className={`rounded-2xl border p-3.5 text-xs transition ${
                      applied
                        ? 'border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_9%,var(--bg-surface))]'
                        : 'border-[var(--border-color)] bg-[var(--bg-page)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-[var(--text-primary)]">{rem.title}</span>
                        <span className="ml-2 text-[10px] text-[var(--text-muted)]">{rem.source}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            void naturalAudio.speak(`sb_rem::${rem.id}`, rem.spokenTip, {
                              cadence: 'meditative',
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-[10px] text-[var(--accent-amber)] hover:border-[var(--accent-amber)]"
                          title="自然人声朗读纠偏口诀"
                        >
                          <Mic className="h-3 w-3" /> 听口诀
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleRemedy(rem.id)}
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-semibold transition ${
                            applied
                              ? 'bg-[var(--accent-indigo)] text-white'
                              : 'border border-[var(--accent-indigo)]/50 text-[var(--accent-indigo)] hover:bg-[color-mix(in_srgb,var(--accent-indigo)_10%,transparent)]'
                          }`}
                        >
                          {applied ? '已施方' : '施加药方'}
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      <strong>纠偏机制：</strong>{rem.mechanism}
                    </p>
                    <p className="mt-1 rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1.5 text-[10px] leading-relaxed text-[var(--accent-amber)]">
                      <strong>副作用与适用边界：</strong>{rem.sideEffectOrBoundary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Feedback & Self Check */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="subtle-surface space-y-1.5 rounded-2xl p-4 text-xs">
            <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
              <Stethoscope className="h-3.5 w-3.5 text-[var(--accent-jade)]" />
              一秒火候自查问题
            </div>
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {activeCase.selfCheckQuestion}
            </p>
            {linkedClassics.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] text-[var(--text-muted)]">回到原典校对：</span>
                {linkedClassics.map((c) => (
                  <Link
                    key={c.classicId}
                    to={`/reader/${c.classicId}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-jade)] hover:border-[var(--accent-jade)]"
                  >
                    <BookOpenText className="h-3 w-3" />《{c.title}》
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="subtle-surface space-y-2 rounded-2xl p-4 text-xs">
            {evaluation.activeWarnings.length > 0 ? (
              <div className="space-y-1 text-[var(--accent-cinnabar)]">
                <div className="font-semibold">当前未解失衡提醒：</div>
                {evaluation.activeWarnings.map((w) => (
                  <p key={w} className="text-[11px] leading-relaxed">• {w}</p>
                ))}
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-jade)]">
                <CheckCircle2 className="h-4 w-4" />
                当前身心拓扑平衡，无级联失衡警报。
              </div>
            )}
            {evaluation.activeTradeoffs.length > 0 && (
              <div className="space-y-0.5 border-t border-[var(--border-color)] pt-2 text-[10px] text-[var(--text-muted)]">
                {evaluation.activeTradeoffs.map((t) => (
                  <p key={t}>· {t}</p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Optional BYOK AI Self-Diagnosis */}
        <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)]/60 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
              可选 BYOK AI 火候自诊（输入你自己的具体卡点）
            </div>
            <button
              type="button"
              onClick={() => setConfigOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-medium text-[var(--text-secondary)] hover:border-[var(--accent-jade)]"
            >
              <KeyRound className="h-3 w-3" />
              {isAiConfigured(aiConfig) ? `已配置 · ${aiConfig.model}` : '配置 AI 密钥'}
            </button>
          </div>
          <form onSubmit={(e) => void handleAiDiagnose(e)} className="flex flex-wrap gap-2">
            <input
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="例如：每次静坐 10 分钟后眉心发紧、晚上反而睡不着，怎么办？"
              className="min-w-[220px] flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-jade)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-jade)] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {aiLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              请求火候建议
            </button>
          </form>
          {aiError && <p className="text-[11px] text-[var(--accent-cinnabar)]">{aiError}</p>}
          {aiReply && (
            <div className="rounded-xl border border-[var(--accent-jade)]/35 bg-[var(--bg-surface)] p-3 text-xs leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">
              {aiReply}
            </div>
          )}
        </div>
      </div>

      <AiConfigModal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        config={aiConfig}
        onSave={setAiConfig}
      />
    </section>
  );
};

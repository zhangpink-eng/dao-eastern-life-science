import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronRight,
  KeyRound,
  MessageSquareQuote,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  Volume2,
} from 'lucide-react';
import { naturalAudio } from '../services/naturalAudio';
import { DIALOGUE_SCRIPTS } from '../data/dialogues';
import { MASTER_MAP, MASTERS } from '../data/masters';
import { TRADITION_MAP } from '../data/traditions';
import {
  buildMasterDialoguePrompt,
  buildRoundtableTurnPrompt,
  callChatCompletion,
  isAiConfigured,
  loadAiConfig,
  type AiConfig,
} from '../services/aiClient';
import { AiConfigModal } from '../components/ai/AiConfigModal';

interface LiveMessage {
  id: string;
  role: 'user' | 'master';
  speakerName: string;
  traditionId?: string;
  text: string;
}

export const DialoguePage: React.FC = () => {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<'scripts' | 'live'>('scripts');

  // 离线圆桌剧本状态
  const [scriptId, setScriptId] = useState<string>(
    () => params.get('script') || DIALOGUE_SCRIPTS[0]?.id || '',
  );
  const [revealedTurns, setRevealedTurns] = useState<number>(2);

  // BYOK 实时问答 / 圆桌状态
  const [aiConfig, setAiConfig] = useState<AiConfig>(loadAiConfig);
  const [configOpen, setConfigOpen] = useState(false);
  const [liveSubMode, setLiveSubMode] = useState<'single' | 'roundtable'>('single');
  const [style, setStyle] = useState<'pointing' | 'practical'>('practical');
  const [selectedMasterIds, setSelectedMasterIds] = useState<string[]>(() =>
    MASTERS.slice(0, 2).map((m) => m.id),
  );
  const [userInput, setUserInput] = useState('');
  const [messages, setMessages] = useState<LiveMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeScript = useMemo(
    () => DIALOGUE_SCRIPTS.find((s) => s.id === scriptId) ?? DIALOGUE_SCRIPTS[0],
    [scriptId],
  );

  const toggleMasterSelect = (mid: string) => {
    setSelectedMasterIds((prev) => {
      if (liveSubMode === 'single') return [mid];
      if (prev.includes(mid)) {
        if (prev.length <= 2) return prev;
        return prev.filter((id) => id !== mid);
      }
      if (prev.length >= 4) return prev;
      return [...prev, mid];
    });
  };

  const handleSendLive = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const topic = userInput.trim();
    if (!topic || loading) return;

    if (!isAiConfigured(aiConfig)) {
      setConfigOpen(true);
      return;
    }

    const activeIds =
      selectedMasterIds.length > 0
        ? selectedMasterIds.filter((id) => Boolean(MASTER_MAP[id]))
        : MASTERS.slice(0, liveSubMode === 'single' ? 1 : 2).map((m) => m.id);

    if (activeIds.length === 0) {
      setError('当前暂无可选宗师，请稍后重试。');
      return;
    }

    setError(null);
    setLoading(true);
    setUserInput('');

    const userMsg: LiveMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      speakerName: '求问者',
      text: topic,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);

    try {
      if (liveSubMode === 'single') {
        const master = MASTER_MAP[activeIds[0]];
        const systemPrompt = buildMasterDialoguePrompt(master, style);
        const reply = await callChatCompletion(aiConfig, [
          { role: 'system', content: systemPrompt },
          ...nextHistory.slice(-8).map((m) => ({
            role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
            content: m.text,
          })),
        ]);
        setMessages((prev) => [
          ...prev,
          {
            id: `m_${Date.now()}`,
            role: 'master',
            speakerName: master.name,
            traditionId: master.traditionId,
            text: reply,
          },
        ]);
      } else {
        const participants = activeIds.map((id) => MASTER_MAP[id]).filter(Boolean);
        const roundtableLog: Array<{ speakerName: string; text: string }> = [];
        for (let i = 0; i < participants.length; i += 1) {
          const speaker = participants[i];
          const opponent = participants[(i + 1) % participants.length];
          const promptMsgs = buildRoundtableTurnPrompt(speaker, opponent, topic, roundtableLog);
          const reply = await callChatCompletion(aiConfig, promptMsgs);
          roundtableLog.push({ speakerName: speaker.name, text: reply });
          setMessages((prev) => [
            ...prev,
            {
              id: `rt_${Date.now()}_${i}`,
              role: 'master',
              speakerName: speaker.name,
              traditionId: speaker.traditionId,
              text: reply,
            },
          ]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '请求失败，请检查网络或 API 配置。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cinnabar)]">
            <MessageSquareQuote className="h-4 w-4" /> 问道广场 · 跨时空对话
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            宗师圆桌剧本与实时请益
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            可离线逐轮研读跨脉络经典交锋，亦可配置个人 API 与 1–4 位宗师围绕你的真实困惑实时对谈。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfigOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
        >
          <KeyRound className="h-3.5 w-3.5" />
          {isAiConfigured(aiConfig) ? `已配置 · ${aiConfig.model}` : '配置 BYOK AI'}
        </button>
      </header>

      {/* 模式切换 */}
      <div className="inline-flex rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1.5 text-xs font-semibold sm:text-sm">
        <button
          type="button"
          onClick={() => setMode('scripts')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 transition ${
            mode === 'scripts'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Play className="h-3.5 w-3.5" /> 离线圆桌剧本（{DIALOGUE_SCRIPTS.length}）
        </button>
        <button
          type="button"
          onClick={() => setMode('live')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 transition ${
            mode === 'live'
              ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" /> BYOK 实时问道
        </button>
      </div>

      {/* 离线剧本模式 */}
      {mode === 'scripts' && (
        <>
          {DIALOGUE_SCRIPTS.length === 0 ? (
            <div className="card-editorial rounded-3xl p-10 text-center text-sm text-[var(--text-muted)]">
              离线圆桌剧本正在编排中，请稍后刷新或切换至 BYOK 实时问道。
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[270px_1fr] lg:items-start">
              <aside className="space-y-2">
                {DIALOGUE_SCRIPTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setScriptId(s.id);
                      setRevealedTurns(2);
                    }}
                    className={`card-editorial w-full rounded-2xl p-4 text-left transition ${
                      s.id === activeScript?.id
                        ? 'border-[var(--accent-cinnabar)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))]'
                        : 'hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                      {s.title}
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11px] text-[var(--text-muted)]">
                      {s.subtitle}
                    </div>
                  </button>
                ))}
              </aside>

              {activeScript && (
                <section className="card-editorial space-y-5 rounded-3xl p-6 sm:p-8">
                  <div className="border-b border-[var(--border-color)] pb-4">
                    <div className="text-xs font-semibold text-[var(--accent-cinnabar)]">
                      主题：{activeScript.topic}
                    </div>
                    <h2 className="font-serif-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
                      {activeScript.title}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {activeScript.setting}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {activeScript.turns.slice(0, revealedTurns).map((turn, idx) => {
                      const accent =
                        turn.traditionId && TRADITION_MAP[turn.traditionId]
                          ? TRADITION_MAP[turn.traditionId].accentVar
                          : '--accent-indigo';
                      return (
                        <div
                          key={idx}
                          className="animate-fade-up rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] p-4 sm:p-5"
                          style={{ borderLeft: `4px solid var(${accent})` }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="font-serif-editorial text-sm font-bold"
                                style={{ color: `var(${accent})` }}
                              >
                                {turn.speakerName}
                              </span>
                              {turn.traditionId && TRADITION_MAP[turn.traditionId] && (
                                <span className="rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                                  {TRADITION_MAP[turn.traditionId].shortName}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                void naturalAudio.speak(
                                  `dialogue::${activeScript.id}::${idx}`,
                                  `${turn.speakerName}说：${turn.text}`,
                                  { cadence: 'dialogue' },
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] text-[var(--text-muted)] hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                              title="自然人声朗读"
                            >
                              <Volume2 className="h-3 w-3" /> 朗读
                            </button>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                            {turn.text}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                    <div className="flex gap-2">
                      {revealedTurns < activeScript.turns.length && (
                        <>
                          <button
                            type="button"
                            onClick={() => setRevealedTurns((n) => Math.min(activeScript.turns.length, n + 1))}
                            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-cinnabar)] px-4 py-2 text-xs font-semibold text-white"
                          >
                            播放下一轮 <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setRevealedTurns(activeScript.turns.length)}
                            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)]"
                          >
                            全部展开
                          </button>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setRevealedTurns(1)}
                      className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> 从头播放
                    </button>
                  </div>

                  {revealedTurns >= activeScript.turns.length && (
                    <div className="rounded-2xl border border-[var(--accent-jade)]/35 bg-[color-mix(in_srgb,var(--accent-jade)_8%,var(--bg-surface))] p-4 text-xs leading-relaxed text-[var(--text-primary)]">
                      <strong className="text-[var(--accent-jade)]">雅集收束：</strong>
                      {activeScript.takeaway}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </>
      )}

      {/* BYOK 实时问道模式 */}
      {mode === 'live' && (
        <section className="card-editorial space-y-5 rounded-3xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setLiveSubMode('single');
                  setSelectedMasterIds((prev) => (prev[0] ? [prev[0]] : MASTERS[0] ? [MASTERS[0].id] : []));
                }}
                className={`rounded-xl px-3.5 py-1.5 transition ${
                  liveSubMode === 'single'
                    ? 'bg-[var(--accent-jade)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                单师请益
              </button>
              <button
                type="button"
                onClick={() => {
                  setLiveSubMode('roundtable');
                  setSelectedMasterIds((prev) =>
                    prev.length >= 2 ? prev.slice(0, 4) : MASTERS.slice(0, 3).map((m) => m.id),
                  );
                }}
                className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 transition ${
                  liveSubMode === 'roundtable'
                    ? 'bg-[var(--accent-indigo)] text-white'
                    : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Users className="h-3.5 w-3.5" /> 跨脉圆桌（2–4 位）
              </button>
            </div>

            {liveSubMode === 'single' && (
              <div className="flex gap-1.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => setStyle('practical')}
                  className={`rounded-lg border px-2.5 py-1 font-medium ${
                    style === 'practical'
                      ? 'border-[var(--accent-jade)] text-[var(--accent-jade)]'
                      : 'border-[var(--border-color)] text-[var(--text-muted)]'
                  }`}
                >
                  身心实修模式
                </button>
                <button
                  type="button"
                  onClick={() => setStyle('pointing')}
                  className={`rounded-lg border px-2.5 py-1 font-medium ${
                    style === 'pointing'
                      ? 'border-[var(--accent-amber)] text-[var(--accent-amber)]'
                      : 'border-[var(--border-color)] text-[var(--text-muted)]'
                  }`}
                >
                  直指心性模式
                </button>
              </div>
            )}
          </div>

          {/* 宗师选择器 */}
          <div className="space-y-2">
            <div className="text-[11px] font-semibold text-[var(--text-muted)]">
              {liveSubMode === 'single' ? '选择 1 位请益宗师：' : '选择 2–4 位圆桌宗师：'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MASTERS.map((m) => {
                const picked = selectedMasterIds.includes(m.id);
                const accent = TRADITION_MAP[m.traditionId]?.accentVar ?? '--accent-jade';
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMasterSelect(m.id)}
                    className="rounded-full border px-3 py-1 text-xs font-medium transition"
                    style={{
                      borderColor: picked ? `var(${accent})` : 'var(--border-color)',
                      backgroundColor: picked
                        ? `color-mix(in srgb, var(${accent}) 15%, var(--bg-surface))`
                        : 'var(--bg-page)',
                      color: picked ? `var(${accent})` : 'var(--text-secondary)',
                    }}
                  >
                    {picked ? '✓ ' : ''}
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 对话流 */}
          <div className="subtle-surface max-h-[52vh] min-h-[220px] space-y-3 overflow-y-auto rounded-2xl p-4">
            {messages.length === 0 ? (
              <div className="flex h-44 flex-col items-center justify-center gap-2 text-center text-xs text-[var(--text-muted)]">
                <MessageSquareQuote className="h-6 w-6 opacity-50" />
                <p>输入你眼前的困惑（例如：总是反刍工作失误、睡前停不下思绪、如何在关系中保持觉知…）</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                const accent =
                  msg.traditionId && TRADITION_MAP[msg.traditionId as keyof typeof TRADITION_MAP]
                    ? TRADITION_MAP[msg.traditionId as keyof typeof TRADITION_MAP].accentVar
                    : '--accent-indigo';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-2xl p-3.5 text-sm leading-relaxed ${
                      isUser
                        ? 'ml-auto max-w-[85%] bg-[var(--accent-jade)] text-white'
                        : 'mr-auto max-w-[92%] border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                    }`}
                    style={!isUser ? { borderLeft: `3px solid var(${accent})` } : undefined}
                  >
                    {!isUser && (
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span
                          className="font-serif-editorial text-xs font-bold"
                          style={{ color: `var(${accent})` }}
                        >
                          {msg.speakerName}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            void naturalAudio.speak(
                              `live::${msg.id}`,
                              `${msg.speakerName}答：${msg.text}`,
                              { cadence: 'dialogue' },
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-page)] px-2 py-0.5 text-[10px] text-[var(--text-muted)] hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                          title="自然人声朗读"
                        >
                          <Volume2 className="h-3 w-3" /> 朗读
                        </button>
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">{msg.text}</div>
                  </div>
                );
              })
            )}
            {loading && (
              <div className="text-xs text-[var(--text-muted)]">
                正在静候宗师开示…
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-xl border border-[var(--accent-cinnabar)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_10%,var(--bg-surface))] p-3 text-xs text-[var(--accent-cinnabar)]">
              {error}
            </div>
          )}

          <form onSubmit={handleSendLive} className="flex gap-2">
            <input
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder={
                liveSubMode === 'single'
                  ? '向宗师提出你的问题或当下情绪困扰…'
                  : '抛出一个圆桌议题（如：情绪来袭时该接纳还是转化？）…'
              }
              className="flex-1 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-page)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-jade)] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !userInput.trim()}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[var(--accent-jade)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-92 disabled:opacity-50"
            >
              <Send className="h-4 w-4" /> 发送
            </button>
          </form>
        </section>
      )}

      <AiConfigModal
        open={configOpen}
        config={aiConfig}
        onClose={() => setConfigOpen(false)}
        onSave={setAiConfig}
      />
    </div>
  );
};

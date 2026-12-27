import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Brain, GitCompareArrows, Sparkles } from 'lucide-react';
import { COMPARISON_PRESETS } from '../data/comparisons';
import { TRADITION_MAP, TRADITIONS } from '../data/traditions';
import type { TraditionId } from '../types/cultivation';

const ALL_IDS: TraditionId[] = ['buddhism', 'daoism', 'confucianism', 'yoga'];

export const ComparePage: React.FC = () => {
  const [presetId, setPresetId] = useState<string>(() => COMPARISON_PRESETS[0]?.id ?? '');
  const [selectedTraditions, setSelectedTraditions] = useState<TraditionId[]>(() =>
    COMPARISON_PRESETS[0]?.traditions?.length ? COMPARISON_PRESETS[0].traditions : ALL_IDS,
  );

  const activePreset = useMemo(
    () => COMPARISON_PRESETS.find((p) => p.id === presetId) ?? COMPARISON_PRESETS[0],
    [presetId],
  );

  const handleSelectPreset = (id: string) => {
    setPresetId(id);
    const found = COMPARISON_PRESETS.find((p) => p.id === id);
    if (found?.traditions?.length) {
      setSelectedTraditions(found.traditions);
    }
  };

  const toggleTradition = (tid: TraditionId) => {
    setSelectedTraditions((prev) => {
      if (prev.includes(tid)) {
        if (prev.length <= 2) return prev; // Keep at least 2 traditions for meaningful comparison
        return prev.filter((x) => x !== tid);
      }
      return [...prev, tid];
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
          <GitCompareArrows className="h-4 w-4" /> 跨脉络实证对比器
        </div>
        <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          佛 · 道 · 儒 · 瑜伽横向对照
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          同一套身心困惑，四大东方传统如何下刀？一键切换预设议题，并可自由筛选 2–4 个脉络同台对照。
        </p>
      </header>

      {COMPARISON_PRESETS.length === 0 ? (
        <div className="card-editorial rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          对比预设数据正在加载中，请稍后再试。
        </div>
      ) : (
        <>
          {/* 预设主题切换 */}
          <div className="flex flex-wrap gap-2">
            {COMPARISON_PRESETS.map((preset) => {
              const active = preset.id === activePreset?.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'border-[var(--accent-indigo)] bg-[color-mix(in_srgb,var(--accent-indigo)_14%,var(--bg-surface))] text-[var(--accent-indigo)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {preset.title}
                </button>
              );
            })}
          </div>

          {activePreset && (
            <section className="card-editorial animate-fade-up space-y-6 rounded-3xl p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-5">
                <div className="max-w-3xl space-y-1.5">
                  <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
                    {activePreset.title}
                  </h2>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">
                    {activePreset.subtitle}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[var(--bg-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)]">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" /> 核心追问：
                    {activePreset.question}
                  </p>
                </div>

                {/* 自由勾选 2-4 脉络 */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    参与对照脉络（2–4 项）
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TRADITIONS.map((t) => {
                      const on = selectedTraditions.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTradition(t.id)}
                          className="rounded-full border px-3 py-1 text-xs font-semibold transition"
                          style={{
                            borderColor: on ? `var(${t.accentVar})` : 'var(--border-color)',
                            backgroundColor: on
                              ? `color-mix(in srgb, var(${t.accentVar}) 14%, var(--bg-surface))`
                              : 'var(--bg-page)',
                            color: on ? `var(${t.accentVar})` : 'var(--text-muted)',
                          }}
                        >
                          {on ? '✓ ' : '+ '}
                          {t.shortName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 桌面表格 / 移动卡片 */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs leading-relaxed">
                  <thead>
                    <tr className="border-b border-[var(--border-color)]">
                      <th className="w-36 py-3 pr-4 font-semibold text-[var(--text-muted)]">
                        对照维度
                      </th>
                      {selectedTraditions.map((tid) => {
                        const tr = TRADITION_MAP[tid];
                        return (
                          <th key={tid} className="px-3 py-3 font-bold">
                            <Link
                              to={`/tradition/${tid}`}
                              className="font-serif-editorial inline-flex items-center gap-1.5 text-sm hover:underline"
                              style={{ color: `var(${tr?.accentVar ?? '--accent-jade'})` }}
                            >
                              {tr?.name ?? tid}
                            </Link>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {activePreset.dimensions.map((dim) => (
                      <tr key={dim.dimension} className="align-top">
                        <td className="py-4 pr-4 font-semibold text-[var(--text-primary)]">
                          {dim.dimension}
                        </td>
                        {selectedTraditions.map((tid) => (
                          <td key={tid} className="px-3 py-4 text-[var(--text-secondary)]">
                            {dim.values[tid] || '—'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 移动端堆叠卡片 */}
              <div className="grid items-start gap-4 md:hidden">
                {activePreset.dimensions.map((dim) => (
                  <div key={dim.dimension} className="subtle-surface space-y-2.5 rounded-2xl p-4">
                    <div className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                      {dim.dimension}
                    </div>
                    <div className="space-y-2">
                      {selectedTraditions.map((tid) => {
                        const tr = TRADITION_MAP[tid];
                        return (
                          <div
                            key={tid}
                            className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-xs leading-relaxed"
                            style={{ borderLeft: `3px solid var(${tr?.accentVar ?? '--accent-jade'})` }}
                          >
                            <div
                              className="font-semibold"
                              style={{ color: `var(${tr?.accentVar ?? '--accent-jade'})` }}
                            >
                              {tr?.name ?? tid}
                            </div>
                            <p className="mt-1 text-[var(--text-secondary)]">
                              {dim.values[tid] || '—'}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* 现代生命科学综合洞见 */}
              <div className="rounded-2xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-indigo)_8%,var(--bg-surface))] p-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
                  <Brain className="h-4 w-4" /> 现代生命科学综合洞见
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-primary)]">
                  {activePreset.synthesis}
                </p>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

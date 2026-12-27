import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Layers } from 'lucide-react';
import {
  FLAGSHIP_MODEL_LIST,
  FLAGSHIP_MODEL_META,
  FlagshipDiagramRenderer,
} from '../components/diagrams/FlagshipDiagramRenderer';
import { MASTERS } from '../data/masters';
import { TRADITION_MAP } from '../data/traditions';
import type { FlagshipModelId } from '../types/cultivation';

export const ModelsPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const paramId = params.get('id') as FlagshipModelId | null;
  const activeId: FlagshipModelId =
    paramId && paramId in FLAGSHIP_MODEL_META ? paramId : 'eight-consciousnesses';

  const activeMeta = FLAGSHIP_MODEL_META[activeId];

  const linkedMasters = useMemo(
    () => MASTERS.filter((m) => m.flagshipModelId === activeId),
    [activeId],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
          <Layers className="h-4 w-4" /> 互动图谱博物馆
        </div>
        <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          东方生命科学六大旗舰图谱
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          将古典心识结构、经络运行、良知秩序、瑜伽脉轮与现代神经科学闭环化作可点击探索的交互矢量模型，适配浅色宣纸与深色墨玉双主题。
        </p>
      </header>

      {/* 标签栏 */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {FLAGSHIP_MODEL_LIST.map((m) => {
          const selected = m.id === activeId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setParams({ id: m.id })}
              className="card-editorial rounded-2xl p-3 text-left transition"
              style={{
                borderColor: selected ? `var(${m.accentVar})` : 'var(--border-color)',
                backgroundColor: selected
                  ? `color-mix(in srgb, var(${m.accentVar}) 11%, var(--bg-surface))`
                  : 'var(--bg-surface)',
              }}
            >
              <div
                className="font-serif-editorial text-sm font-bold"
                style={{ color: selected ? `var(${m.accentVar})` : 'var(--text-primary)' }}
              >
                {m.shortTitle}
              </div>
              <div className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
                {m.traditionId === 'science'
                  ? '生命科学'
                  : TRADITION_MAP[m.traditionId]?.shortName}
              </div>
            </button>
          );
        })}
      </div>

      {/* 主画布 */}
      <section
        className="card-editorial animate-fade-up space-y-6 rounded-3xl p-6 sm:p-8"
        style={{ borderTop: `4px solid var(${activeMeta.accentVar})` }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-color)] pb-4">
          <div className="max-w-2xl space-y-1">
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              {activeMeta.title}
            </h2>
            <p className="text-xs font-medium" style={{ color: `var(${activeMeta.accentVar})` }}>
              {activeMeta.subtitle}
            </p>
            <p className="pt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {activeMeta.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {activeMeta.traditionId !== 'science' && (
              <Link
                to={`/tradition/${activeMeta.traditionId}`}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                前往{TRADITION_MAP[activeMeta.traditionId]?.shortName}脉络 <ArrowRight className="h-3 w-3" />
              </Link>
            )}
            {linkedMasters.map((m) => (
              <Link
                key={m.id}
                to={`/master/${m.id}`}
                className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: `var(${activeMeta.accentVar})` }}
              >
                {m.name}精讲 <ArrowRight className="h-3 w-3" />
              </Link>
            ))}
          </div>
        </div>

        <FlagshipDiagramRenderer modelId={activeId} />
      </section>
    </div>
  );
};

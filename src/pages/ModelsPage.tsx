import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Compass, GitBranch, Layers, Network, Scan } from 'lucide-react';
import {
  FLAGSHIP_MODEL_LIST,
  FLAGSHIP_MODEL_META,
  FlagshipDiagramRenderer,
} from '../components/diagrams/FlagshipDiagramRenderer';
import { LineageNetworkDiagram } from '../components/diagrams/LineageNetworkDiagram';
import { BodySystemsAnatomyDiagram } from '../components/diagrams/BodySystemsAnatomyDiagram';
import { IchingDynamicsLab } from '../components/diagrams/IchingDynamicsLab';
import { ConceptStarMap } from '../components/diagrams/ConceptStarMap';
import { MASTERS } from '../data/masters';
import { TRADITION_MAP } from '../data/traditions';
import type { FlagshipModelId } from '../types/cultivation';

type MuseumView = 'models' | 'lineage' | 'anatomy' | 'iching' | 'starmap';

const MUSEUM_HALLS: {
  id: MuseumView;
  title: string;
  subtitle: string;
  accentVar: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'models',
    title: '六大旗舰机制模型',
    subtitle: '八识 · 周天 · 良知 · 八支 · 五层 · 神经闭环',
    accentVar: '--accent-indigo',
    icon: Layers,
  },
  {
    id: 'lineage',
    title: '四脉道统合流图',
    subtitle: '五代 × 四脉 × 24 位宗师与五大跨脉枢纽',
    accentVar: '--accent-amber',
    icon: GitBranch,
  },
  {
    id: 'anatomy',
    title: '经络·脉轮·神经解剖图',
    subtitle: '三套人体体系独立叠加与 8 大关键区互证',
    accentVar: '--accent-jade',
    icon: Scan,
  },
  {
    id: 'iching',
    title: '易经处境与八卦模型',
    subtitle: '去占卜化 · 八卦身心环与十大动力学重卦',
    accentVar: '--accent-cinnabar',
    icon: Compass,
  },
  {
    id: 'starmap',
    title: '全站概念星图',
    subtitle: '60 术语 × 24 宗师 × 16 经典 × 6 大模型关联漫游',
    accentVar: '--accent-lotus',
    icon: Network,
  },
];

export const ModelsPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const rawView = params.get('view');
  const activeView: MuseumView =
    rawView === 'lineage' ||
    rawView === 'anatomy' ||
    rawView === 'iching' ||
    rawView === 'starmap'
      ? rawView
      : 'models';

  const paramId = params.get('id') as FlagshipModelId | null;
  const activeId: FlagshipModelId =
    paramId && paramId in FLAGSHIP_MODEL_META ? paramId : 'eight-consciousnesses';

  const activeMeta = FLAGSHIP_MODEL_META[activeId];

  const linkedMasters = useMemo(
    () => MASTERS.filter((m) => m.flagshipModelId === activeId),
    [activeId],
  );

  const switchView = (view: MuseumView) => {
    if (view === 'models') {
      setParams({ view: 'models', id: activeId });
    } else {
      setParams({ view });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
          <Layers className="h-4 w-4" /> 互动图谱博物馆 · V2.0
        </div>
        <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
          东方生命科学五大互动图谱馆
        </h1>
        <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
          将古典心识结构、经络运行、良知秩序、历史法脉合流、现代神经解剖、易经处境动力学与全站概念关联星图化作可点击探索的交互矢量模型，适配浅色宣纸与深色墨玉双主题。
        </p>
      </header>

      {/* 五大图谱馆区切换 */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {MUSEUM_HALLS.map((hall) => {
          const Icon = hall.icon;
          const selected = activeView === hall.id;
          return (
            <button
              key={hall.id}
              type="button"
              onClick={() => switchView(hall.id)}
              className="card-editorial flex items-start gap-3 rounded-2xl p-4 text-left transition"
              style={{
                borderColor: selected ? `var(${hall.accentVar})` : 'var(--border-color)',
                backgroundColor: selected
                  ? `color-mix(in srgb, var(${hall.accentVar}) 10%, var(--bg-surface))`
                  : 'var(--bg-surface)',
              }}
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: `color-mix(in srgb, var(${hall.accentVar}) 15%, transparent)`,
                  color: `var(${hall.accentVar})`,
                }}
              >
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div className="min-w-0">
                <div
                  className="font-serif-editorial text-base font-bold"
                  style={{ color: selected ? `var(${hall.accentVar})` : 'var(--text-primary)' }}
                >
                  {hall.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {hall.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {activeView === 'models' && (
        <>
          {/* 六大旗舰模型标签栏 */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {FLAGSHIP_MODEL_LIST.map((m) => {
              const selected = m.id === activeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setParams({ view: 'models', id: m.id })}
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
        </>
      )}

      {activeView === 'lineage' && (
        <section
          className="card-editorial animate-fade-up space-y-5 rounded-3xl p-6 sm:p-8"
          style={{ borderTop: '4px solid var(--accent-amber)' }}
        >
          <div className="max-w-3xl space-y-1 border-b border-[var(--border-color)] pb-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              四脉道统演进与跨脉合流网络
            </h2>
            <p className="text-xs font-medium text-[var(--accent-amber)]">
              五个历史时代 × 佛道儒瑜伽四条泳道 × 24 位宗师
            </p>
            <p className="pt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              不再孤立看待单一传统：实线描绘脉内师承，虚线揭示佛道交涉、儒释道合流与近现代瑜伽身心整合的真实思想脉络。
            </p>
          </div>
          <LineageNetworkDiagram />
        </section>
      )}

      {activeView === 'anatomy' && (
        <section
          className="card-editorial animate-fade-up space-y-5 rounded-3xl p-6 sm:p-8"
          style={{ borderTop: '4px solid var(--accent-jade)' }}
        >
          <div className="max-w-3xl space-y-1 border-b border-[var(--border-color)] pb-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              经络 · 脉轮 · 神经解剖同屏互证图
            </h2>
            <p className="text-xs font-medium text-[var(--accent-jade)]">
              三套独立可叠加图层 × 8 大身心关键区对照
            </p>
            <p className="pt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              将中医任督穴位、瑜伽三脉七轮与现代迷走神经/交感链/肠脑轴叠放在同一人体中轴上，去神秘化地看清古今语言如何指向同一套生命调节系统。
            </p>
          </div>
          <BodySystemsAnatomyDiagram />
        </section>
      )}

      {activeView === 'iching' && (
        <div className="animate-fade-up">
          <IchingDynamicsLab />
        </div>
      )}

      {activeView === 'starmap' && (
        <section
          className="card-editorial animate-fade-up space-y-5 rounded-3xl p-6 sm:p-8"
          style={{ borderTop: '4px solid var(--accent-lotus)' }}
        >
          <div className="max-w-3xl space-y-1 border-b border-[var(--border-color)] pb-4">
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              全站概念星图与跨模块关联漫游
            </h2>
            <p className="text-xs font-medium text-[var(--accent-lotus)]">
              60 术语 × 24 宗师 × 16 经典 × 6 大模型同心星轨辐射网络
            </p>
            <p className="pt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              动态索引全站真实数据，任意搜索或点选热门枢纽即可将其居中展开两层关联星轨；点击外环节点即可逐站漫游，打通术语、宗师、原典与旗舰图谱之间的隐秘脉络。
            </p>
          </div>
          <ConceptStarMap />
        </section>
      )}
    </div>
  );
};

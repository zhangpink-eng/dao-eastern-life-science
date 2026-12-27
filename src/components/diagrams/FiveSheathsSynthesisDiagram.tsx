import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface LayerMapping {
  id: string;
  order: number;
  title: string;
  color: string;
  radius: number;
  yoga: string;
  buddhism: string;
  daoism: string;
  confucianism: string;
  science: string;
  practice: string;
}

const LAYERS: LayerMapping[] = [
  {
    id: 'physical',
    order: 1,
    title: '第一层 · 粗身与行住坐卧',
    color: 'var(--accent-cinnabar)',
    radius: 176,
    yoga: '食物鞘（Annamaya Kośa）',
    buddhism: '色蕴（Rūpa）',
    daoism: '精（形体与肾精基底）',
    confucianism: '物 / 身（礼仪与身体力行）',
    science: '骨骼肌、内脏、睡眠与炎症/代谢稳态',
    practice: '先调身：规整作息、松肩展胸、温和站桩或瑜伽体式。',
  },
  {
    id: 'energy',
    order: 2,
    title: '第二层 · 呼吸与能量节律',
    color: 'var(--accent-jade)',
    radius: 142,
    yoga: '生气鞘（Prāṇamaya Kośa）',
    buddhism: '行/受微细气感与出入息',
    daoism: '气（元气、经络与呼吸）',
    confucianism: '浩然之气与志气相调',
    science: '心肺耦合、呼吸窦性心律不齐（RSA）、自主神经平衡',
    practice: '再调息：延长呼气至 6–8 秒，直接安抚迷走神经。',
  },
  {
    id: 'emotion',
    order: 3,
    title: '第三层 · 情绪与念头之流',
    color: 'var(--accent-amber)',
    radius: 108,
    yoga: '意念鞘（Manomaya Kośa）',
    buddhism: '受蕴 + 想蕴（苦乐感受与概念标签）',
    daoism: '识神（思虑、欲望与情绪）',
    confucianism: '意（诚意与情之未发/已发）',
    science: '边缘系统、杏仁核威胁反应、默认模式网络（DMN）叙事',
    practice: '次调心：练习念头标注，区分「发生了什么」与「我脑补了什么」。',
  },
  {
    id: 'wisdom',
    order: 4,
    title: '第四层 · 观照与理性觉知',
    color: 'var(--accent-indigo)',
    radius: 74,
    yoga: '智慧鞘（Vijñānamaya Kośa）',
    buddhism: '行蕴澄明 + 妙观察智 / 觉照',
    daoism: '元神初显（虚静明察）',
    confucianism: '知（致良知、明德）',
    science: '前额叶执行控制、元认知（Metacognition）、内感受觉察',
    practice: '开觉照：在刺激与反应之间留出三秒缓冲空间，清醒选择回应。',
  },
  {
    id: 'bliss',
    order: 5,
    title: '第五层 · 整全本性与安宁',
    color: 'var(--accent-lotus)',
    radius: 40,
    yoga: '极乐鞘（Ānandamaya Kośa）',
    buddhism: '如来藏 / 明心见性 / 无住寂静',
    daoism: '神 / 虚无自然 / 道体',
    confucianism: '心体（仁体、万物一体）',
    science: '低自我参照网络静默、深层安全感与超越性敬畏体验',
    practice: '归日常：不执着奇特高峰体验，以平常心、慈悲心融入生活。',
  },
];

export const FiveSheathsSynthesisDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('energy');
  const active = LAYERS.find((l) => l.id === selectedId) ?? LAYERS[1];

  return (
    <div className="space-y-5">
      <div className="text-xs text-[var(--text-muted)]">
        点击任意同心圆层，横向贯通瑜伽五鞘、佛家五蕴、道家精气神、儒家身心意知物与现代生命科学
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <div className="subtle-surface flex items-center justify-center rounded-2xl p-4 sm:p-6">
          <svg
            viewBox="0 0 400 400"
            className="h-auto w-full max-w-[375px] select-none"
            role="img"
            aria-label="五层身心统合交互对照图"
          >
            {LAYERS.map((layer) => {
              const isSelected = layer.id === selectedId;
              return (
                <g
                  key={layer.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(layer.id)}
                >
                  <circle
                    cx="200"
                    cy="200"
                    r={layer.radius}
                    fill={
                      isSelected
                        ? `color-mix(in srgb, ${layer.color} 22%, var(--bg-surface))`
                        : `color-mix(in srgb, ${layer.color} 8%, var(--bg-surface))`
                    }
                    stroke={layer.color}
                    strokeWidth={isSelected ? 3 : 1.5}
                    className="transition-all duration-200"
                  />
                  {layer.order < 5 ? (
                    <text
                      x="200"
                      y={200 - layer.radius + 20}
                      textAnchor="middle"
                      fill={isSelected ? layer.color : 'var(--text-secondary)'}
                      fontSize={isSelected ? '12' : '11'}
                      fontWeight={isSelected ? '700' : '500'}
                    >
                      {layer.title.split('·')[1]?.trim()}
                    </text>
                  ) : (
                    <text
                      x="200"
                      y="204"
                      textAnchor="middle"
                      fill={isSelected ? layer.color : 'var(--text-primary)'}
                      fontSize="11.5"
                      fontWeight="700"
                    >
                      本性
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {LAYERS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setSelectedId(l.id)}
                className="rounded-full border px-2.5 py-1 text-xs font-medium transition"
                style={{
                  borderColor: selectedId === l.id ? l.color : 'var(--border-color)',
                  backgroundColor:
                    selectedId === l.id
                      ? `color-mix(in srgb, ${l.color} 14%, var(--bg-surface))`
                      : 'var(--bg-surface)',
                  color: selectedId === l.id ? l.color : 'var(--text-secondary)',
                }}
              >
                {l.order}. {l.title.split('·')[1]?.trim()}
              </button>
            ))}
          </div>

          <div
            className="card-editorial space-y-3 rounded-2xl p-5"
            style={{ borderTop: `3px solid ${active.color}` }}
          >
            <h4 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
              <Layers className="h-4 w-4" style={{ color: active.color }} />
              {active.title}
            </h4>

            <div className="grid gap-2 text-xs sm:grid-cols-2">
              <div className="subtle-surface rounded-xl p-2.5">
                <div className="font-semibold text-[var(--accent-lotus)]">瑜伽五鞘</div>
                <div className="mt-1 text-[var(--text-primary)]">{active.yoga}</div>
              </div>
              <div className="subtle-surface rounded-xl p-2.5">
                <div className="font-semibold text-[var(--accent-amber)]">佛家五蕴</div>
                <div className="mt-1 text-[var(--text-primary)]">{active.buddhism}</div>
              </div>
              <div className="subtle-surface rounded-xl p-2.5">
                <div className="font-semibold text-[var(--accent-jade)]">道家精气神</div>
                <div className="mt-1 text-[var(--text-primary)]">{active.daoism}</div>
              </div>
              <div className="subtle-surface rounded-xl p-2.5">
                <div className="font-semibold text-[var(--accent-cinnabar)]">儒家身心意知物</div>
                <div className="mt-1 text-[var(--text-primary)]">{active.confucianism}</div>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-indigo)_8%,var(--bg-surface))] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-indigo)]">现代生命科学对应：</strong>
              {active.science}
            </div>

            <div className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">整合下手处：</strong>
              {active.practice}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

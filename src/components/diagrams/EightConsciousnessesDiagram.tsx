import React, { useState } from 'react';
import { Brain, Sparkles } from 'lucide-react';

interface ConsciousnessNode {
  id: string;
  label: string;
  shortLabel: string;
  sanskrit: string;
  transformedWisdom: string;
  wisdomDetail: string;
  role: string;
  neuroCorrelate: string;
  practiceKey: string;
  ringColor: string;
}

const NODES: ConsciousnessNode[] = [
  {
    id: 'five',
    label: '前五识（眼耳鼻舌身）',
    shortLabel: '前五识',
    sanskrit: 'Pañca-vijñāna',
    transformedWisdom: '成所作智',
    wisdomDetail: '摆脱惯性好恶渲染，如镜照物般清晰感知色声香味触，用于善巧利他。',
    role: '只负责当下直接的感官接收（现量），不加语言标签与价值判断，是觉察的原始窗口。',
    neuroCorrelate: '初级感觉皮层（V1 / A1 / S1）与丘脑感觉中继核，负责前语言期的原始感觉信号输入。',
    practiceKey: '练习「纯粹听闻」或「身体扫描」：只感知温度、压感与声波，在贴上「吵/舒服」标签前停留一秒。',
    ringColor: 'var(--accent-jade)',
  },
  {
    id: 'sixth',
    label: '第六意识（分别与思维）',
    shortLabel: '第六意识',
    sanskrit: 'Mano-vijñāna',
    transformedWisdom: '妙观察智',
    wisdomDetail: '保留清明洞察与分析能力，却不再陷入反刍、脑补与二元评判。',
    role: '汇总前五识信息，进行概念化、记忆检索、叙事建构、推理计划与梦境编织。',
    neuroCorrelate: '背外侧前额叶（DLPFC）、海马回与默认模式网络（DMN）中的自我叙事加工系统。',
    practiceKey: '练习「念起标注」：当思绪奔涌时轻标「计划」「担忧」「回忆」，把第六识从演员变为旁观者。',
    ringColor: 'var(--accent-indigo)',
  },
  {
    id: 'seventh',
    label: '第七末那识（恒审思量）',
    shortLabel: '末那识',
    sanskrit: 'Manas',
    transformedWisdom: '平等性智',
    wisdomDetail: '消融根深蒂固的「我执」防卫，体认自他身心同处一体生态而平等慈悲。',
    role: '在潜意识深处永不停歇地抓取第八识的见分执为「恒常不变的我」，伴随我痴、我见、我慢、我爱四烦恼。',
    neuroCorrelate: '内侧前额叶（mPFC）、前岛叶（Anterior Insula）与 salience 网络中的自我参照/威胁防御核心。',
    practiceKey: '遇到批评或被忽略时，感受胸腹微紧与「被冒犯的我」升起；问一句：「此刻正在防卫的是什么？」',
    ringColor: 'var(--accent-cinnabar)',
  },
  {
    id: 'eighth',
    label: '第八阿赖耶识（藏识）',
    shortLabel: '阿赖耶识',
    sanskrit: 'Ālaya-vijñāna',
    transformedWisdom: '大圆镜智',
    wisdomDetail: '潜意识积垢与染净种子彻底澄明，如大圆镜朗照万物而不留痕、不扭曲。',
    role: '一切经验、习气与业力「种子」的储藏库，既是生命连续性的底层载体，也是转染成净的根基。',
    neuroCorrelate: '长期突触可塑性、基底神经节程序性记忆、内感受预测模型与自主神经深层条件反射记忆。',
    practiceKey: '通过持续稳定的正念觉察与善行「熏习」新种子：每一次在冲动中多停三秒，都在改写底层神经通路。',
    ringColor: 'var(--accent-amber)',
  },
];

export const EightConsciousnessesDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('seventh');
  const [mode, setMode] = useState<'deluded' | 'wisdom'>('deluded');

  const active = NODES.find((n) => n.id === selectedId) ?? NODES[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[var(--text-muted)]">
          点击同心识层切换详解，可对比「妄染运转」与「转识成智」两种状态
        </div>
        <div className="inline-flex rounded-xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('deluded')}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              mode === 'deluded'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            识相运转（凡夫）
          </button>
          <button
            type="button"
            onClick={() => setMode('wisdom')}
            className={`rounded-lg px-3 py-1.5 font-medium transition ${
              mode === 'wisdom'
                ? 'bg-[var(--accent-amber)] text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            转识成智（觉照）
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="subtle-surface flex items-center justify-center rounded-2xl p-4 sm:p-6">
          <svg
            viewBox="0 0 420 420"
            className="h-auto w-full max-w-[390px] select-none"
            role="img"
            aria-label="唯识八识缘起与转识成智交互同心图"
          >
            <defs>
              <radialGradient id="alayaGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--accent-amber)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--accent-amber)" stopOpacity="0.03" />
              </radialGradient>
            </defs>

            {/* 第八识 外圈承载海洋 */}
            <circle
              cx="210"
              cy="210"
              r="182"
              fill={selectedId === 'eighth' ? 'url(#alayaGlow)' : 'color-mix(in srgb, var(--accent-amber) 7%, transparent)'}
              stroke="var(--accent-amber)"
              strokeWidth={selectedId === 'eighth' ? 3 : 1.5}
              strokeDasharray={mode === 'wisdom' ? undefined : '6 5'}
              className="cursor-pointer transition-all duration-300"
              onClick={() => setSelectedId('eighth')}
            />
            <text
              x="210"
              y="52"
              textAnchor="middle"
              fill="var(--accent-amber)"
              fontSize="13"
              fontWeight="700"
              className="cursor-pointer"
              onClick={() => setSelectedId('eighth')}
            >
              {mode === 'wisdom' ? '大圆镜智 · 清净藏' : '第八阿赖耶识 · 藏识'}
            </text>

            {/* 种子点缀 */}
            {[
              [82, 130], [338, 128], [76, 286], [344, 284], [140, 355], [282, 355],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={mode === 'wisdom' ? 3.5 : 4.5}
                fill={mode === 'wisdom' ? 'var(--accent-amber)' : 'var(--text-muted)'}
                opacity={mode === 'wisdom' ? 0.7 : 0.45}
              />
            ))}

            {/* 第七末那识 */}
            <circle
              cx="210"
              cy="210"
              r="130"
              fill={
                selectedId === 'seventh'
                  ? 'color-mix(in srgb, var(--accent-cinnabar) 16%, transparent)'
                  : 'color-mix(in srgb, var(--accent-cinnabar) 6%, transparent)'
              }
              stroke="var(--accent-cinnabar)"
              strokeWidth={selectedId === 'seventh' ? 3 : 1.5}
              className="cursor-pointer transition-all duration-300"
              onClick={() => setSelectedId('seventh')}
            />
            <text
              x="210"
              y="110"
              textAnchor="middle"
              fill="var(--accent-cinnabar)"
              fontSize="11.5"
              fontWeight="700"
              className="cursor-pointer"
              onClick={() => setSelectedId('seventh')}
            >
              {mode === 'wisdom' ? '平等性智 · 无我执' : '第七末那识 · 恒审我执'}
            </text>

            {/* 第六意识 */}
            <circle
              cx="210"
              cy="210"
              r="84"
              fill={
                selectedId === 'sixth'
                  ? 'color-mix(in srgb, var(--accent-indigo) 18%, transparent)'
                  : 'color-mix(in srgb, var(--accent-indigo) 7%, transparent)'
              }
              stroke="var(--accent-indigo)"
              strokeWidth={selectedId === 'sixth' ? 3 : 1.5}
              className="cursor-pointer transition-all duration-300"
              onClick={() => setSelectedId('sixth')}
            />
            <text
              x="210"
              y="150"
              textAnchor="middle"
              fill="var(--accent-indigo)"
              fontSize="12.5"
              fontWeight="700"
              className="cursor-pointer"
              onClick={() => setSelectedId('sixth')}
            >
              {mode === 'wisdom' ? '妙观察智' : '第六意识'}
            </text>

            {/* 前五识 中心感官 */}
            <circle
              cx="210"
              cy="210"
              r="42"
              fill={
                selectedId === 'five'
                  ? 'color-mix(in srgb, var(--accent-jade) 24%, var(--bg-surface))'
                  : 'var(--bg-surface)'
              }
              stroke="var(--accent-jade)"
              strokeWidth={selectedId === 'five' ? 3 : 1.8}
              className="cursor-pointer transition-all duration-300"
              onClick={() => setSelectedId('five')}
            />
            <text
              x="210"
              y="206"
              textAnchor="middle"
              fill="var(--accent-jade)"
              fontSize="12"
              fontWeight="700"
              className="cursor-pointer"
              onClick={() => setSelectedId('five')}
            >
              {mode === 'wisdom' ? '成所作智' : '前五识'}
            </text>
            <text
              x="210"
              y="224"
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="10"
              className="cursor-pointer"
              onClick={() => setSelectedId('five')}
            >
              眼耳鼻舌身
            </text>

            {/* 熏习与现行 双向指示 */}
            <line x1="210" y1="252" x2="210" y2="386" stroke="var(--border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
            <text x="210" y="398" textAnchor="middle" fill="var(--text-secondary)" fontSize="10.5">
              {mode === 'wisdom' ? '转依升华 · 觉照通透' : '种子生现行 · 现行熏种子'}
            </text>
          </svg>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {NODES.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                className="rounded-full border px-3 py-1 text-xs font-medium transition"
                style={{
                  borderColor: selectedId === n.id ? n.ringColor : 'var(--border-color)',
                  backgroundColor:
                    selectedId === n.id
                      ? `color-mix(in srgb, ${n.ringColor} 14%, var(--bg-surface))`
                      : 'var(--bg-surface)',
                  color: selectedId === n.id ? n.ringColor : 'var(--text-secondary)',
                }}
              >
                {n.shortLabel}
              </button>
            ))}
          </div>

          <div
            className="card-editorial space-y-3.5 rounded-2xl p-5"
            style={{ borderTop: `3px solid ${active.ringColor}` }}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h4 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  {active.label}
                </h4>
                <p className="text-xs italic text-[var(--text-muted)]">{active.sanskrit}</p>
              </div>
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, ${active.ringColor} 15%, transparent)`,
                  color: active.ringColor,
                }}
              >
                <Sparkles className="h-3 w-3" /> → {active.transformedWisdom}
              </span>
            </div>

            <div className="text-sm leading-relaxed text-[var(--text-primary)]">
              {mode === 'wisdom' ? active.wisdomDetail : active.role}
            </div>

            <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <div className="mb-1 inline-flex items-center gap-1.5 font-semibold text-[var(--accent-indigo)]">
                <Brain className="h-3.5 w-3.5" /> 现代脑与认知科学映射
              </div>
              <p>{active.neuroCorrelate}</p>
            </div>

            <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-jade)_7%,var(--bg-surface))] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--accent-jade)]">日常转识微练习：</span>
              {active.practiceKey}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Activity, Layers } from 'lucide-react';

interface ChakraNode {
  id: string;
  name: string;
  sanskrit: string;
  y: number;
  color: string;
  plexus: string;
  theme: string;
  practice: string;
}

const CHAKRAS: ChakraNode[] = [
  {
    id: 'sahasrara',
    name: '顶轮',
    sanskrit: 'Sahasrāra',
    y: 54,
    color: 'var(--accent-lotus)',
    plexus: '大脑皮层与默认模式网络（DMN）整合',
    theme: '整全觉知、消融孤立小我感',
    practice: '无对象默观与三摩地（Samādhi）',
  },
  {
    id: 'ajna',
    name: '眉心轮',
    sanskrit: 'Ājñā',
    y: 96,
    color: 'var(--accent-indigo)',
    plexus: '前额叶皮层 / 丘脑-松果体相关调节',
    theme: '清明洞见、元认知与专注力',
    practice: '禅那静虑（Dhyāna）与眉心轻观',
  },
  {
    id: 'vishuddha',
    name: '喉轮',
    sanskrit: 'Viśuddha',
    y: 146,
    color: '#3B7F9E',
    plexus: '颈部神经丛 / 迷走神经喉返支 / 甲状腺',
    theme: '真实表达、聆听与声波共鸣',
    practice: '乌加依喉音调息（Ujjāyī）与嗡鸣呼气',
  },
  {
    id: 'anahata',
    name: '心轮',
    sanskrit: 'Anāhata',
    y: 202,
    color: 'var(--accent-jade)',
    plexus: '心脏自主神经丛 / 迷走神经心脏支',
    theme: '慈悲接纳、安全连接与心率变异性（HRV）',
    practice: '制感收摄（Pratyāhāra）与宽胸呼气',
  },
  {
    id: 'manipura',
    name: '脐轮',
    sanskrit: 'Maṇipūra',
    y: 256,
    color: 'var(--accent-amber)',
    plexus: '腹腔太阳神经丛（Celiac Plexus）',
    theme: '行动力、意志稳定与消化代谢节律',
    practice: '内修洁净（Niyama）与腹式调息',
  },
  {
    id: 'svadhisthana',
    name: '生殖轮',
    sanskrit: 'Svādhiṣṭhāna',
    y: 304,
    color: '#C77A3D',
    plexus: '下腹下神经丛 / 骨盆内脏神经',
    theme: '情绪流动、创造力与松弛感',
    practice: '体式（Āsana）髋部打开与柔和晃动',
  },
  {
    id: 'muladhara',
    name: '海底轮',
    sanskrit: 'Mūlādhāra',
    y: 348,
    color: 'var(--accent-cinnabar)',
    plexus: '尾骶骨神经丛 / 盆底肌支撑系统',
    theme: '生存安全感、扎根大地与身体稳定',
    practice: '外修持戒（Yama）与站桩/山式扎根',
  },
];

const EIGHT_LIMBS = [
  { num: 1, name: '制戒 Yama', desc: '非暴力、真实、不偷盗、节制、不贪——降低社会性威胁与内疚内耗。' },
  { num: 2, name: '内制 Niyama', desc: '清净、知足、精进、自省、敬畏——建立稳定节律与内在自律。' },
  { num: 3, name: '体式 Āsana', desc: '「稳固而舒适」的姿态——释放筋膜与交感紧张，让身体堪为安静容器。' },
  { num: 4, name: '调息 Prāṇāyāma', desc: '调节呼吸节律与比例——直接撬动迷走神经与自主神经平衡。' },
  { num: 5, name: '制感 Pratyāhāra', desc: '回收过度外散的感官注意——从多巴胺刺激回到内感受觉知。' },
  { num: 6, name: '执持 Dhāraṇā', desc: '单点专注训练——强化前额叶对注意力漂移的觉察与拉回。' },
  { num: 7, name: '禅那 Dhyāna', desc: '专注如水流般持续不断——进入省力而明朗的静定心流。' },
  { num: 8, name: '三摩地 Samādhi', desc: '观者与所观消融——深层平静、整全与超越孤立小我的体证。' },
];

export const EightLimbsChakrasDiagram: React.FC = () => {
  const [selectedChakraId, setSelectedChakraId] = useState<string>('anahata');
  const [selectedLimb, setSelectedLimb] = useState<number>(3);

  const activeChakra = CHAKRAS.find((c) => c.id === selectedChakraId) ?? CHAKRAS[3];
  const activeLimb = EIGHT_LIMBS[selectedLimb];

  return (
    <div className="space-y-5">
      <div className="text-xs text-[var(--text-muted)]">
        左图点击七轮查看「神经丛—情绪—实修」映射（三脉：左阴月脉 / 右阳日脉 / 中脉）；下方点击瑜伽八支查看进阶阶梯
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.95fr_1.15fr] lg:items-center">
        <div className="subtle-surface flex items-center justify-center rounded-2xl p-4 sm:p-5">
          <svg
            viewBox="0 0 360 400"
            className="h-auto w-full max-w-[330px] select-none"
            role="img"
            aria-label="瑜伽三脉七轮与自主神经丛交互映射图"
          >
            {/* 莲座与人物剪影 */}
            <path
              d="M180 42 C205 42 218 66 216 96 C214 114 206 126 204 138 C236 154 252 198 242 260 C236 296 232 326 244 344 L298 364 C308 370 302 380 286 380 L74 380 C58 380 52 370 62 364 L116 344 C128 326 124 296 118 260 C108 198 124 154 156 138 C154 126 146 114 144 96 C142 66 155 42 180 42 Z"
              fill="color-mix(in srgb, var(--accent-lotus) 7%, var(--bg-surface))"
              stroke="var(--border-strong)"
              strokeWidth="1.4"
            />

            {/* 中脉 */}
            <line
              x1="180"
              y1="52"
              x2="180"
              y2="352"
              stroke="var(--accent-amber)"
              strokeWidth="3"
              opacity="0.7"
            />

            {/* 左脉 Ida (副交感阴脉) */}
            <path
              d="M180 348 C142 324 142 280 180 256 C218 232 218 176 180 146 C146 122 146 98 172 78"
              fill="none"
              stroke="var(--accent-indigo)"
              strokeWidth="2.2"
              opacity="0.72"
            />

            {/* 右脉 Pingala (交感阳脉) */}
            <path
              d="M180 348 C218 324 218 280 180 256 C142 232 142 176 180 146 C214 122 214 98 188 78"
              fill="none"
              stroke="var(--accent-cinnabar)"
              strokeWidth="2.2"
              opacity="0.72"
            />

            <text x="58" y="232" fill="var(--accent-indigo)" fontSize="10.5" fontWeight="600">
              左脉·月
            </text>
            <text x="58" y="246" fill="var(--text-muted)" fontSize="9.5">
              偏副交感
            </text>
            <text x="260" y="232" fill="var(--accent-cinnabar)" fontSize="10.5" fontWeight="600">
              右脉·日
            </text>
            <text x="260" y="246" fill="var(--text-muted)" fontSize="9.5">
              偏交感
            </text>

            {/* 七轮 */}
            {CHAKRAS.map((ch) => {
              const isSelected = ch.id === selectedChakraId;
              return (
                <g
                  key={ch.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedChakraId(ch.id)}
                >
                  {isSelected && (
                    <circle
                      cx="180"
                      cy={ch.y}
                      r="20"
                      fill={`color-mix(in srgb, ${ch.color} 25%, transparent)`}
                      className="animate-breathe-glow"
                    />
                  )}
                  <circle
                    cx="180"
                    cy={ch.y}
                    r={isSelected ? 12 : 9}
                    fill={ch.color}
                    stroke="var(--bg-surface)"
                    strokeWidth="2"
                  />
                  <text
                    x="212"
                    y={ch.y + 4}
                    fill={isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'}
                    fontSize={isSelected ? '12' : '10.5'}
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {ch.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <div
            className="card-editorial space-y-3 rounded-2xl p-5"
            style={{ borderTop: `3px solid ${activeChakra.color}` }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  {activeChakra.name}
                </h4>
                <p className="text-xs italic text-[var(--text-muted)]">{activeChakra.sanskrit}</p>
              </div>
              <span
                className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, ${activeChakra.color} 15%, transparent)`,
                  color: activeChakra.color,
                }}
              >
                神经丛对照
              </span>
            </div>

            <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <div className="mb-1 inline-flex items-center gap-1 font-semibold text-[var(--accent-indigo)]">
                <Activity className="h-3.5 w-3.5" /> 现代自主神经 / 解剖区域：
              </div>
              <p>{activeChakra.plexus}</p>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              <strong>心理与能量主题：</strong>{activeChakra.theme}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--accent-lotus)]">对应实修：</strong>
              {activeChakra.practice}
            </p>
          </div>

          <div className="subtle-surface space-y-3 rounded-2xl p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              <Layers className="h-3.5 w-3.5 text-[var(--accent-lotus)]" /> 帕坦伽利《瑜伽经》八支阶梯
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {EIGHT_LIMBS.map((limb, i) => (
                <button
                  key={limb.num}
                  type="button"
                  onClick={() => setSelectedLimb(i)}
                  className={`rounded-lg border px-2 py-1.5 text-left text-[11px] font-medium transition ${
                    i === selectedLimb
                      ? 'border-[var(--accent-lotus)] bg-[color-mix(in_srgb,var(--accent-lotus)_14%,var(--bg-surface))] text-[var(--accent-lotus)]'
                      : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {limb.num}. {limb.name.split(' ')[0]}
                </button>
              ))}
            </div>
            <p className="rounded-xl bg-[var(--bg-surface)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{activeLimb.name}：</strong>
              {activeLimb.desc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

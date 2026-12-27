import React, { useEffect, useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';

interface OrbitPoint {
  id: string;
  name: string;
  stage: string;
  x: number;
  y: number;
  meaning: string;
  physiology: string;
  keyTip: string;
}

const ORBIT_POINTS: OrbitPoint[] = [
  {
    id: 'xiadantian',
    name: '下丹田',
    stage: '筑基 · 藏精',
    x: 195,
    y: 295,
    meaning: '脐下约三寸腹腔深处，内丹修习的「安炉立鼎」与能量储藏枢纽。',
    physiology: '对应膈肌下降、腹内压温和升高与盆底肌群放松区域，深腹式呼吸可激活腹腔迷走传入纤维。',
    keyTip: '意守而不死守：如温水暖腹，若存若忘，切忌用力屏气憋胀。',
  },
  {
    id: 'weilu',
    name: '尾闾关',
    stage: '督脉第一关',
    x: 138,
    y: 332,
    meaning: '脊柱末端骶尾处，阳气自下丹田过会阴后沿脊背上升的首道关窍。',
    physiology: '骶神经丛与副交感骨盆内脏神经汇集处，久坐者常因筋膜僵硬而觉寒滞。',
    keyTip: '轻微放松臀腰、微收会阴（如忍而不憋），感受骶骨随呼气下沉温热。',
  },
  {
    id: 'jiaji',
    name: '夹脊关',
    stage: '督脉第二关',
    x: 120,
    y: 208,
    meaning: '背部两肩胛之间胸椎段，承接下焦阳气与上焦心肺气血的中继站。',
    physiology: '胸椎交感链与竖脊肌张力集中区，现代人伏案驼背最易在此淤堵生酸。',
    keyTip: '松肩沉肘、含胸拔背，让脊柱自然如串珠般微拉长，气感自易舒展。',
  },
  {
    id: 'yuzhen',
    name: '玉枕关',
    stage: '督脉第三关',
    x: 150,
    y: 108,
    meaning: '后脑枕骨粗隆下方，督脉气行入脑前最需柔和通达的窄关。',
    physiology: '枕下肌群与椎动脉入颅处，长期焦虑紧盯屏幕会引发颈源性头痛与脑雾。',
    keyTip: '下颌微内收（「百会上顶」），切忌强用意念冲撞头顶，以免头胀晕眩。',
  },
  {
    id: 'niwan',
    name: '泥丸宫',
    stage: '百会 · 上丹田',
    x: 196,
    y: 52,
    meaning: '头顶百会深处，督脉极点，古典喻为神明之府、清虚朗照之地。',
    physiology: '对应大脑皮层顶叶体感与觉知整合区；头顶悬松感有助于降低颈部过度警觉。',
    keyTip: '仅作轻点即止的「虚空轻触」，随即引意随呼气顺前额柔和下行。',
  },
  {
    id: 'queqiao',
    name: '鹊桥',
    stage: '舌抵上腭',
    x: 242,
    y: 122,
    meaning: '口腔上腭处，舌尖轻抵使督脉之阳与任脉之阴相接的「搭桥」关窍。',
    physiology: '可自然抑制口呼吸并刺激三叉/舌咽神经副交感反射，促进唾液分泌（金津玉液）。',
    keyTip: '舌尖轻触上齿龈后方即可，若觉下颌发紧则立刻放松放下。',
  },
  {
    id: 'zhongdantian',
    name: '中丹田',
    stage: '膻中 · 炼气化神',
    x: 234,
    y: 206,
    meaning: '胸口正中两乳间深处，情绪宽窄与气机顺逆的直观晴雨表。',
    physiology: '对应心脏自主神经丛、胸腺与迷走神经心脏支，呼气放缓直接提升心率变异性（HRV）。',
    keyTip: '体会呼气时胸骨如温蜡般融开，接纳此刻一切情绪而不抗拒。',
  },
];

const FOUR_STAGES = [
  { id: 'zhuji', title: '筑基', subtitle: '调身调息 · 补足身心', desc: '稳固坐姿、改胸式浅呼吸为深长腹式呼吸，先把耗散的注意力与睡眠债补回来。' },
  { id: 'lianjing', title: '炼精化气', subtitle: '百日小周天 · 疏通节律', desc: '在放松无为的状态下，感受温热气流顺任督自然循环，对应自主神经平衡与核心温暖感。' },
  { id: 'lianqi', title: '炼气化神', subtitle: '大周天 · 情绪澄明', desc: '从有为的呼吸导引过渡到「听息」「心斋」，念头渐稀，内心呈现广阔平静的在场感。' },
  { id: 'lianshen', title: '炼神还虚', subtitle: '性命双修 · 日用无碍', desc: '不滞留于任何静坐奇特体感，把虚静光明带回日常言行、关系与创造之中。' },
];

export const MicrocosmicOrbitDiagram: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [stageIdx, setStageIdx] = useState(1);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % ORBIT_POINTS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const active = ORBIT_POINTS[selectedIndex];
  const activeStage = FOUR_STAGES[stageIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[var(--text-muted)]">
          督脉（背升属阳）→ 任脉（前降属阴）：点击任一关窍查看内丹要义与解剖生理对照
        </div>
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {isPlaying ? '暂停光点流转' : '恢复周天流转'}
        </button>
      </div>

      {/* 内丹四阶条 */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FOUR_STAGES.map((st, idx) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStageIdx(idx)}
            className={`rounded-xl border px-3 py-2 text-left transition ${
              stageIdx === idx
                ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_12%,var(--bg-surface))]'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
              {idx + 1}. {st.title}
            </div>
            <div className="mt-0.5 line-clamp-1 text-[11px] text-[var(--text-muted)]">
              {st.subtitle}
            </div>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.05fr] lg:items-center">
        <div className="subtle-surface flex items-center justify-center rounded-2xl p-4 sm:p-6">
          <svg
            viewBox="0 0 380 410"
            className="h-auto w-full max-w-[340px] select-none"
            role="img"
            aria-label="道家任督二脉小周天流转示意"
          >
            {/* 柔和打坐人侧影轮廓 */}
            <path
              d="M196 42 C230 42 250 70 248 104 C246 122 238 134 232 146 C262 162 278 205 270 264 C264 308 258 340 242 356 L142 356 C120 342 106 312 106 266 C106 210 116 164 150 144 C144 132 140 118 140 98 C140 62 164 42 196 42 Z"
              fill="color-mix(in srgb, var(--accent-jade) 6%, var(--bg-surface))"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
            />
            {/* 盘坐腿部 */}
            <path
              d="M108 338 C86 350 78 370 100 378 L280 378 C302 370 294 348 266 338"
              fill="color-mix(in srgb, var(--accent-jade) 5%, var(--bg-surface))"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
            />

            {/* 督脉后升路径 */}
            <path
              d="M195 295 C172 345 142 342 138 332 C122 292 114 248 120 208 C126 166 138 136 150 108 C160 80 174 56 196 52"
              fill="none"
              stroke="var(--accent-cinnabar)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="6 5"
              opacity="0.8"
            />

            {/* 任脉前降路径 */}
            <path
              d="M196 52 C222 58 242 84 242 122 C242 150 238 176 234 206 C228 246 216 276 195 295"
              fill="none"
              stroke="var(--accent-jade)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray="6 5"
              opacity="0.85"
            />

            {/* 督脉/任脉文字 */}
            <text x="16" y="274" fill="var(--accent-cinnabar)" fontSize="12" fontWeight="600">
              督脉 · 阳升
            </text>
            <text x="292" y="274" fill="var(--accent-jade)" fontSize="12" fontWeight="600">
              任脉 · 阴降
            </text>

            {/* 关窍节点 */}
            {ORBIT_POINTS.map((pt, idx) => {
              const isSelected = idx === selectedIndex;
              const isGovernor = idx <= 4;
              const nodeColor = isSelected
                ? 'var(--accent-amber)'
                : isGovernor
                  ? 'var(--accent-cinnabar)'
                  : 'var(--accent-jade)';
              return (
                <g
                  key={pt.id}
                  className="cursor-pointer"
                  onClick={() => {
                    setSelectedIndex(idx);
                    setIsPlaying(false);
                  }}
                >
                  {isSelected && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="17"
                      fill="color-mix(in srgb, var(--accent-amber) 24%, transparent)"
                      className="animate-breathe-glow"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 8.5 : 6}
                    fill={nodeColor}
                    stroke="var(--bg-surface)"
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x + (idx === 1 || idx === 2 || idx === 3 ? -14 : 14)}
                    y={pt.y + (idx === 4 ? -12 : 4)}
                    textAnchor={idx === 1 || idx === 2 || idx === 3 ? 'end' : idx === 4 ? 'middle' : 'start'}
                    fill={isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'}
                    fontSize={isSelected ? '12.5' : '11'}
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {pt.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {ORBIT_POINTS.map((pt, idx) => (
              <button
                key={pt.id}
                type="button"
                onClick={() => {
                  setSelectedIndex(idx);
                  setIsPlaying(false);
                }}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  idx === selectedIndex
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_14%,var(--bg-surface))] text-[var(--accent-jade)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {pt.name}
              </button>
            ))}
          </div>

          <div
            className="card-editorial space-y-3 rounded-2xl p-5"
            style={{ borderTop: '3px solid var(--accent-jade)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                {active.name}
              </h4>
              <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-jade)]">
                {active.stage}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">{active.meaning}</p>
            <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="font-semibold text-[var(--accent-indigo)]">现代解剖与生理对照：</span>
              {active.physiology}
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-amber)_8%,var(--bg-surface))] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-amber)]">
                <Sparkles className="h-3.5 w-3.5" /> 防偏要诀：
              </span>
              {active.keyTip}
            </div>
          </div>

          <div className="subtle-surface rounded-2xl p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">当前阶段【{activeStage.title}】：</span>
            {activeStage.desc}
          </div>
        </div>
      </div>
    </div>
  );
};

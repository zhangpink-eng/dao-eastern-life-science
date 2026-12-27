import React, { useState } from 'react';
import { Compass, Sparkles } from 'lucide-react';

interface MindStep {
  id: string;
  label: string;
  quote: string;
  meaning: string;
  modernView: string;
  dailyPractice: string;
}

const DING_STEPS: MindStep[] = [
  {
    id: 'zhi',
    label: '止',
    quote: '知止而后有定',
    meaning: '明白生命真正要锚定的至善方向，停止盲目随波逐流与情绪反应。',
    modernView: '价值澄清与抑制控制：明确核心目标后，前额叶可主动抑制无关刺激的诱惑。',
    dailyPractice: '遇事急躁前，先停顿三次呼吸，问：「这件事上什么才是合乎本心的？」',
  },
  {
    id: 'ding',
    label: '定',
    quote: '定而后能静',
    meaning: '志向确立后，内心不再左右摇摆、患得患失，注意力稳稳落回当下。',
    modernView: '注意网络稳定化，减少「应该/万一」导致的认知资源内耗。',
    dailyPractice: '一天只确立 1 件核心「致良知」小事，不贪多、不攀比。',
  },
  {
    id: 'jing',
    label: '静',
    quote: '静而后能安',
    meaning: '纷乱的妄念与浮躁气血逐渐沉淀下来，如浑水静置而自然澄清。',
    modernView: '交感神经过度唤醒消退，身体退出战斗或逃跑状态。',
    dailyPractice: '午间或收工前静坐 5 分钟，任念头如浮云来去，不追不赶。',
  },
  {
    id: 'an',
    label: '安',
    quote: '安而后能虑',
    meaning: '无论身处顺境逆境，内心都能稳如磐石，具备安全底盘与包容空间。',
    modernView: '腹侧迷走神经「安全感系统」开启，社会参与与共情能力上线。',
    dailyPractice: '面对不确定性时，把手掌轻放胸腹，确认「此刻我在这里，是安全的」。',
  },
  {
    id: 'lv',
    label: '虑',
    quote: '虑而后能得',
    meaning: '在安稳清明的底色上展开周详权衡，此处的「虑」绝非焦虑，而是明察精思。',
    modernView: '高阶执行功能与创造性问题解决，摆脱杏仁核劫持后的理性统筹。',
    dailyPractice: '复杂决定不熬夜纠结，安顿好呼吸与身体后再落笔列选项。',
  },
  {
    id: 'de',
    label: '得',
    quote: '物有本末，事有终始',
    meaning: '真正体证并做到当下的最优解，知行合一，内外通透而不留遗憾。',
    modernView: '内在一致性（Integrity）带来持久的自我效能感与低皮质醇基线。',
    dailyPractice: '睡前「致良知」三问：今日有无自欺？有无亏心？明日如何更坦荡？',
  },
];

const EIGHT_ITEMS = [
  '格物',
  '致知',
  '诚意',
  '正心',
  '修身',
  '齐家',
  '治国',
  '平天下',
];

export const WangYangmingMindDiagram: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('zhi');
  const [itemIdx, setItemIdx] = useState<number>(2);

  const active = DING_STEPS.find((s) => s.id === selectedId) ?? DING_STEPS[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <span>点击外环「止·定·静·安·虑·得」体会儒家静定次序，并联动「事上磨炼」八条目</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr] lg:items-center">
        <div className="subtle-surface flex items-center justify-center rounded-2xl p-4 sm:p-6">
          <svg
            viewBox="0 0 420 420"
            className="h-auto w-full max-w-[390px] select-none"
            role="img"
            aria-label="王阳明致良知与大学止定静安虑得交互环"
          >
            {/* 背景轨道 */}
            <circle
              cx="210"
              cy="210"
              r="146"
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <circle
              cx="210"
              cy="210"
              r="88"
              fill="color-mix(in srgb, var(--accent-cinnabar) 9%, var(--bg-surface))"
              stroke="var(--accent-cinnabar)"
              strokeWidth="2"
            />

            {/* 中心致良知 */}
            <text
              x="210"
              y="198"
              textAnchor="middle"
              fill="var(--accent-cinnabar)"
              fontSize="20"
              fontWeight="700"
              className="font-serif-editorial"
            >
              致良知
            </text>
            <text x="210" y="220" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">
              知行合一 · 事上磨炼
            </text>
            <text x="210" y="240" textAnchor="middle" fill="var(--text-muted)" fontSize="10.5">
              无善无恶心之体
            </text>

            {/* 六步圆节点 */}
            {DING_STEPS.map((step, i) => {
              const angle = (-90 + i * 60) * (Math.PI / 180);
              const cx = 210 + 146 * Math.cos(angle);
              const cy = 210 + 146 * Math.sin(angle);
              const isActive = step.id === selectedId;
              return (
                <g
                  key={step.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(step.id)}
                >
                  <line
                    x1={210 + 88 * Math.cos(angle)}
                    y1={210 + 88 * Math.sin(angle)}
                    x2={210 + 114 * Math.cos(angle)}
                    y2={210 + 114 * Math.sin(angle)}
                    stroke={isActive ? 'var(--accent-cinnabar)' : 'var(--border-strong)'}
                    strokeWidth={isActive ? 2.5 : 1.2}
                  />
                  {isActive && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r="36"
                      fill="color-mix(in srgb, var(--accent-cinnabar) 18%, transparent)"
                      className="animate-breathe-glow"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isActive ? 29 : 25}
                    fill={isActive ? 'var(--accent-cinnabar)' : 'var(--bg-surface)'}
                    stroke={isActive ? 'var(--accent-cinnabar)' : 'var(--border-strong)'}
                    strokeWidth={isActive ? 2 : 1.5}
                    className="transition-all duration-200"
                  />
                  <text
                    x={cx}
                    y={cy + 6}
                    textAnchor="middle"
                    fill={isActive ? '#FFFDF8' : 'var(--text-primary)'}
                    fontSize="18"
                    fontWeight="700"
                    className="font-serif-editorial"
                  >
                    {step.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {DING_STEPS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  s.id === selectedId
                    ? 'border-[var(--accent-cinnabar)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,var(--bg-surface))] text-[var(--accent-cinnabar)]'
                    : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div
            className="card-editorial space-y-3 rounded-2xl p-5"
            style={{ borderTop: '3px solid var(--accent-cinnabar)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-serif-editorial text-xl font-bold text-[var(--text-primary)]">
                「{active.label}」字工夫
              </h4>
              <span className="rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,transparent)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-cinnabar)]">
                {active.quote}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">{active.meaning}</p>
            <div className="subtle-surface rounded-xl p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-indigo)]">
                <Compass className="h-3.5 w-3.5" /> 现代认知与情绪调节视角：
              </span>
              {active.modernView}
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-cinnabar)_7%,var(--bg-surface))] p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent-cinnabar)]">
                <Sparkles className="h-3.5 w-3.5" /> 事上磨炼微课：
              </span>
              {active.dailyPractice}
            </div>
          </div>

          {/* 大学八条目递进条 */}
          <div className="subtle-surface rounded-2xl p-4">
            <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">
              《大学》八条目 · 内圣开外王递进链路
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {EIGHT_ITEMS.map((item, idx) => (
                <React.Fragment key={item}>
                  <button
                    type="button"
                    onClick={() => setItemIdx(idx)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      idx === itemIdx
                        ? 'bg-[var(--accent-cinnabar)] text-white'
                        : idx < 5
                          ? 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                          : 'border border-dashed border-[var(--border-strong)] bg-[var(--bg-page)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {item}
                  </button>
                  {idx < EIGHT_ITEMS.length - 1 && (
                    <span className="text-[10px] text-[var(--text-muted)]">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-[var(--text-muted)]">
              {itemIdx <= 4
                ? `「${EIGHT_ITEMS[itemIdx]}」属内圣功夫：向内收摄心意、诚敬无欺，为处事接物筑牢心基。`
                : `「${EIGHT_ITEMS[itemIdx]}」属外王开显：把清明良知推扩至家庭、组织与天下苍生，避免枯坐独善。`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

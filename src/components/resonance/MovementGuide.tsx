import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Compass,
  Clock,
  Sparkles,
  Wind,
} from 'lucide-react';
import { MOVEMENT_PRACTICES, type MovementPractice } from '../../data/resonanceArt';

const BREATH_BADGE: Record<string, { bg: string; color: string }> = {
  吸气: {
    bg: 'color-mix(in srgb, var(--accent-jade) 16%, transparent)',
    color: 'var(--accent-jade)',
  },
  呼气: {
    bg: 'color-mix(in srgb, var(--accent-amber) 16%, transparent)',
    color: 'var(--accent-amber)',
  },
  微屏: {
    bg: 'color-mix(in srgb, var(--accent-lotus) 16%, transparent)',
    color: 'var(--accent-lotus)',
  },
  自然呼吸: {
    bg: 'color-mix(in srgb, var(--accent-indigo) 16%, transparent)',
    color: 'var(--accent-indigo)',
  },
};

const PoseIllustration: React.FC<{
  poseKey: MovementPractice['svgPoseKey'];
  breath: string;
  stepNumber: number;
}> = ({ poseKey, breath, stepNumber }) => {
  const isInhale = breath === '吸气';
  const isExhale = breath === '呼气';
  const breathColor = isInhale
    ? 'var(--accent-jade)'
    : isExhale
      ? 'var(--accent-amber)'
      : breath === '微屏'
        ? 'var(--accent-lotus)'
        : 'var(--accent-indigo)';

  const renderPose = () => {
    switch (poseKey) {
      case 'hold-sky':
        return (
          <g>
            {/* 头与躯干 */}
            <circle cx="180" cy="108" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <line x1="180" y1="123" x2="180" y2="196" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 上托双臂 */}
            <path d="M180 136 L146 98 L154 58 L176 58" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 136 L214 98 L206 58 L184 58" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* 掌心托天横线 */}
            <line x1="152" y1="53" x2="208" y2="53" stroke={breathColor} strokeWidth="2.5" strokeLinecap="round" />
            {/* 双腿微立 */}
            <path d="M180 196 L163 238 L160 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M180 196 L197 238 L200 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <line x1="150" y1="264" x2="168" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="192" y1="264" x2="210" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            {/* 气脉升提箭头 */}
            <path d="M126 196 L126 62" stroke={breathColor} strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#moveArrow)" />
            <path d="M234 62 L234 196" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="5 4" opacity={isExhale ? 1 : 0.45} markerEnd="url(#moveArrowAmber)" />
            {/* 丹田微光 */}
            <circle cx="180" cy="184" r="6" fill={breathColor} opacity="0.28" />
            <circle cx="180" cy="184" r="2.8" fill={breathColor} />
          </g>
        );

      case 'draw-bow':
        return (
          <g>
            {/* 头与挺直躯干 */}
            <circle cx="180" cy="118" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <line x1="180" y1="133" x2="180" y2="200" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 左侧推掌开弓 */}
            <path d="M180 148 L128 148 L96 142" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 右侧拉弦屈肘 */}
            <path d="M180 148 L222 146 L206 164" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 虚拟弓弦方向 */}
            <line x1="94" y1="142" x2="226" y2="142" stroke={breathColor} strokeWidth="1.8" strokeDasharray="5 4" markerEnd="url(#moveArrow)" />
            {/* 马步双腿 */}
            <path d="M180 200 L142 222 L134 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 200 L218 222 L226 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="122" y1="264" x2="146" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="214" y1="264" x2="238" y2="264" stroke="var(--text-primary)" strokeWidth="2.8" strokeLinecap="round" />
            {/* 视线向左侧 */}
            <path d="M158 118 L108 118" stroke={breathColor} strokeWidth="1.6" strokeDasharray="3 3" markerEnd="url(#moveArrow)" />
            <text x="86" y="132" textAnchor="end" fontSize="11" fill="var(--text-muted)">
              开胸
            </text>
            <text x="242" y="146" textAnchor="start" fontSize="11" fill="var(--text-muted)">
              拉弦
            </text>
          </g>
        );

      case 'separate-heaven':
        return (
          <g>
            {/* 头与躯干 */}
            <circle cx="180" cy="110" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <line x1="180" y1="125" x2="180" y2="196" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 左掌上举 */}
            <path d="M180 138 L152 104 L156 62" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <line x1="145" y1="58" x2="167" y2="58" stroke="var(--accent-jade)" strokeWidth="2.5" strokeLinecap="round" />
            {/* 右掌下按 */}
            <path d="M180 138 L210 164 L218 202" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <line x1="206" y1="206" x2="230" y2="206" stroke="var(--accent-amber)" strokeWidth="2.5" strokeLinecap="round" />
            {/* 双腿稳立 */}
            <path d="M180 196 L160 236 L158 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M180 196 L200 236 L202 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* 对拉箭头 */}
            <path d="M132 130 L132 62" stroke="var(--accent-jade)" strokeWidth="1.8" strokeDasharray="4 4" markerEnd="url(#moveArrow)" />
            <path d="M242 150 L242 216" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="4 4" markerEnd="url(#moveArrowAmber)" />
            <text x="122" y="96" textAnchor="end" fontSize="11" fill="var(--accent-jade)">
              升清
            </text>
            <text x="252" y="186" textAnchor="start" fontSize="11" fill="var(--accent-amber)">
              降浊
            </text>
          </g>
        );

      case 'shake-head':
        return (
          <g>
            {/* 倾斜放松躯干 */}
            <circle cx="152" cy="126" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <path d="M158 140 Q174 172 180 202" stroke="var(--text-primary)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            {/* 双手扶膝 */}
            <path d="M164 156 L142 192 L138 220" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M170 158 L206 190 L222 220" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 宽马步 */}
            <path d="M180 202 L140 220 L132 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 202 L220 220 L228 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* 摇头摆尾弧形导引 */}
            <path
              d="M126 102 Q180 76 234 102"
              stroke={breathColor}
              strokeWidth="2"
              fill="none"
              strokeDasharray="5 4"
              markerEnd="url(#moveArrow)"
            />
            <path
              d="M212 206 Q180 226 148 206"
              stroke="var(--accent-amber)"
              strokeWidth="1.6"
              fill="none"
              strokeDasharray="4 4"
            />
            <text x="180" y="76" textAnchor="middle" fontSize="11" fill={breathColor}>
              俯身摇摆 · 降心火
            </text>
          </g>
        );

      case 'taiji-standing':
        return (
          <g>
            {/* 头顶虚领 */}
            <circle cx="180" cy="108" r="15" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <path d="M180 86 L180 62" stroke="var(--accent-jade)" strokeWidth="1.6" strokeDasharray="3 3" markerEnd="url(#moveArrow)" />
            <text x="180" y="52" textAnchor="middle" fontSize="11" fill="var(--accent-jade)">
              百会上领
            </text>
            {/* 中正脊柱 */}
            <line x1="180" y1="123" x2="180" y2="200" stroke="var(--text-primary)" strokeWidth="3.2" strokeLinecap="round" />
            {/* 抱球双臂 */}
            <path d="M180 140 Q126 148 134 176 Q142 190 166 184" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M180 140 Q234 148 226 176 Q218 190 194 184" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            {/* 怀抱气球虚圆 */}
            <circle cx="180" cy="176" r="24" stroke={breathColor} strokeWidth="1.5" strokeDasharray="4 4" fill={breathColor} fillOpacity="0.09" />
            {/* 微屈桩腿 */}
            <path d="M180 200 L158 228 L156 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M180 200 L202 228 L204 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            {/* 涌泉沉降箭头 */}
            <path d="M138 232 L138 264" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#moveArrowAmber)" />
            <path d="M222 232 L222 264" stroke="var(--accent-amber)" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#moveArrowAmber)" />
            <text x="128" y="254" textAnchor="end" fontSize="11" fill="var(--accent-amber)">
              沉肩
            </text>
            <text x="232" y="254" textAnchor="start" fontSize="11" fill="var(--accent-amber)">
              坠肘
            </text>
          </g>
        );

      case 'sun-salutation':
      default:
        return (
          <g>
            {/* 柔和太阳光环 */}
            <circle cx="180" cy="74" r="24" fill="var(--accent-amber)" opacity="0.16" />
            <circle cx="180" cy="74" r="14" stroke="var(--accent-amber)" strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
            {/* 后弯展胸姿态 */}
            <circle cx="164" cy="112" r="14" stroke="var(--text-primary)" strokeWidth="2.8" fill="var(--bg-surface)" />
            <path d="M168 126 Q188 156 180 198" stroke="var(--text-primary)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M174 138 Q152 106 138 74" stroke="var(--text-primary)" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <path d="M178 138 Q166 104 156 72" stroke="var(--text-primary)" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" />
            {/* 弓步前后腿 */}
            <path d="M180 198 L168 232 L168 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M180 198 L206 232 L214 264" stroke="var(--text-primary)" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* 展开气脉弧线 */}
            <path d="M120 190 Q116 118 148 70" stroke={breathColor} strokeWidth="1.8" fill="none" strokeDasharray="5 4" markerEnd="url(#moveArrow)" />
            <text x="114" y="138" textAnchor="end" fontSize="11" fill={breathColor}>
              展胸
            </text>
          </g>
        );
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-3">
      <svg
        viewBox="0 0 360 320"
        className="mx-auto block h-auto w-full max-w-[360px]"
        role="img"
        aria-label="动功导引身形与呼吸示意图"
      >
        <defs>
          <marker
            id="moveArrow"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill={breathColor} />
          </marker>
          <marker
            id="moveArrowAmber"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--accent-amber)" />
          </marker>
        </defs>

        {/* 背景同心圆韵 */}
        <circle cx="180" cy="158" r="118" fill="var(--bg-surface)" opacity="0.65" />
        <circle
          cx="180"
          cy="158"
          r="98"
          fill="none"
          stroke="var(--border-color)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* 地面水平线 */}
        <line
          x1="70"
          y1="266"
          x2="290"
          y2="266"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* 身体中脉参考虚线 */}
        <line
          x1="180"
          y1="88"
          x2="180"
          y2="264"
          stroke={breathColor}
          strokeWidth="1"
          strokeDasharray="3 5"
          opacity="0.35"
        />

        {/* 当前步骤徽标 */}
        <rect
          x="16"
          y="16"
          width="66"
          height="24"
          rx="12"
          fill="var(--bg-surface)"
          stroke="var(--border-color)"
        />
        <text
          x="49"
          y="32"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="var(--text-secondary)"
        >
          第 {stepNumber} 步
        </text>

        {/* 右上呼吸提示 */}
        <rect
          x="270"
          y="16"
          width="74"
          height="24"
          rx="12"
          fill={breathColor}
          fillOpacity="0.16"
        />
        <text
          x="307"
          y="32"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={breathColor}
        >
          {breath}
        </text>

        {renderPose()}

        {/* 底部图例，独立留白零重叠 */}
        <text x="180" y="294" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          实线：筋骨身形　·　虚线箭头：呼吸与气机导引方向
        </text>
      </svg>
    </div>
  );
};

export const MovementGuide: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(MOVEMENT_PRACTICES[0]?.id ?? '');
  const [stepIdx, setStepIdx] = useState(0);

  const practice = useMemo(
    () => MOVEMENT_PRACTICES.find((p) => p.id === selectedId) ?? MOVEMENT_PRACTICES[0],
    [selectedId],
  );

  if (!practice) return null;

  const currentStep = practice.steps[Math.min(stepIdx, practice.steps.length - 1)] ?? practice.steps[0];
  const badgeStyle = BREATH_BADGE[currentStep.breath] ?? BREATH_BADGE['自然呼吸'];

  const handleSelectPractice = (id: string) => {
    setSelectedId(id);
    setStepIdx(0);
  };

  return (
    <div className="space-y-5">
      {/* 6 套动功切换条 */}
      <div className="card-editorial rounded-3xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h2 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              动功导引 · 动作 × 呼吸 × 意守
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              八段锦四式、太极松沉桩与瑜伽拜日式，以缓动配合吐纳唤醒筋膜弹性与自主神经平衡。
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-muted)]">
            <Sparkles className="h-3 w-3 text-[var(--accent-jade)]" /> 共 {MOVEMENT_PRACTICES.length} 套导引
          </span>
        </div>

        <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {MOVEMENT_PRACTICES.map((item) => {
            const active = item.id === practice.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPractice(item.id)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition-all ${
                  active
                    ? 'border-[var(--accent-jade)] bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] shadow-sm'
                    : 'border-[var(--border-color)] bg-[var(--bg-subtle)]/55 hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <p className="truncate text-[10px] font-medium text-[var(--text-muted)]">
                  {item.traditionLabel}
                </p>
                <p
                  className={`mt-0.5 truncate text-xs font-semibold ${
                    active ? 'text-[var(--accent-jade)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {item.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 主体：左 SVG 示意，右分步演练 */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="card-editorial rounded-3xl p-4 sm:p-5 lg:col-span-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                {practice.name}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">{practice.subtitle}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
              <Clock className="h-3 w-3" /> {practice.durationHint}
            </span>
          </div>

          <PoseIllustration
            poseKey={practice.svgPoseKey}
            breath={currentStep.breath}
            stepNumber={currentStep.step}
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          {/* 分步演练卡片 */}
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {practice.steps.map((s, idx) => {
                  const isActive = idx === stepIdx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[var(--accent-jade)] text-white shadow-sm'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {s.step}. {s.title}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  aria-label="上一步"
                  className="rounded-lg border border-[var(--border-color)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={stepIdx >= practice.steps.length - 1}
                  onClick={() => setStepIdx((i) => Math.min(practice.steps.length - 1, i + 1))}
                  aria-label="下一步"
                  className="rounded-lg border border-[var(--border-color)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)]/55 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  第 {currentStep.step} 步 · {currentStep.title}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
                >
                  <Wind className="h-3 w-3" /> {currentStep.breath}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 items-start gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                  <h4 className="text-xs font-semibold text-[var(--text-primary)]">身形要领</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {currentStep.postureCue}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
                  <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                    <Compass className="h-3.5 w-3.5 text-[var(--accent-jade)]" /> 意守焦点
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {currentStep.focusPoint}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 机制与注意事项 */}
          <div className="card-editorial rounded-3xl p-5 sm:p-6">
            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold text-[var(--accent-jade)]">经络 / 脉轮通路</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {practice.meridianOrChakra}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[var(--accent-indigo)]">
                  筋膜力学与自主神经机制
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {practice.physiologyMechanism}
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--accent-amber)_30%,var(--border-color))] bg-[color-mix(in_srgb,var(--accent-amber)_9%,transparent)] p-3.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">安全提示：</span>
                {practice.caution}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

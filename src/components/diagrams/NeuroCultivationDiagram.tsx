import React, { useEffect, useState } from 'react';
import { Activity, Pause, Play } from 'lucide-react';

interface NeuroStep {
  id: string;
  step: string;
  short: string;
  title: string;
  color: string;
  x: number;
  y: number;
  mechanism: string;
  traditionEcho: string;
  evidenceNote: string;
}

const STEPS: NeuroStep[] = [
  {
    id: 'exhale',
    step: '01',
    short: '慢长呼气',
    title: '延长呼气 · 膈肌回弹',
    color: 'var(--accent-jade)',
    x: 90,
    y: 120,
    mechanism: '当呼气时间明显长于吸气（如 4 秒吸 / 6–8 秒呼），胸腔压力温和升高，压力感受器即刻向脑干孤束核传递「安全放松」信号。',
    traditionEcho: '道家「吐故纳新」、瑜伽「慢长呼气（Rechaka）」、佛家安般念「长呼觉长」。',
    evidenceNote: '每分钟约 5.5–6 次的共振呼吸节律，可最显著诱发呼吸窦性心律不齐（RSA）。',
  },
  {
    id: 'vagus',
    step: '02',
    short: '迷走神经',
    title: '迷走神经激活 · HRV 提升',
    color: 'var(--accent-indigo)',
    x: 240,
    y: 72,
    mechanism: '副交感神经总干道「迷走神经」释放乙酰胆碱，减慢窦房结放电速率，心率变异性（HRV）上升，身心弹性显著恢复。',
    traditionEcho: '中医/道家所谓「心肾相交、阴平阳秘」，瑜伽「左脉清凉安稳」。',
    evidenceNote: '高 HRV 与更好的情绪调节、炎症抑制及抗压恢复速度稳定相关。',
  },
  {
    id: 'amygdala',
    step: '03',
    short: '杏仁核降温',
    title: '杏仁核镇静 · 威胁解除',
    color: 'var(--accent-amber)',
    x: 390,
    y: 120,
    mechanism: '自下而上的躯体安全信号压制杏仁核过度警报，皮质醇与去甲肾上腺素水平回落，胸口紧缩与急躁冲动明显松开。',
    traditionEcho: '儒家《大学》「静而后能安」，禅宗「放下万缘、不取不拒」。',
    evidenceNote: '神经影像显示，8 周正念训练后杏仁核灰质反应性及焦虑应激反应可降低。',
  },
  {
    id: 'dmn',
    step: '04',
    short: 'DMN 下调',
    title: '默认模式网络（DMN）静默',
    color: 'var(--accent-cinnabar)',
    x: 390,
    y: 236,
    mechanism: '负责反刍过去、担忧未来、不断加固「我执叙事」的 DMN（内侧前额叶/后扣带回）活动下降，大脑停止无谓空转。',
    traditionEcho: '唯识「削弱第七末那识恒审思量」、庄子「忘我 / 心斋」。',
    evidenceNote: '资深静坐者即使在非冥想态下，DMN 与背外侧前额叶的功能连接也更具弹性。',
  },
  {
    id: 'pfc',
    step: '05',
    short: '前额叶整合',
    title: '前额叶整合 · 清明回应',
    color: 'var(--accent-lotus)',
    x: 190,
    y: 248,
    mechanism: '背外侧与腹内侧前额叶重新获得对边缘系统的柔和调控力，元认知觉醒，得以在刺激与行动之间保留自由选择的空间。',
    traditionEcho: '王阳明「致良知 / 虑而后能得」、佛家「转识成智之妙观察智」。',
    evidenceNote: '理性清醒的观照并非压抑情绪，而是扩大前额叶—杏仁核抑制性连接通路。',
  },
];

export const NeuroCultivationDiagram: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [autoFlow, setAutoFlow] = useState(true);

  useEffect(() => {
    if (!autoFlow) return;
    const t = window.setInterval(() => {
      setSelectedIdx((i) => (i + 1) % STEPS.length);
    }, 2600);
    return () => window.clearInterval(t);
  }, [autoFlow]);

  const active = STEPS[selectedIdx];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[var(--text-muted)]">
          从呼吸到觉知的可验证生理闭环：点击任意节点查看现代机制与东方典籍互证
        </span>
        <button
          type="button"
          onClick={() => setAutoFlow((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-indigo)] hover:text-[var(--accent-indigo)]"
        >
          {autoFlow ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {autoFlow ? '暂停信号流' : '播放信号流'}
        </button>
      </div>

      <div className="subtle-surface overflow-x-auto rounded-2xl p-4 sm:p-5">
        <svg
          viewBox="0 0 490 305"
          className="mx-auto h-auto w-full max-w-[540px] select-none"
          role="img"
          aria-label="呼吸激活迷走神经至前额叶整合的动态链路图"
        >
          {/* 连接路径 */}
          <path
            d="M 90 120 Q 160 65 240 72 T 390 120 Q 430 178 390 236 Q 290 278 190 248 Q 95 222 90 120"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="2.5"
            strokeDasharray="6 6"
          />
          <text x="240" y="166" textAnchor="middle" fill="var(--text-muted)" fontSize="11.5" fontWeight="600">
            东方实修 × 现代神经生理闭环
          </text>
          <text x="240" y="185" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
            自下而上（调息稳体）↔ 自上而下（观照明心）
          </text>

          {STEPS.map((st, idx) => {
            const isActive = idx === selectedIdx;
            return (
              <g
                key={st.id}
                className="cursor-pointer"
                onClick={() => {
                  setSelectedIdx(idx);
                  setAutoFlow(false);
                }}
              >
                {isActive && (
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r="41"
                    fill={`color-mix(in srgb, ${st.color} 18%, transparent)`}
                    className="animate-breathe-glow"
                  />
                )}
                <circle
                  cx={st.x}
                  cy={st.y}
                  r={isActive ? 34 : 30}
                  fill={isActive ? st.color : 'var(--bg-surface)'}
                  stroke={st.color}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className="transition-all duration-200"
                />
                <text
                  x={st.x}
                  y={st.y - 5}
                  textAnchor="middle"
                  fill={isActive ? '#FFFDF8' : st.color}
                  fontSize="10"
                  fontWeight="700"
                >
                  {st.step}
                </text>
                <text
                  x={st.x}
                  y={st.y + 11}
                  textAnchor="middle"
                  fill={isActive ? '#FFFDF8' : 'var(--text-primary)'}
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {st.short}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className="card-editorial space-y-3 rounded-2xl p-5"
        style={{ borderTop: `3px solid ${active.color}` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <Activity className="h-4 w-4" style={{ color: active.color }} />
            步骤 {active.step}：{active.title}
          </h4>
          <div className="flex gap-1">
            {STEPS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setAutoFlow(false);
                }}
                className="h-2.5 w-6 rounded-full transition"
                style={{
                  backgroundColor: idx === selectedIdx ? s.color : 'var(--border-strong)',
                }}
                aria-label={`切换到步骤 ${s.step}`}
              />
            ))}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[var(--text-primary)]">{active.mechanism}</p>

        <div className="grid gap-3 text-xs leading-relaxed sm:grid-cols-2">
          <div className="subtle-surface rounded-xl p-3 text-[var(--text-secondary)]">
            <strong className="text-[var(--accent-jade)]">东方经典互证：</strong>
            {active.traditionEcho}
          </div>
          <div className="rounded-xl border border-[var(--border-color)] bg-[color-mix(in_srgb,var(--accent-indigo)_7%,var(--bg-surface))] p-3 text-[var(--text-secondary)]">
            <strong className="text-[var(--accent-indigo)]">研究参考要点：</strong>
            {active.evidenceNote}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpenText,
  Brain,
  Clock,
  Compass,
  Flame,
  FlaskConical,
  GitBranch,
  Globe2,
  Headphones,
  Layers,
  ListChecks,
  MessageSquareQuote,
  Music,
  Network,
  Orbit,
  Scan,
  ShieldAlert,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { InstantPrescriptionPanel } from '../components/practice/InstantPrescriptionPanel';
import { TRADITIONS } from '../data/traditions';
import { MASTERS } from '../data/masters';
import { CLASSIC_CHAPTERS } from '../data/classics';
import { getShichenForHour } from '../data/meridianClock';
import { getCurrentSolarTerm, type SeasonId } from '../data/solarTerms';
import { FLAGSHIP_MODEL_LIST } from '../components/diagrams/FlagshipDiagramRenderer';
import { usePractice } from '../context/PracticeContext';

const SEASON_ACCENT: Record<SeasonId, string> = {
  spring: '--accent-jade',
  summer: '--accent-cinnabar',
  autumn: '--accent-amber',
  winter: '--accent-indigo',
};

const FIVE_LAYERS_PREVIEW = [
  { label: '身 · 色蕴 · 精', desc: '食物鞘 · 骨骼肌与代谢稳态', color: 'var(--accent-cinnabar)' },
  { label: '息 · 气 · 生气鞘', desc: '呼吸耦合 · 迷走神经与 HRV', color: 'var(--accent-jade)' },
  { label: '意 · 受想 · 识神', desc: '意念鞘 · 情绪与 DMN 叙事', color: 'var(--accent-amber)' },
  { label: '知 · 觉照 · 元神', desc: '智慧鞘 · 前额叶元认知整合', color: 'var(--accent-indigo)' },
  { label: '性 · 道体 · 仁体', desc: '极乐鞘 · 无住安宁与整全感', color: 'var(--accent-lotus)' },
];

export const HomePage: React.FC = () => {
  const {
    completedMasters,
    completedClassics,
    totalMinutes,
    streakDays,
    pathDiagnosis,
    practiceLogs,
  } = usePractice();

  const masterTotal = MASTERS.length;
  const masterPct = masterTotal > 0 ? Math.round((completedMasters.length / masterTotal) * 100) : 0;
  const currentShichen = getShichenForHour(new Date().getHours());
  const currentSolarTerm = getCurrentSolarTerm();
  const seasonAccent = SEASON_ACCENT[currentSolarTerm.season];
  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const todayMinutes = practiceLogs
    .filter((l) => l.date === todayStr)
    .reduce((sum, l) => sum + l.durationMinutes, 0);
  const dailyGoal = 15;
  const dailyPct = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-8 sm:px-6 sm:py-12">
      {/* 庄重书卷气 Hero */}
      <section className="card-editorial relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: 'var(--accent-jade)' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full opacity-20 blur-3xl"
          style={{ background: 'var(--accent-amber)' }}
        />

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.25fr_0.9fr] lg:items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-3.5 py-1 text-xs font-medium text-[var(--accent-jade)]">
              <Sparkles className="h-3.5 w-3.5" /> 佛 · 道 · 儒 · 瑜伽 × 现代生命科学互证
            </div>
            <h1 className="font-serif-editorial text-3xl font-bold leading-tight tracking-tight text-[var(--text-primary)] sm:text-5xl">
              以东方心性之学，
              <br />
              证身心安宁之道
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              「道枢」将数千年佛家观心、道家导引、儒家致良知与瑜伽八支去神秘化，与迷走神经、HRV、杏仁核调节及默认模式网络（DMN）一一互证，化作可验证、可每日修习的生命科学工作台。
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/practice"
                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent-jade)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-92"
              >
                <Wind className="h-4 w-4" /> 进入静心工坊
              </Link>
              <Link
                to="/models"
                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
              >
                <Layers className="h-4 w-4" /> 探索互动图谱
              </Link>
              <Link
                to="/reader"
                className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              >
                <BookOpenText className="h-4 w-4" /> 经典细读 →
              </Link>
            </div>
          </div>

          {/* 右侧每日修行进度卡 */}
          <div className="subtle-surface space-y-4 rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <span className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                今日修学功课
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_12%,transparent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-cinnabar)]">
                <Flame className="h-3.5 w-3.5" /> 连续 {streakDays} 天
              </span>
            </div>

            <div>
              <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                <span>今日调息 / 静坐</span>
                <span className="font-semibold tabular-nums text-[var(--text-primary)]">
                  {todayMinutes} / {dailyGoal} 分钟
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border-color)]">
                <div
                  className="h-full rounded-full bg-[var(--accent-jade)] transition-all duration-500"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2.5">
                <div className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  {totalMinutes}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">累计分钟</div>
              </div>
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2.5">
                <div className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  {completedMasters.length}/{masterTotal || '—'}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">已修宗师</div>
              </div>
              <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2.5">
                <div className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                  {completedClassics.length}/{CLASSIC_CHAPTERS.length || '—'}
                </div>
                <div className="text-[10px] text-[var(--text-muted)]">精读经典</div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-xs">
              <span className="text-[var(--text-muted)]">
                {pathDiagnosis
                  ? `已诊断主修脉络 · 总进度 ${masterPct}%`
                  : '尚未测算契合法脉？'}
              </span>
              <Link
                to={pathDiagnosis ? '/study' : '/practice?tab=diagnosis'}
                className="font-semibold text-[var(--accent-jade)] hover:underline"
              >
                {pathDiagnosis ? '查看书房 →' : '路径诊断 →'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 当下时辰 × 当前节气 双节律行 */}
      <section className="card-editorial overflow-hidden rounded-2xl border-l-4 border-l-[var(--accent-jade)]">
        <div className="grid items-start divide-y divide-[var(--border-color)] md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* 左：当下时辰 */}
          <div className="flex items-start justify-between gap-3 px-5 py-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-jade)]">
                  <Clock className="h-3.5 w-3.5" /> 当下 · {currentShichen.branch}（{currentShichen.timeRange}）
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {currentShichen.meridian} · 属{currentShichen.element}
                </span>
              </div>
              <div className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                {currentShichen.microPracticeTitle}
              </div>
              <p className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                {currentShichen.microPracticeGuide}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <Link
                to="/practice?tab=rhythm"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--accent-jade)]/40 bg-[color-mix(in_srgb,var(--accent-jade)_10%,var(--bg-surface))] px-3 py-1.5 text-xs font-semibold text-[var(--accent-jade)] transition hover:opacity-88"
              >
                子午节律盘 <ArrowRight className="h-3 w-3" />
              </Link>
              <Link
                to="/practice?tab=programs"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-amber)] hover:text-[var(--accent-amber)]"
              >
                7 日修习营 <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>

          {/* 右：当前节气 */}
          <div className="flex items-start justify-between gap-3 px-5 py-4">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${seasonAccent}) 14%, transparent)`,
                    color: `var(${seasonAccent})`,
                  }}
                >
                  <Sun className="h-3.5 w-3.5" /> 当前节气 · {currentSolarTerm.name}（{currentSolarTerm.approxDate}）
                </span>
                <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]">
                  {currentSolarTerm.seasonLabel}
                </span>
              </div>
              <div className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                {currentSolarTerm.organFocus}
              </div>
              <p className="line-clamp-1 text-xs text-[var(--text-secondary)]">
                {currentSolarTerm.climateNote}
              </p>
            </div>
            <Link
              to="/resonance?tab=solar"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition hover:opacity-88"
              style={{
                borderColor: `color-mix(in srgb, var(${seasonAccent}) 42%, var(--border-color))`,
                backgroundColor: `color-mix(in srgb, var(${seasonAccent}) 10%, var(--bg-surface))`,
                color: `var(${seasonAccent})`,
              }}
            >
              二十四节气 <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      {/* V5.0 此刻一键起修（自动融合时辰 × 节气 × 体质） */}
      <InstantPrescriptionPanel compact />

      {/* V4.0 / V5.0 快捷入口：排雷沙盒 & 易经动力学 & 东西方跨文明心灵对话 */}
      <section className="grid items-start gap-4 md:grid-cols-3">
        <Link
          to="/sandbox"
          className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-cinnabar)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,transparent)] text-[var(--accent-cinnabar)]">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                实修排雷与火候沙盒
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-cinnabar)]">
                V5.0 新馆
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              8 大经典偏差拓扑：模拟强压念头、追逐气感、盲目憋气的级联失衡，施方纠偏看边界。
            </p>
            <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-cinnabar)] transition group-hover:translate-x-0.5">
              进入排雷沙盒 <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>

        <Link
          to="/models?view=iching"
          className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-amber)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-amber)_14%,transparent)] text-[var(--accent-amber)]">
            <Orbit className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                易经处境与八卦模型
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-amber)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-amber)]">
                V4.0 新馆
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              去占卜化的系统动力学视角：演练八经卦身心象数与十组处境重卦的进退心法。
            </p>
            <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-amber)] transition group-hover:translate-x-0.5">
              进入易经实验室 <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>

        <Link
          to="/compare?mode=east-west"
          className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-indigo)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] text-[var(--accent-indigo)]">
            <Globe2 className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                东西方跨文明心灵对话
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-indigo)]">
                V4.0 对谈
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              8 组东西方思想史经典交锋：明辨深层共鸣与分殊边界，连接现代生命科学视角。
            </p>
            <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-indigo)] transition group-hover:translate-x-0.5">
              开启跨文明对照 <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* 四大脉络导览卡片 */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              四大东方修行脉络
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              条条大路通向身心整全：各有所长，互为印证
            </p>
          </div>
          <Link
            to="/compare"
            className="text-xs font-semibold text-[var(--accent-jade)] hover:underline"
          >
            横向实证对比 →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRADITIONS.map((tr) => {
            const done = tr.masterIds.filter((id) => completedMasters.includes(id)).length;
            const total = tr.masterIds.length;
            return (
              <Link
                key={tr.id}
                to={`/tradition/${tr.id}`}
                className="card-editorial group flex flex-col justify-between rounded-3xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
                style={{ borderTop: `3px solid var(${tr.accentVar})` }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="text-[11px] font-semibold tracking-wider uppercase"
                      style={{ color: `var(${tr.accentVar})` }}
                    >
                      {tr.englishName}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[11px] text-[var(--text-muted)]">
                      {total > 0 ? `${done}/${total} 师` : '待载入'}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial mt-2 text-xl font-bold text-[var(--text-primary)]">
                    {tr.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
                    {tr.subtitle}
                  </p>
                  <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[var(--text-muted)]">
                    {tr.summary}
                  </p>
                </div>
                <div
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold transition group-hover:translate-x-0.5"
                  style={{ color: `var(${tr.accentVar})` }}
                >
                  展开脉络全景 <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 五层身心生命科学总览导引 */}
      <section className="card-editorial rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-indigo)]">
              <Compass className="h-3.5 w-3.5" /> 统合架构 · 五层身心模型
            </span>
            <h2 className="font-serif-editorial mt-1 text-2xl font-bold text-[var(--text-primary)]">
              古今四脉，如何描述同一套人类身心？
            </h2>
          </div>
          <Link
            to="/models?id=five-sheaths-synthesis"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[color-mix(in_srgb,var(--accent-indigo)_12%,transparent)] px-3.5 py-2 text-xs font-semibold text-[var(--accent-indigo)] hover:opacity-85"
          >
            打开交互同心圆 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {FIVE_LAYERS_PREVIEW.map((layer, idx) => (
            <div
              key={layer.label}
              className="subtle-surface rounded-2xl p-4"
              style={{ borderLeft: `3px solid ${layer.color}` }}
            >
              <div className="text-[11px] font-bold" style={{ color: layer.color }}>
                第 {idx + 1} 层
              </div>
              <div className="font-serif-editorial mt-1 text-sm font-bold text-[var(--text-primary)]">
                {layer.label}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                {layer.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6 大旗舰互动图谱快捷入口 */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              六大旗舰交互式图谱
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              点击节点动态演练，从经络、识层到自主神经闭环一目了然
            </p>
          </div>
          <Link
            to="/models"
            className="text-xs font-semibold text-[var(--accent-jade)] hover:underline"
          >
            进入图谱博物馆 →
          </Link>
        </div>

        {/* V2.0 双重磅新图谱入口 */}
        <div className="grid items-start gap-4 md:grid-cols-2">
          <Link
            to="/models?view=lineage"
            className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-amber)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-amber)_14%,transparent)] text-[var(--accent-amber)]">
              <GitBranch className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  四脉合流法脉图
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-amber)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-amber)]">
                  V2.0 新馆
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                横跨五大时代 × 四大脉络泳道，全景追踪 24 位宗师直承关系与五大历史跨脉合流枢纽。
              </p>
              <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-amber)] transition group-hover:translate-x-0.5">
                展开法脉网络 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/models?view=anatomy"
            className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-jade)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]">
              <Scan className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  经络·脉轮·神经解剖图
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-jade)]">
                  V2.0 新馆
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                三套人体矢量图层独立开关叠加，8 大关键身心区同屏对照中医、瑜伽与现代神经实证。
              </p>
              <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-jade)] transition group-hover:translate-x-0.5">
                开启三维对照 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FLAGSHIP_MODEL_LIST.map((m) => (
            <Link
              key={m.id}
              to={`/models?id=${encodeURIComponent(m.id)}`}
              className="card-editorial group rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: `color-mix(in srgb, var(${m.accentVar}) 14%, transparent)`,
                    color: `var(${m.accentVar})`,
                  }}
                >
                  {m.shortTitle}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
              </div>
              <h3 className="font-serif-editorial mt-3 text-base font-bold text-[var(--text-primary)]">
                {m.title}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{m.subtitle}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* V3.5 沉浸式语音导引课 & 可观测身心微实验 / 实证证据库 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              沉浸导引与可观测实证
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              跟练语音声景全流程导引，并用脉搏心率、屏息耐受与文献矩阵亲证身心变化
            </p>
          </div>
          <Link
            to="/practice?tab=guided"
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--accent-jade)] hover:underline"
          >
            前往静心工坊 →
          </Link>
        </div>

        <div className="grid items-start gap-4 md:grid-cols-2">
          <Link
            to="/practice?tab=guided"
            className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-jade)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]">
              <Headphones className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  沉浸式语音导引课
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-jade)]">
                  V3.5 禅堂
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                六节全流程东方导引课：中文温和语声、颂钵木鱼提示与推荐声景自动淡入，支持全屏暗色禅意专注模式。
              </p>
              <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-jade)] transition group-hover:translate-x-0.5">
                开启随身禅堂 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <div className="card-editorial flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-indigo)] p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] text-[var(--accent-indigo)]">
              <Activity className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  可观测身心微实验 · 实证证据库
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-indigo)]">
                  V3.5 实证
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                轻点脉搏测算调息前后心率、BOLT 屏息耐受与止观走神追踪；对照 20 项分级临床与神经影像证据纠偏误区。
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <Link
                  to="/practice?tab=biolab"
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--accent-indigo)]/35 bg-[color-mix(in_srgb,var(--accent-indigo)_10%,var(--bg-surface))] px-3 py-1.5 text-xs font-semibold text-[var(--accent-indigo)] transition hover:opacity-88"
                >
                  <Activity className="h-3.5 w-3.5" /> 身心微实验 <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  to="/practice?tab=evidence"
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-jade)] hover:text-[var(--accent-jade)]"
                >
                  <FlaskConical className="h-3.5 w-3.5" /> 实证证据库 <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* V2.5 雅集共振与修心实验快捷入口 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-serif-editorial text-2xl font-bold text-[var(--text-primary)]">
              雅集共振与修心实验
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              从声律导引到公案机锋与烦恼炼金，将东方智慧化作可听可参的感官体证
            </p>
          </div>
          <Link
            to="/resonance"
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[var(--accent-lotus)] hover:underline"
          >
            进入雅集共振 →
          </Link>
        </div>

        <div className="grid items-start gap-4 md:grid-cols-2">
          <Link
            to="/resonance?tab=music"
            className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-lotus)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-lotus)_14%,transparent)] text-[var(--accent-lotus)]">
              <Music className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  五音疗疾 · 动功 · 体质 · 美学
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-lotus)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-lotus)]">
                  V2.5 雅集
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                拨响宫商角徵羽五音与古琴梵呗，演练八段锦与拜日式，自测中医 × 阿育吠陀体质并解码禅意留白。
              </p>
              <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-lotus)] transition group-hover:translate-x-0.5">
                聆听五音共振 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>

          <Link
            to="/resonance?tab=koan"
            className="card-editorial group flex items-start gap-4 rounded-2xl border-l-4 border-l-[var(--accent-cinnabar)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,transparent)] text-[var(--accent-cinnabar)]">
              <MessageSquareQuote className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif-editorial text-base font-bold text-[var(--text-primary)]">
                  公案剧场 · 烦恼炼金术
                </h3>
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-cinnabar)]">
                  V2.5 修心
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                参究六则经典公案两轮机锋抉择，或借四脉转识步骤炼化焦虑、怒意与倦怠，完成后集齐十方朱砂印记。
              </p>
              <span className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[var(--accent-cinnabar)] transition group-hover:translate-x-0.5">
                推门入公案场 <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* V4.5 收官快捷入口：概念星图 / 早晚课编排 / SRS 与费曼自测 */}
      <section className="grid items-start gap-4 md:grid-cols-3">
        <Link
          to="/models?view=starmap"
          className="card-editorial group flex items-start gap-3.5 rounded-2xl border-l-4 border-l-[var(--accent-lotus)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-lotus)_14%,transparent)] text-[var(--accent-lotus)]">
            <Network className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h2 className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                全站概念星图
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-lotus)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-lotus)]">
                V4.5 星轨
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              漫游 60 术语 × 24 宗师 × 16 经典 × 6 大模型关联网络。
            </p>
          </div>
        </Link>

        <Link
          to="/practice?tab=routine"
          className="card-editorial group flex items-start gap-3.5 rounded-2xl border-l-4 border-l-[var(--accent-jade)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] text-[var(--accent-jade)]">
            <ListChecks className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h2 className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                早晚课仪式编排
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-jade)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-jade)]">
                V4.5 仪式
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              自由编排调息、声景静坐与观照步骤，一键连贯执行。
            </p>
          </div>
        </Link>

        <Link
          to="/study?section=internalize"
          className="card-editorial group flex items-start gap-3.5 rounded-2xl border-l-4 border-l-[var(--accent-indigo)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--border-strong)]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] text-[var(--accent-indigo)]">
            <Brain className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h2 className="font-serif-editorial text-sm font-bold text-[var(--text-primary)]">
                SRS 闪卡与费曼自测
              </h2>
              <span className="shrink-0 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-indigo)_14%,transparent)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-indigo)]">
                V4.5 内化
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              间隔复习收藏法语与术语，用白话自测检验核心心法。
            </p>
          </div>
        </Link>
      </section>

      {/* 底部研习快捷入口 */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/reader"
          className="card-editorial flex items-start gap-3 rounded-2xl p-5 transition hover:border-[var(--accent-amber)]"
        >
          <BookOpenText className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-amber)]" />
          <div>
            <div className="font-serif-editorial font-bold text-[var(--text-primary)]">经典细读室</div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              逐段拆骨原文、白话、误读纠偏与自测检验题，支持 BYOK AI 扩展新经典。
            </p>
          </div>
        </Link>
        <Link
          to="/dialogue"
          className="card-editorial flex items-start gap-3 rounded-2xl p-5 transition hover:border-[var(--accent-cinnabar)]"
        >
          <MessageSquareQuote className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-cinnabar)]" />
          <div>
            <div className="font-serif-editorial font-bold text-[var(--text-primary)]">跨时空问道</div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              离线宗师圆桌剧本演绎，亦可接入个人 API 与 2–4 位宗师围绕你的议题实时交锋。
            </p>
          </div>
        </Link>
        <Link
          to="/study"
          className="card-editorial flex items-start gap-3 rounded-2xl p-5 transition hover:border-[var(--accent-jade)]"
        >
          <Compass className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent-jade)]" />
          <div>
            <div className="font-serif-editorial font-bold text-[var(--text-primary)]">个人修学书房</div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              集中管理打卡记录、路径诊断、收藏金句、个人批注与 JSON / Markdown 备份。
            </p>
          </div>
        </Link>
      </section>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Lock } from 'lucide-react';
import {
  evaluateUnlockedSeals,
  SEALS,
  type SealDefinition,
} from '../../data/alchemy';
import { usePractice } from '../../context/PracticeContext';

interface CarvedSealProps {
  seal: SealDefinition;
  unlocked: boolean;
  size?: number;
}

const CarvedSealSvg: React.FC<CarvedSealProps> = ({
  seal,
  unlocked,
  size = 76,
}) => {
  const chars = Array.from(seal.inscription.trim());
  const isRound = seal.shape === 'round';
  const isBaiwen = seal.style === 'baiwen';

  const inkColor = unlocked ? '#B6342A' : '#9B9488';
  const paperTint = isBaiwen ? '#F9F3E8' : unlocked ? '#FFFDF8' : 'transparent';

  const strokeColor = unlocked ? '#B6342A' : '#A69E92';
  const bgFill = isBaiwen
    ? unlocked
      ? '#B6342A'
      : 'rgba(132, 123, 110, 0.22)'
    : unlocked
      ? 'rgba(255, 252, 246, 0.94)'
      : 'rgba(132, 123, 110, 0.06)';
  const textFill = isBaiwen ? (unlocked ? paperTint : '#7C7468') : inkColor;

  // 传统篆刻竖排布局：4字从右至左两列两行；2–3字居中单竖列
  const renderChars = () => {
    if (chars.length === 4) {
      const positions = [
        { x: 67, y: 32, ch: chars[0] }, // 右上
        { x: 67, y: 68, ch: chars[1] }, // 右下
        { x: 33, y: 32, ch: chars[2] }, // 左上
        { x: 33, y: 68, ch: chars[3] }, // 左下
      ];
      return positions.map((p, idx) => (
        <text
          key={idx}
          x={p.x}
          y={p.y}
          fill={textFill}
          fontSize="18"
          fontWeight="700"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Noto Serif SC', 'Songti SC', 'STSong', serif"
        >
          {p.ch}
        </text>
      ));
    }

    if (chars.length === 3) {
      const positions = [
        { x: 50, y: 27, ch: chars[0] },
        { x: 50, y: 50, ch: chars[1] },
        { x: 50, y: 73, ch: chars[2] },
      ];
      return positions.map((p, idx) => (
        <text
          key={idx}
          x={p.x}
          y={p.y}
          fill={textFill}
          fontSize="14.5"
          fontWeight="700"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Noto Serif SC', 'Songti SC', 'STSong', serif"
        >
          {p.ch}
        </text>
      ));
    }

    // 2 字或 1 字
    return chars.map((ch, idx) => {
      const y = chars.length === 2 ? (idx === 0 ? 34 : 66) : 50;
      return (
        <text
          key={idx}
          x={50}
          y={y}
          fill={textFill}
          fontSize="20"
          fontWeight="700"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Noto Serif SC', 'Songti SC', 'STSong', serif"
        >
          {ch}
        </text>
      );
    });
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-label={`${seal.title}（${seal.inscription}）`}
      className={`shrink-0 transition-transform duration-200 ${
        unlocked ? 'drop-shadow-[0_1px_2px_rgba(182,52,42,0.22)]' : 'opacity-65'
      }`}
    >
      {isRound ? (
        <>
          <circle
            cx="50"
            cy="50"
            r="44"
            fill={bgFill}
            stroke={strokeColor}
            strokeWidth={isBaiwen ? 2 : 3.5}
            strokeDasharray={unlocked ? undefined : '4 3'}
          />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke={isBaiwen ? (unlocked ? 'rgba(249,243,232,0.45)' : 'rgba(124,116,104,0.3)') : strokeColor}
            strokeWidth="1"
            opacity={unlocked ? 0.8 : 0.45}
          />
          {/* 细微石印斑驳缺口 */}
          {unlocked && (
            <>
              <circle cx="14" cy="30" r="1.3" fill={isBaiwen ? paperTint : 'rgba(255,253,248,0.8)'} opacity="0.65" />
              <circle cx="87" cy="68" r="1.4" fill={isBaiwen ? paperTint : 'rgba(255,253,248,0.8)'} opacity="0.65" />
            </>
          )}
        </>
      ) : (
        <>
          <rect
            x="8"
            y="8"
            width="84"
            height="84"
            rx="8"
            fill={bgFill}
            stroke={strokeColor}
            strokeWidth={isBaiwen ? 2 : 3.5}
            strokeDasharray={unlocked ? undefined : '5 3'}
          />
          <rect
            x="14"
            y="14"
            width="72"
            height="72"
            rx="5"
            fill="none"
            stroke={isBaiwen ? (unlocked ? 'rgba(249,243,232,0.4)' : 'rgba(124,116,104,0.28)') : strokeColor}
            strokeWidth="1"
            opacity={unlocked ? 0.72 : 0.45}
          />
          {/* 细微印泥石蚀点 */}
          {unlocked && (
            <>
              <rect x="7" y="25" width="3.5" height="2" rx="1" fill="#F7F3EA" opacity="0.7" />
              <rect x="89" y="61" width="3.5" height="2" rx="1" fill="#F7F3EA" opacity="0.7" />
              <rect x="42" y="90" width="2.5" height="2.5" rx="1" fill="#F7F3EA" opacity="0.55" />
            </>
          )}
        </>
      )}

      {chars.length === 4 && (
        <line
          x1="50"
          y1="20"
          x2="50"
          y2="80"
          stroke={isBaiwen ? (unlocked ? 'rgba(249,243,232,0.22)' : 'rgba(124,116,104,0.18)') : strokeColor}
          strokeWidth="0.75"
          opacity={unlocked ? 0.45 : 0.35}
        />
      )}

      {renderChars()}
    </svg>
  );
};

export const SealGallery: React.FC = () => {
  const {
    completedMasters,
    completedClassics,
    practiceLogs,
    totalMinutes,
    streakDays,
    completedProgramDays,
    pathDiagnosis,
    completedKoans,
    completedAlchemy,
    constitutionResult,
    exploredResonanceAudio,
    bookmarkedQuotes,
  } = usePractice();

  const [selectedId, setSelectedId] = useState<string>(SEALS[0]?.id ?? '');

  const unlockedIds = useMemo(
    () =>
      evaluateUnlockedSeals({
        completedMastersCount: completedMasters.length,
        completedClassicsCount: completedClassics.length,
        practiceLogsCount: practiceLogs.length,
        totalMinutes,
        streakDays,
        completedProgramDaysCount: completedProgramDays.length,
        hasPathDiagnosis: Boolean(pathDiagnosis),
        completedKoansCount: completedKoans.length,
        completedAlchemyCount: completedAlchemy.length,
        hasConstitutionResult: Boolean(constitutionResult),
        exploredResonanceAudio,
        bookmarkedQuotesCount: bookmarkedQuotes.length,
      }),
    [
      completedMasters.length,
      completedClassics.length,
      practiceLogs.length,
      totalMinutes,
      streakDays,
      completedProgramDays.length,
      pathDiagnosis,
      completedKoans.length,
      completedAlchemy.length,
      constitutionResult,
      exploredResonanceAudio,
      bookmarkedQuotes.length,
    ],
  );

  const unlockedSet = useMemo(() => new Set(unlockedIds), [unlockedIds]);
  const activeSeal = SEALS.find((s) => s.id === selectedId) ?? SEALS[0];
  const activeUnlocked = activeSeal ? unlockedSet.has(activeSeal.id) : false;

  return (
    <section
      id="seal-gallery"
      className="card-editorial space-y-5 rounded-3xl p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-serif-editorial inline-flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
            <Award className="h-4.5 w-4.5 text-[var(--accent-cinnabar)]" /> 红泥篆刻印章匣
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            十方朱砂印记见证修学、实修、体证与参悟里程碑；点击任意印章展开释义与解锁条件。
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[color-mix(in_srgb,var(--accent-cinnabar)_12%,transparent)] px-3 py-1 text-xs font-semibold text-[var(--accent-cinnabar)]">
          已钤印 {unlockedIds.length} / {SEALS.length} 方
        </span>
      </div>

      {/* 10 方印章网格 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {SEALS.map((seal) => {
          const isUnlocked = unlockedSet.has(seal.id);
          const isActive = activeSeal?.id === seal.id;
          return (
            <button
              key={seal.id}
              type="button"
              onClick={() => setSelectedId(seal.id)}
              className={`subtle-surface flex flex-col items-center gap-2 rounded-2xl p-3.5 text-center transition ${
                isActive
                  ? 'ring-2 ring-[var(--accent-cinnabar)]'
                  : 'hover:-translate-y-0.5 hover:border-[var(--border-strong)]'
              }`}
            >
              <CarvedSealSvg seal={seal} unlocked={isUnlocked} size={68} />
              <div className="space-y-0.5">
                <div className="font-serif-editorial text-xs font-bold text-[var(--text-primary)]">
                  {seal.title}
                </div>
                <div
                  className="inline-flex items-center gap-1 text-[10px] font-medium"
                  style={{
                    color: isUnlocked
                      ? 'var(--accent-cinnabar)'
                      : 'var(--text-muted)',
                  }}
                >
                  {isUnlocked ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> 已钤印
                    </>
                  ) : (
                    <>
                      <Lock className="h-2.5 w-2.5" /> 待解锁
                    </>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 印章详释抽屉面板 */}
      {activeSeal && (
        <div
          className="animate-fade-up flex flex-wrap items-center gap-5 rounded-2xl border p-4 sm:p-5"
          style={{
            borderColor: activeUnlocked
              ? 'color-mix(in srgb, var(--accent-cinnabar) 40%, var(--border-color))'
              : 'var(--border-color)',
            backgroundColor: activeUnlocked
              ? 'color-mix(in srgb, var(--accent-cinnabar) 6%, var(--bg-surface))'
              : 'var(--bg-subtle)',
          }}
        >
          <CarvedSealSvg seal={activeSeal} unlocked={activeUnlocked} size={86} />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif-editorial text-lg font-bold text-[var(--text-primary)]">
                {activeSeal.title}
              </h3>
              <span className="shrink-0 whitespace-nowrap rounded-full border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]">
                {activeSeal.shape === 'round' ? '圆印' : '方印'} ·{' '}
                {activeSeal.style === 'baiwen' ? '白文' : '朱文'}
              </span>
              <span
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: activeUnlocked
                    ? 'color-mix(in srgb, var(--accent-cinnabar) 14%, transparent)'
                    : 'var(--bg-surface)',
                  color: activeUnlocked
                    ? 'var(--accent-cinnabar)'
                    : 'var(--text-muted)',
                }}
              >
                {activeUnlocked ? '已达成 · 朱砂钤印' : '未达成 · 待启封'}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-[13px]">
              {activeSeal.meaning}
            </p>
            <div className="text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-primary)]">解锁条件：</strong>
              {activeSeal.conditionText}
            </div>
          </div>
        </div>
      )}

      {/* 精简总览进度条 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)] pt-3 text-[11px] text-[var(--text-muted)]">
        <span>
          当前印匣指标：宗师 {completedMasters.length} ｜ 经典{' '}
          {completedClassics.length} ｜ 实修 {practiceLogs.length} 次（
          {totalMinutes} 分钟）｜ 连续 {streakDays} 天 ｜ 公案{' '}
          {completedKoans.length} ｜ 炼金 {completedAlchemy.length} ｜ 典藏金句{' '}
          {bookmarkedQuotes.length}
        </span>
      </div>
    </section>
  );
};

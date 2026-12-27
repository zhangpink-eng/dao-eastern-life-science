import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Activity,
  Award,
  Compass,
  Flame,
  Frame,
  MessageSquareQuote,
  Music,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { FiveTonesLab } from '../components/resonance/FiveTonesLab';
import { MovementGuide } from '../components/resonance/MovementGuide';
import { ConstitutionQuiz } from '../components/resonance/ConstitutionQuiz';
import { AestheticsDecoder } from '../components/resonance/AestheticsDecoder';
import { KoanTheater } from '../components/resonance/KoanTheater';
import { EmotionAlchemyLab } from '../components/resonance/EmotionAlchemyLab';
import { SolarTermsCompass } from '../components/resonance/SolarTermsCompass';
import { KOAN_CASES } from '../data/koans';
import {
  EMOTION_ALCHEMY_CASES,
  evaluateUnlockedSeals,
  SEALS,
} from '../data/alchemy';
import { usePractice } from '../context/PracticeContext';

type ResonanceTab =
  | 'music'
  | 'movement'
  | 'constitution'
  | 'aesthetics'
  | 'koan'
  | 'alchemy'
  | 'solar';

const VALID_TABS: ResonanceTab[] = [
  'music',
  'movement',
  'constitution',
  'aesthetics',
  'koan',
  'alchemy',
  'solar',
];

export const ResonancePage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab') as ResonanceTab | null;
  const activeTab: ResonanceTab =
    rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'music';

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

  const unlockedSealCount = useMemo(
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
      }).length,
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

  const tabs: Array<{
    id: ResonanceTab;
    label: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'music', label: '五音疗疾', icon: Music },
    { id: 'movement', label: '动功导引', icon: Activity },
    { id: 'constitution', label: '体质双自测', icon: Stethoscope },
    { id: 'aesthetics', label: '禅意美学', icon: Frame },
    { id: 'koan', label: '公案剧场', icon: MessageSquareQuote },
    { id: 'alchemy', label: '烦恼炼金术', icon: Flame },
    { id: 'solar', label: '节气养生', icon: Compass },
  ];

  const switchTab = (tab: ResonanceTab) => {
    setParams({ tab });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-lotus)]">
            <Sparkles className="h-4 w-4" /> 雅集共振 · 东方体证与心境实验室
          </div>
          <h1 className="font-serif-editorial text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            五音 · 导引 · 体质 · 美学 · 公案 · 炼心 · 节气
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            把东方智慧化作可听、可练、可测、可参、可转化的感官与心境实验室。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="subtle-surface flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3.5 py-2">
            <MessageSquareQuote className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
            <span>
              已参公案 <strong>{completedKoans.length}</strong>/{KOAN_CASES.length}
            </span>
          </div>
          <div className="subtle-surface flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3.5 py-2">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-cinnabar)]" />
            <span>
              已炼情绪 <strong>{completedAlchemy.length}</strong>/
              {EMOTION_ALCHEMY_CASES.length}
            </span>
          </div>
          <Link
            to="/study"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-2xl border border-[var(--accent-cinnabar)]/35 bg-[color-mix(in_srgb,var(--accent-cinnabar)_8%,var(--bg-surface))] px-3.5 py-2 font-semibold text-[var(--accent-cinnabar)] transition hover:opacity-88"
            title="前往书房查看红泥篆刻印章匣"
          >
            <Award className="h-3.5 w-3.5" />
            书房印匣 {unlockedSealCount}/{SEALS.length}
          </Link>
        </div>
      </header>

      {/* 七大实验室标签（响应式网格不挤爆） */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-subtle)] p-1.5 sm:grid-cols-4 lg:grid-cols-7">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => switchTab(id)}
            className={`inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2.5 text-xs font-semibold transition ${
              activeTab === id
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {activeTab === 'music' && <FiveTonesLab />}
      {activeTab === 'movement' && <MovementGuide />}
      {activeTab === 'constitution' && <ConstitutionQuiz />}
      {activeTab === 'aesthetics' && <AestheticsDecoder />}
      {activeTab === 'koan' && <KoanTheater />}
      {activeTab === 'alchemy' && <EmotionAlchemyLab />}
      {activeTab === 'solar' && <SolarTermsCompass />}
    </div>
  );
};

export type TraditionId = 'buddhism' | 'daoism' | 'confucianism' | 'yoga';

export type FlagshipModelId =
  | 'eight-consciousnesses'
  | 'microcosmic-orbit'
  | 'wang-yangming-mind'
  | 'eight-limbs-chakras'
  | 'five-sheaths-synthesis'
  | 'neuro-cultivation';

export type GlossaryLanguage = '古汉语' | '梵文' | '巴利文' | '梵/汉' | '现代科学';

export interface Tradition {
  id: TraditionId;
  name: string;
  shortName: string;
  englishName: string;
  subtitle: string;
  /** CSS 变量名，如 '--accent-amber' | '--accent-jade' | '--accent-cinnabar' | '--accent-lotus' */
  accentVar: string;
  coreGoal: string;
  summary: string;
  historicalArc: string;
  corePracticeMethods: string[];
  lifeScienceBridge: string;
  masterIds: string[];
}

export interface MasterSection {
  title: string;
  /** 支持 **加粗** 与 [[term-id|展示词]] 术语内联标记 */
  body: string;
}

export interface MasterPitfall {
  misconception: string;
  correction: string;
}

export interface MasterQuote {
  id: string;
  original: string;
  originalLang: string;
  vernacular: string;
  source: string;
  commentary: string;
}

export interface MasterWork {
  title: string;
  period?: string;
  summary: string;
}

export interface Master {
  id: string;
  name: string;
  title: string;
  period: string;
  traditionId: TraditionId;
  lineage: string;
  oneLineInsight: string;
  tagline: string;
  tags: string[];
  flagshipModelId?: FlagshipModelId;
  layer1: {
    dilemma: string;
    analogyTitle: string;
    analogy: string;
    coreTeachings: string[];
  };
  layer2: {
    sections: MasterSection[];
    pitfalls: MasterPitfall[];
  };
  layer3: {
    quotes: MasterQuote[];
    works: MasterWork[];
    practiceGuide: string;
  };
  lifeScienceNote: string;
  keyTermIds: string[];
  relatedMasters: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  original: string;
  language: GlossaryLanguage;
  pronunciation?: string;
  etymology: string;
  definition: string;
  practiceTip: string;
  traditionId?: TraditionId | 'science';
  relatedMasterIds: string[];
}

export interface ClassicPassageKeyWord {
  word: string;
  original?: string;
  gloss: string;
}

export interface ClassicMicroCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ClassicPassage {
  id: string;
  heading: string;
  original: string;
  originalLang?: string;
  vernacular: string;
  /** 逻辑与实修拆骨步骤 */
  structure: string[];
  keyWords: ClassicPassageKeyWord[];
  misreading: string;
  practiceNote?: string;
  microCheck?: ClassicMicroCheck;
}

export interface ClassicChapter {
  id: string;
  title: string;
  workTitle: string;
  originalWorkTitle?: string;
  traditionId: TraditionId;
  masterId: string;
  masterName: string;
  period: string;
  difficulty: '入门' | '进阶' | '深修';
  estimatedMinutes: number;
  intro: string;
  passages: ClassicPassage[];
}

export interface ComparisonDimension {
  dimension: string;
  values: Record<TraditionId, string>;
}

export interface ComparisonPreset {
  id: string;
  title: string;
  subtitle: string;
  question: string;
  traditions: TraditionId[];
  dimensions: ComparisonDimension[];
  synthesis: string;
}

export interface DialogueTurn {
  speakerId: string;
  speakerName: string;
  traditionId?: TraditionId;
  text: string;
}

export interface DialogueScript {
  id: string;
  title: string;
  subtitle: string;
  topic: string;
  participants: string[];
  setting: string;
  turns: DialogueTurn[];
  takeaway: string;
}

export interface PathQuizOption {
  label: string;
  description?: string;
  weights: Partial<Record<TraditionId, number>>;
}

export interface PathQuizQuestion {
  id: string;
  prompt: string;
  options: PathQuizOption[];
}

export interface ScenarioQuizOption {
  label: string;
  feedback: string;
  isRecommended?: boolean;
  traditionId?: TraditionId;
}

export interface ScenarioQuiz {
  id: string;
  title: string;
  traditionId: TraditionId;
  masterId?: string;
  scenario: string;
  question: string;
  options: ScenarioQuizOption[];
  keyInsight: string;
}

export type BreathPhaseType = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

export interface BreathingPhase {
  phase: BreathPhaseType;
  label: string;
  seconds: number;
  cue: string;
}

export interface BreathingPattern {
  id: string;
  name: string;
  subtitle: string;
  traditionId: TraditionId | 'science';
  benefit: string;
  physiologyNote: string;
  phases: BreathingPhase[];
  recommendedRounds: number;
}

export interface PracticeSessionLog {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  timestamp: number;
  type: 'meditation' | 'breathing' | 'reading' | 'contemplation';
  durationMinutes: number;
  patternId?: string;
  traditionId?: TraditionId | 'science';
  note?: string;
}

export interface QuoteBookmark {
  id: string;
  masterId: string;
  masterName: string;
  text: string;
  source: string;
}

export interface NoteRecord {
  text: string;
  updatedAt: number;
}

export interface ReadingAnnotation {
  text: string;
  updatedAt: number;
}

export interface PathDiagnosisResult {
  primaryTradition: TraditionId;
  secondaryTradition?: TraditionId;
  scores: Record<TraditionId, number>;
  completedAt: number;
}

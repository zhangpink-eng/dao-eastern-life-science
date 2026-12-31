import type { ShichenSlot } from './meridianClock';
import type { SolarTerm } from './solarTerms';
import type { DaoBgmSceneId } from '../services/naturalAudio';

export type MindStateId =
  | 'anxious'
  | 'fatigued'
  | 'overthinking'
  | 'melancholy'
  | 'insomnia'
  | 'focus';

export interface MindStateOption {
  id: MindStateId;
  label: string;
  shortDesc: string;
  accentVar: string;
  emojiHint: string;
}

export interface PrescriptionStep {
  id: string;
  phaseLabel: string;
  title: string;
  durationMinutes: number;
  spokenCue: string;
  detail: string;
  to: string;
  linkLabel: string;
}

export interface InstantPrescription {
  stateId: MindStateId;
  headline: string;
  rationale: string;
  totalMinutes: number;
  recommendedBgm: DaoBgmSceneId;
  steps: [PrescriptionStep, PrescriptionStep, PrescriptionStep];
  constitutionNote: string;
  contextTags: string[];
}

export const MIND_STATE_OPTIONS: MindStateOption[] = [
  {
    id: 'anxious',
    label: '焦虑紧绷',
    shortDesc: '心跳偏快 · 肩颈耸起',
    accentVar: '--accent-cinnabar',
    emojiHint: '松',
  },
  {
    id: 'overthinking',
    label: '思虑过重',
    shortDesc: '念头停不下来 · 脑内反刍',
    accentVar: '--accent-indigo',
    emojiHint: '止',
  },
  {
    id: 'fatigued',
    label: '昏沉倦怠',
    shortDesc: '精神涣散 · 气血偏滞',
    accentVar: '--accent-amber',
    emojiHint: '升',
  },
  {
    id: 'melancholy',
    label: '情绪郁结',
    shortDesc: '胸胁发闷 · 心绪低落',
    accentVar: '--accent-lotus',
    emojiHint: '疏',
  },
  {
    id: 'insomnia',
    label: '睡前难寐',
    shortDesc: '余兴未散 · 难以入静',
    accentVar: '--accent-indigo',
    emojiHint: '藏',
  },
  {
    id: 'focus',
    label: '静心明澈',
    shortDesc: '准备研读 · 深度工作',
    accentVar: '--accent-jade',
    emojiHint: '澄',
  },
];

interface BaseRecipe {
  headline: string;
  focusLine: string;
  recommendedBgm: DaoBgmSceneId;
  breath: {
    id: string;
    name: string;
    minutes: number;
    cue: string;
    detail: string;
  };
  guided: {
    id: string;
    name: string;
    minutes: number;
    cue: string;
    detail: string;
  };
  anchor: {
    label: string;
    name: string;
    minutes: number;
    cue: string;
    detail: string;
    to: string;
    linkLabel: string;
  };
}

const RECIPES: Record<MindStateId, BaseRecipe> = {
  anxious: {
    headline: '延长呼气 · 先卸警报再谈事',
    focusLine: '先用慢呼激活迷走神经，再让注意力落回脚底与双肩。',
    recommendedBgm: 'guqin-meditation',
    breath: {
      id: 'breath-478-science',
      name: '4-7-8 缓呼降压息',
      minutes: 3,
      cue: '我们先用三分钟稳住节奏。轻吸四拍，微停，再柔和吐气八拍，让双肩随着呼气一点点沉下去。',
      detail: '呼气拉长至吸气的两倍，快速降低交感神经兴奋度。',
    },
    guided: {
      id: 'session-body-scan',
      name: '全身扫描松弛导引',
      minutes: 5,
      cue: '现在把目光收向身体。从眉心、下颌，到胸口与手掌，不急着驱赶紧张，只是温柔地看见它正在松开。',
      detail: '逐部位觉察并释放隐蔽的肌肉防御张力。',
    },
    anchor: {
      label: '经络 · 导引',
      name: '调理脾胃须单举（安中降气）',
      minutes: 3,
      cue: '起身站稳，一掌上托，一掌下按，拉伸两胁与中焦，把浮在胸口的虚火引回丹田。',
      detail: '配合《黄帝内经》与八段锦收功，重建脚踏实地感。',
      to: '/resonance?tab=movement&move=move-separate-heaven',
      linkLabel: '前往动功跟练',
    },
  },
  overthinking: {
    headline: '止念归息 · 从叙事脑回到感官当下',
    focusLine: '不和念头搏斗，把认知带宽交还给鼻端温凉与身体支撑感。',
    recommendedBgm: 'guqin-meditation',
    breath: {
      id: 'breath-4262-buddhism',
      name: '安般念数息 4-2-6-2',
      minutes: 3,
      cue: '轻轻关注鼻端呼吸出入的微凉与微暖。走神时不用自责，只要温和地知道“想到了”，再回到这一口息。',
      detail: '降低默认模式网络（DMN）的过度反刍。',
    },
    guided: {
      id: 'session-anapanasati',
      name: '安般念止观微导引',
      minutes: 5,
      cue: '念头就像天上的云，你不必抓住它，也不必赶走它。安住在呼吸的起伏里，看它自己来去。',
      detail: '练就“于念而不染”的清醒观察位。',
    },
    anchor: {
      label: '原典 · 排雷',
      name: '精读《六祖坛经》无念品',
      minutes: 4,
      cue: '接下来阅读坛经无念心法，明白真正的清静不是空脑发呆，而是心里有念却不被卷走。',
      detail: '配合原典细读与排雷沙盒，避免掉入强行压念误区。',
      to: '/sandbox?case=trap-force-no-thought',
      linkLabel: '打开排雷沙盒',
    },
  },
  fatigued: {
    headline: '宣发清阳 · 唤醒脊柱与呼吸活力',
    focusLine: '昏沉时不建议直接闭眼静坐，先以动功与平衡调息提振清明。',
    recommendedBgm: 'bamboo-study',
    breath: {
      id: 'breath-4462-yoga',
      name: '瑜伽平衡醒神息 4-4-6-2',
      minutes: 3,
      cue: '端坐挺脊，下颌微收。饱满吸气展开肋骨，微停感受胸腔敞开，再均匀呼出，点亮前额的清明。',
      detail: '通过均匀节律唤醒警觉度而不致心慌。',
    },
    guided: {
      id: 'session-dao-standing',
      name: '道家松静站桩提神',
      minutes: 4,
      cue: '双脚与肩同宽，微屈膝盖，头顶虚悬。像一棵大树稳稳扎根大地，静静感受气息重新流动起来。',
      detail: '温和激活下肢循环与本体觉，扫除午后困顿。',
    },
    anchor: {
      label: '动功 · 升阳',
      name: '双手托天理三焦 / 拜日式',
      minutes: 4,
      cue: '随吸气缓缓上托双手，伸展整个脊柱与三焦经络，吐气松沉落回体侧，动作舒展连贯。',
      detail: '以筋骨伸展带动微循环，迅速恢复头脑清爽。',
      to: '/resonance?tab=movement&move=move-hold-sky',
      linkLabel: '跟随动功图解',
    },
  },
  melancholy: {
    headline: '疏肝理气 · 让闷住的情绪重新流动',
    focusLine: '先用舒展胸胁的动作打开淤塞，再以慈心安住温柔承接。',
    recommendedBgm: 'bamboo-study',
    breath: {
      id: 'breath-5272-daoism',
      name: '道家绵长吐故息 5-2-7-2',
      minutes: 3,
      cue: '吸气时想象清风充盈胸胁，呼气时像叹息一样，把沉闷与委屈轻柔地交给脚下的大地。',
      detail: '柔和释放膈肌紧张与胸口堵闷感。',
    },
    guided: {
      id: 'session-metta',
      name: '慈心安住观导引',
      minutes: 5,
      cue: '把一只手轻放胸口，默念一句：愿我此刻被温柔以待，愿我安然、自在。不需要强装开心，允许自己真实。',
      detail: '培养自我关怀（Self-Compassion），化解孤立感。',
    },
    anchor: {
      label: '雅集 · 炼心',
      name: '烦恼炼金术 / 摇头摆尾疏郁',
      minutes: 4,
      cue: '也可以前往雅集的烦恼炼金术，把此刻的胸闷记录下来，用觉察把它转化为新的滋养。',
      detail: '结合动功开胸与情绪重评，温和疏解肝郁。',
      to: '/resonance?tab=alchemy',
      linkLabel: '进入烦恼炼金术',
    },
  },
  insomnia: {
    headline: '敛阳归藏 · 关机减速准备深眠',
    focusLine: '睡前重在停止复盘与分析，让神经系统收到安全的“夜间关机”信号。',
    recommendedBgm: 'night-rain-zen',
    breath: {
      id: 'breath-478-science',
      name: '枕上 4-7-8 助眠息',
      minutes: 3,
      cue: '调暗灯光，仰卧或半靠。缓慢吸气四拍，温柔停顿，绵长呼气八拍，让每一次呼气都更沉一点。',
      detail: '降低心率与核心警觉度，迎接褪黑素节律。',
    },
    guided: {
      id: 'session-sleep-shutdown',
      name: '睡前关机内观导引',
      minutes: 6,
      cue: '今天所有未完的事情，都先轻轻搁在门外。现在唯一需要做的，是感受被褥的温度与呼吸的安宁。',
      detail: '放下日间任务挂念，平稳过渡到慢波睡眠。',
    },
    anchor: {
      label: '原典 · 安神',
      name: '听读《清静经》入静章',
      minutes: 3,
      cue: '最后用一段平缓的清静经吟诵收尾，不再思考字义，只把声音当作轻柔的夜雨陪你入眠。',
      detail: '自然人声配合夜雨禅堂音轨，自动淡出收尾。',
      to: '/reader/qingjing-jing',
      linkLabel: '进入清静经细读',
    },
  },
  focus: {
    headline: '收摄心神 · 打开高密度研读心流',
    focusLine: '先用四拍等长稳心息清空缓存，再切入清醒而从容的深度专注态。',
    recommendedBgm: 'bamboo-study',
    breath: {
      id: 'breath-4444-confucianism',
      name: '儒家箱式稳心息 4-4-4-4',
      minutes: 2,
      cue: '坐姿端正，吸气四拍，止息四拍，呼气四拍，空停四拍。像古砚研墨一样，让心意凝定下来。',
      detail: '快速平衡交感与副交感张力，建立稳定心锚。',
    },
    guided: {
      id: 'session-desk-calm',
      name: '案头静心开卷导引',
      minutes: 4,
      cue: '此刻只留手边一件事。呼吸平稳，目光清亮，带着好奇而非焦虑进入接下来的阅读或创作。',
      detail: '三分钟清理后台杂讯，减少任务切换损耗。',
    },
    anchor: {
      label: '原典 · 研读',
      name: '展开《大学》或《传习录》',
      minutes: 5,
      cue: '心定而后能静，静而后能安，安而后能虑。现在可以开始你今天的深度阅读或书写。',
      detail: '直达经典细读室，开启竹林洞箫背景伴读。',
      to: '/reader/daxue-chapter-one',
      linkLabel: '前往经典细读',
    },
  },
};

export function buildInstantPrescription(params: {
  stateId: MindStateId;
  shichen: ShichenSlot;
  solarTerm: SolarTerm;
  constitutionSummary?: { tcmName?: string; doshaName?: string; tip?: string } | null;
}): InstantPrescription {
  const { stateId, shichen, solarTerm, constitutionSummary } = params;
  const base = RECIPES[stateId];
  const isLateNight = shichen.startHour >= 21 || shichen.startHour < 5;

  const constitutionNote = constitutionSummary?.tcmName
    ? `结合你已测体质「${constitutionSummary.tcmName}${constitutionSummary.doshaName ? ` · ${constitutionSummary.doshaName}` : ''}」：${constitutionSummary.tip ?? '以温和顺应、量力而行为要，避免猛烈憋气或寒凉刺激。'}`
    : `提示：在「雅集 · 体质双自测」完成评估后，处方会自动融入你的体质调护偏好。`;

  const rationale = isLateNight
    ? `${shichen.branch}（${shichen.meridian}）阳气内收，遇${solarTerm.name}「${solarTerm.seasonLabel}」气候，${base.focusLine} 晚间已自动偏重柔缓收敛。`
    : `${shichen.branch}（${shichen.meridian}）× ${solarTerm.name}（${solarTerm.seasonLabel}）当令：${base.focusLine}`;

  const totalMinutes =
    base.breath.minutes + base.guided.minutes + base.anchor.minutes;

  return {
    stateId,
    headline: base.headline,
    rationale,
    totalMinutes,
    recommendedBgm: isLateNight ? 'night-rain-zen' : base.recommendedBgm,
    constitutionNote,
    contextTags: [
      `${shichen.branch} · ${shichen.organ}经`,
      `${solarTerm.name} · ${solarTerm.seasonLabel}`,
      ...(constitutionSummary?.tcmName ? [`体质：${constitutionSummary.tcmName}`] : []),
    ],
    steps: [
      {
        id: 'step-breath',
        phaseLabel: '第一步 · 调息定心',
        title: base.breath.name,
        durationMinutes: base.breath.minutes,
        spokenCue: base.breath.cue,
        detail: base.breath.detail,
        to: `/practice?tab=breathing&pattern=${base.breath.id}`,
        linkLabel: '去呼吸调息',
      },
      {
        id: 'step-guided',
        phaseLabel: '第二步 · 自然人声导引',
        title: base.guided.name,
        durationMinutes: base.guided.minutes,
        spokenCue: base.guided.cue,
        detail: base.guided.detail,
        to: `/practice?tab=guided&session=${base.guided.id}`,
        linkLabel: '进沉浸导引课',
      },
      {
        id: 'step-anchor',
        phaseLabel: `第三步 · ${base.anchor.label}`,
        title: base.anchor.name,
        durationMinutes: base.anchor.minutes,
        spokenCue: base.anchor.cue,
        detail: base.anchor.detail,
        to: base.anchor.to,
        linkLabel: base.anchor.linkLabel,
      },
    ],
  };
}

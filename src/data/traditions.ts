import type { Tradition, TraditionId } from '../types/cultivation';

export const TRADITIONS: Tradition[] = [
  {
    id: 'buddhism',
    name: '佛家 · 禅与唯识',
    shortName: '佛家',
    englishName: 'Buddhism · Chan & Yogacara',
    subtitle: '观心照妄，转识成智',
    accentVar: '--accent-amber',
    coreGoal: '明心见性，离苦得乐',
    summary:
      '以缘起无我为认知底座，通过精准的心识分析（唯识）与止观双运的觉察训练，看清情绪、念头与自我叙事如何自动生成，从而从惯性执着中解脱，生起清醒而稳定的慈悲。',
    historicalArc:
      '原始佛教（四圣谛、八正道与正念内观）→ 印度大乘中观（缘起性空）与唯识（八识心识学）→ 中国天台止观、禅宗明心见性及阿底峡菩提心修心传统',
    corePracticeMethods: [
      '安般念呼吸觉察',
      '奢摩他止定训练',
      '毗婆舍那内观照察',
      '止观双运与话头/默照禅',
      '自他交换（菩提心修心）',
    ],
    lifeScienceBridge:
      '高度对应默认模式网络（DMN）的过度反刍静默、元认知解离（将想法视为心理事件而非事实）、岛叶内感受精度提升，以及慈悲冥想对亲社会情绪与长期神经可塑性的重塑。',
    masterIds: ['shakyamuni', 'nagarjuna', 'vasubandhu', 'zhiyi', 'huineng', 'atisha'],
  },
  {
    id: 'daoism',
    name: '道家 · 内丹与养生',
    shortName: '道家',
    englishName: 'Daoism · Neidan & Yangsheng',
    subtitle: '致虚守静，性命双修',
    accentVar: '--accent-jade',
    coreGoal: '返璞归真，与道合真',
    summary:
      '把身心视为与昼夜四时同频的活体生态，主张顺势而为、省耗保真。从先秦老庄的致虚心斋、医家的起居吐纳，到宋元内丹的性命双修，本质上都是借由松沉、呼吸与内观恢复身心自愈节律。',
    historicalArc:
      '先秦老庄（无为自然、心斋坐忘）→ 秦汉医道（黄帝内经恬淡虚无、四季养生）→ 魏晋隋唐守一胎息与导引 → 宋元南北宗内丹学（精气神转化与性命双修）',
    corePracticeMethods: [
      '致虚守静与心斋坐忘',
      '顺时起居与节欲保精',
      '深缓腹式呼吸与胎息',
      '守一存神与丹田觉察',
      '小周天意气导引（躯干循环注意训练）',
    ],
    lifeScienceBridge:
      '直接切中自主神经系统平衡、迷走神经张力与呼吸性窦性心律不齐（RSA）、心率变异性（HRV）共振节律，以及缓释压力激素、改善睡眠与躯体内感受调节。',
    masterIds: ['laozi', 'zhuangzi', 'huangdi-qibo', 'gehong', 'lv-dongbin', 'zhang-boduan'],
  },
  {
    id: 'confucianism',
    name: '儒家 · 心学与工夫',
    shortName: '儒家',
    englishName: 'Confucianism · Mind-Heart Cultivation',
    subtitle: '格物致知，事上磨练',
    accentVar: '--accent-cinnabar',
    coreGoal: '致良知，内圣外王',
    summary:
      '不离开家庭、职场与公共责任，反而把日常人伦现场当作最真实的道场。通过主敬静坐涵养未发之中的定力，借助慎独省察与事上磨练，让内在良知与外在行动达成高度一致。',
    historicalArc:
      '先秦孔孟与思孟学派（仁义礼智、浩然之气、慎独中和）→ 宋代理学（周敦颐主静立人极、朱熹居敬穷理格物）→ 明代阳明心学（致良知、知行合一、事上磨练）',
    corePracticeMethods: [
      '静坐涵养喜怒哀乐未发气象',
      '主敬收敛分散注意力',
      '慎独与微念省察克治',
      '格物穷理与日常读书涵泳',
      '事上磨练实现知行合一',
    ],
    lifeScienceBridge:
      '呼应前额叶皮层对边缘系统的自上而下情绪调控、道德判断与行为一致性减少认知失调、共情神经回路培养，以及将价值观转化为习惯的长期执行功能训练。',
    masterIds: ['confucius', 'mencius', 'zengzi-zisi', 'zhou-dunyi', 'zhu-xi', 'wang-yangming'],
  },
  {
    id: 'yoga',
    name: '瑜伽 · 八支与脉轮',
    shortName: '瑜伽',
    englishName: 'Yoga · Ashtanga & Prana',
    subtitle: '调身调息，制感入定',
    accentVar: '--accent-lotus',
    coreGoal: '心意波动止息，三摩地澄明',
    summary:
      '以阶梯化、极富工程感的方式整合人类身心的粗重与精微层面：先以伦理自律减噪，再借体式与调息稳固躯干与呼吸，随后收摄感官、层层入定，最终在清醒觉知中超越碎片化念头。',
    historicalArc:
      '奥义书五鞘与梵我哲学 → 帕坦伽利《瑜伽经》八支经典体系 → 商羯罗不二论真我辨析 → 哈他瑜伽身息调练 → 近现代辨喜、马哈希与克里希那玛查雅的整合与呼吸治疗复兴',
    corePracticeMethods: [
      '持戒与精进（伦理与生活节律）',
      '体式与筋膜本体觉察',
      '调息法（Pranayama）节律调控',
      '制感（Pratyahara）向内收摄注意',
      '专注、禅定、三摩地与真我参究',
    ],
    lifeScienceBridge:
      '与本体感觉和筋膜张力反馈、化学感受器驱动的二氧化碳耐受训练、慢呼吸诱导的副交感优势切换，以及深度专注时的心流状态与脑电同步高度互证。',
    masterIds: [
      'patanjali',
      'shankara',
      'svatmarama',
      'ramana-maharshi',
      'vivekananda',
      'krishnamacharya',
    ],
  },
];

export const TRADITION_MAP: Record<TraditionId, Tradition> = TRADITIONS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TraditionId, Tradition>,
);

// 中医六型体质与阿育吠陀三 Dosha 双维测评数据

export type TcmConstitutionId =
  | 'balanced'
  | 'qi-deficiency'
  | 'yang-deficiency'
  | 'yin-deficiency'
  | 'qi-stagnation'
  | 'phlegm-damp';

export type DoshaId = 'vata' | 'pitta' | 'kapha';

export interface ConstitutionResult {
  tcmPrimary: TcmConstitutionId;
  tcmSecondary?: TcmConstitutionId;
  doshaPrimary: DoshaId;
  doshaScores: Record<DoshaId, number>;
  completedAt: number;
}

export interface ConstitutionQuestion {
  id: string;
  prompt: string;
  dimension: string;
  options: Array<{
    label: string;
    tcmWeights: Partial<Record<TcmConstitutionId, number>>;
    doshaWeights: Partial<Record<DoshaId, number>>;
  }>;
}

export interface TcmProfile {
  id: TcmConstitutionId;
  name: string;
  tagline: string;
  signs: string[];
  dietTip: string;
  lifestyleTip: string;
  recommendedPatternId: string;
  recommendedMovementId: string;
}

export interface DoshaProfile {
  id: DoshaId;
  name: string;
  elements: string;
  accentVar: string;
  balancedTraits: string;
  imbalanceSigns: string;
  balancingKey: string;
}

export const CONSTITUTION_QUESTIONS: ConstitutionQuestion[] = [
  {
    id: 'cq-energy',
    prompt: '回顾近一个月，你白天整体的精力状态更接近哪一种？',
    dimension: '元气精力',
    options: [
      {
        label: '精力匀称，做事后休息片刻便能恢复如常',
        tcmWeights: { balanced: 3 },
        doshaWeights: { pitta: 1, kapha: 1 },
      },
      {
        label: '容易乏力气短，说话多了或爬两层楼就觉得累',
        tcmWeights: { 'qi-deficiency': 3, 'yang-deficiency': 1 },
        doshaWeights: { vata: 2 },
      },
      {
        label: '午后偏沉重困倦，像裹了一层湿毛巾不太利索',
        tcmWeights: { 'phlegm-damp': 3, 'qi-deficiency': 1 },
        doshaWeights: { kapha: 3 },
      },
      {
        label: '忽高忽低，有时急躁冲刺，有时突然心累断电',
        tcmWeights: { 'qi-stagnation': 2, 'yin-deficiency': 1 },
        doshaWeights: { vata: 2, pitta: 2 },
      },
    ],
  },
  {
    id: 'cq-temp',
    prompt: '对于冷暖环境变化，你的身体通常作何反应？',
    dimension: '寒热耐受',
    options: [
      {
        label: '冬不极怕冷、夏不极怕热，四季适应度不错',
        tcmWeights: { balanced: 3 },
        doshaWeights: { kapha: 1 },
      },
      {
        label: '明显怕冷，空调房或秋冬常手脚冰凉',
        tcmWeights: { 'yang-deficiency': 3, 'qi-deficiency': 1 },
        doshaWeights: { vata: 3 },
      },
      {
        label: '怕热易烦，尤其下午或夜间容易手脚心发烫',
        tcmWeights: { 'yin-deficiency': 3 },
        doshaWeights: { pitta: 3 },
      },
      {
        label: '闷热潮湿天最难受，总觉得胸闷发黏',
        tcmWeights: { 'phlegm-damp': 3, 'qi-stagnation': 1 },
        doshaWeights: { kapha: 2, pitta: 1 },
      },
    ],
  },
  {
    id: 'cq-sleep',
    prompt: '你近期的入睡情况与夜间睡眠体验如何？',
    dimension: '睡眠质量',
    options: [
      {
        label: '上床不久就能睡着，晨起清醒舒畅',
        tcmWeights: { balanced: 3 },
        doshaWeights: { kapha: 2 },
      },
      {
        label: '思绪不停翻涌，入睡难且多梦易醒',
        tcmWeights: { 'qi-stagnation': 3, 'yin-deficiency': 1 },
        doshaWeights: { vata: 3 },
      },
      {
        label: '易醒且心烦口干，凌晨有时烘热睡不踏实',
        tcmWeights: { 'yin-deficiency': 3 },
        doshaWeights: { pitta: 3 },
      },
      {
        label: '睡眠时间不少，但早上醒来仍旧头昏发沉',
        tcmWeights: { 'phlegm-damp': 3, 'qi-deficiency': 1 },
        doshaWeights: { kapha: 3 },
      },
    ],
  },
  {
    id: 'cq-digestion',
    prompt: '饭后的消化与腹部感受，哪一项最贴合你？',
    dimension: '脾胃运化',
    options: [
      {
        label: '胃口平稳，消化顺畅，大便成形规律',
        tcmWeights: { balanced: 3 },
        doshaWeights: { pitta: 1, kapha: 1 },
      },
      {
        label: '吃一点冷饮或生冷食物就容易胃凉腹泻',
        tcmWeights: { 'yang-deficiency': 3, 'qi-deficiency': 1 },
        doshaWeights: { vata: 2 },
      },
      {
        label: '嘴里常觉发黏或偏淡，饭后腹胀、大便易粘马桶',
        tcmWeights: { 'phlegm-damp': 3 },
        doshaWeights: { kapha: 3 },
      },
      {
        label: '情绪一紧张就胃口差、胀气或咽部像梗着东西',
        tcmWeights: { 'qi-stagnation': 3 },
        doshaWeights: { vata: 3 },
      },
    ],
  },
  {
    id: 'cq-emotion',
    prompt: '面对突发压力或人际摩擦时，你的内在情绪偏向？',
    dimension: '情志节律',
    options: [
      {
        label: '会有波动但能较快平复，不大往死胡同里钻',
        tcmWeights: { balanced: 3 },
        doshaWeights: { kapha: 2 },
      },
      {
        label: '容易莫名叹气、郁闷压抑或反复在脑中反刍',
        tcmWeights: { 'qi-stagnation': 3 },
        doshaWeights: { vata: 2, pitta: 1 },
      },
      {
        label: '火气来得快，容易急躁冲动、嫌事情太慢',
        tcmWeights: { 'yin-deficiency': 2, 'qi-stagnation': 1 },
        doshaWeights: { pitta: 3 },
      },
      {
        label: '偏向隐忍拖延、提不起劲去处理改变',
        tcmWeights: { 'qi-deficiency': 2, 'phlegm-damp': 2 },
        doshaWeights: { kapha: 3 },
      },
    ],
  },
  {
    id: 'cq-skin-mouth',
    prompt: '你的皮肤、唇舌与津液状态常见哪种表现？',
    dimension: '肤质津液',
    options: [
      {
        label: '面色润泽，不常起皮也不泛油光',
        tcmWeights: { balanced: 3 },
        doshaWeights: { kapha: 1 },
      },
      {
        label: '皮肤偏干、易起屑，口唇常需补水润唇',
        tcmWeights: { 'yin-deficiency': 3 },
        doshaWeights: { vata: 3 },
      },
      {
        label: '额头鼻翼易出油或长痘，舌苔偏厚腻',
        tcmWeights: { 'phlegm-damp': 3 },
        doshaWeights: { kapha: 2, pitta: 2 },
      },
      {
        label: '面色偏淡白或易泛倦意，稍动即出虚汗',
        tcmWeights: { 'qi-deficiency': 3, 'yang-deficiency': 1 },
        doshaWeights: { vata: 1 },
      },
    ],
  },
  {
    id: 'cq-body-frame',
    prompt: '若客观描述你的体态与肌肉线条倾向，最接近？',
    dimension: '形体特质',
    options: [
      {
        label: '体态匀称，体重波动不大',
        tcmWeights: { balanced: 3 },
        doshaWeights: { pitta: 2 },
      },
      {
        label: '偏清瘦单薄，关节相对明显，很难长胖',
        tcmWeights: { 'yin-deficiency': 2, 'qi-deficiency': 1 },
        doshaWeights: { vata: 3 },
      },
      {
        label: '骨架结实、较容易水肿或腰腹囤积柔软脂肪',
        tcmWeights: { 'phlegm-damp': 3, 'yang-deficiency': 1 },
        doshaWeights: { kapha: 3 },
      },
      {
        label: '肩颈偏紧、线条中等偏紧实，劳累后肌肉易僵硬',
        tcmWeights: { 'qi-stagnation': 2 },
        doshaWeights: { pitta: 3 },
      },
    ],
  },
  {
    id: 'cq-mind-pace',
    prompt: '日常思考与做事节奏，你最自然的惯性是？',
    dimension: '心智节律',
    options: [
      {
        label: '稳扎稳打，喜欢按部就班把事做扎实',
        tcmWeights: { balanced: 2, 'phlegm-damp': 1 },
        doshaWeights: { kapha: 3 },
      },
      {
        label: '点子飞快、联想跳跃，但容易同时开很多坑',
        tcmWeights: { 'qi-stagnation': 2, 'qi-deficiency': 1 },
        doshaWeights: { vata: 3 },
      },
      {
        label: '目标锐利、执行果决，常把自己排得很满',
        tcmWeights: { 'yin-deficiency': 2 },
        doshaWeights: { pitta: 3 },
      },
      {
        label: '需要较长暖机时间，一旦进入轨道就能持久推进',
        tcmWeights: { 'yang-deficiency': 1, 'qi-deficiency': 1 },
        doshaWeights: { kapha: 2 },
      },
    ],
  },
  {
    id: 'cq-sweat-voice',
    prompt: '声音气息与出汗特点中，哪一项最像平时状态？',
    dimension: '气机表征',
    options: [
      {
        label: '声音平和清晰，适量运动后微微出汗觉舒爽',
        tcmWeights: { balanced: 3 },
        doshaWeights: { kapha: 1, pitta: 1 },
      },
      {
        label: '声音偏低轻，没干重活也容易冒汗且易感冒',
        tcmWeights: { 'qi-deficiency': 3 },
        doshaWeights: { vata: 2 },
      },
      {
        label: '平时出汗不算少，略闷热便觉焦躁口渴',
        tcmWeights: { 'yin-deficiency': 2, 'phlegm-damp': 1 },
        doshaWeights: { pitta: 3 },
      },
      {
        label: '手脚易冷且不太容易出汗，遇风易肩背发凉',
        tcmWeights: { 'yang-deficiency': 3 },
        doshaWeights: { vata: 2 },
      },
    ],
  },
  {
    id: 'cq-recovery',
    prompt: '熬夜或连续高强度工作后，你最典型的不适信号是？',
    dimension: '耗损反馈',
    options: [
      {
        label: '补觉一晚后大多恢复如初，很少留尾巴',
        tcmWeights: { balanced: 3 },
        doshaWeights: { kapha: 2 },
      },
      {
        label: '心慌耳鸣、眼干上火、嘴里冒溃疡',
        tcmWeights: { 'yin-deficiency': 3 },
        doshaWeights: { pitta: 3 },
      },
      {
        label: '胸口闷堵、莫名想叹气或不想回任何人消息',
        tcmWeights: { 'qi-stagnation': 3 },
        doshaWeights: { vata: 2 },
      },
      {
        label: '整个人发虚怕冷，只想蜷着喝热水不动弹',
        tcmWeights: { 'yang-deficiency': 2, 'qi-deficiency': 2 },
        doshaWeights: { vata: 2, kapha: 1 },
      },
    ],
  },
];

export const TCM_PROFILES: Record<TcmConstitutionId, TcmProfile> = {
  balanced: {
    id: 'balanced',
    name: '平和质',
    tagline: '阴阳调和，气血充沛，贵在顺时守常',
    signs: ['精力稳定耐劳', '睡眠深沉清醒', '寒热耐受均衡', '情绪弹性良好'],
    dietTip: '饮食以五谷蔬果均衡为宜，七八分饱，不过度偏食寒凉或燥辣。',
    lifestyleTip: '保持规律作息与四季适度运动，以静立与慢呼吸养护先天本底。',
    recommendedPatternId: 'breath-4444-confucianism',
    recommendedMovementId: 'move-taiji-standing',
  },
  'qi-deficiency': {
    id: 'qi-deficiency',
    name: '气虚质',
    tagline: '元气偏薄，易乏气短，重在培土补虚',
    signs: ['言少声低易累', '活动易出虚汗', '换季易感风寒', '饭后偶觉困倦'],
    dietTip: '宜温软易消化之食，如山药、小米、黄芪炖汤与红枣，少食冰饮与生冷瓜果。',
    lifestyleTip: '切忌剧烈大汗消耗，选择和缓导引与午间十五分钟静闭养神。',
    recommendedPatternId: 'breath-5272-daoism',
    recommendedMovementId: 'move-hold-sky',
  },
  'yang-deficiency': {
    id: 'yang-deficiency',
    name: '阳虚质',
    tagline: '火候不足，畏寒肢冷，重在温煦扶阳',
    signs: ['手足常感微凉', '偏爱温热饮食', '寒凉易致腹泻', '冬季尤其嗜睡'],
    dietTip: '可适量配用生姜、肉桂、羊肉、核桃等温阳食材，晨起一杯温水胜过冷果汁。',
    lifestyleTip: '多晒背腹早晨日光，避免露脐赤脚吹空调，睡前以热水泡脚十五分钟。',
    recommendedPatternId: 'breath-4462-yoga',
    recommendedMovementId: 'move-sun-salutation',
  },
  'yin-deficiency': {
    id: 'yin-deficiency',
    name: '阴虚质',
    tagline: '津液偏亏，虚火易浮，重在滋润潜阳',
    signs: ['口干唇燥皮肤偏干', '手足心偏热', '入睡晚易多梦', '急躁易上火'],
    dietTip: '宜选银耳、百合、梨、黑芝麻等甘凉润燥之品，减少烧烤、油炸与浓烈咖啡因。',
    lifestyleTip: '子时前务必卧床养阴，练习长呼气调息，让上浮虚火顺势沉降。',
    recommendedPatternId: 'breath-4262-buddhism',
    recommendedMovementId: 'move-shake-head',
  },
  'qi-stagnation': {
    id: 'qi-stagnation',
    name: '气郁质',
    tagline: '疏泄不畅，思虑缠结，重在条达宽胸',
    signs: ['常不自觉叹气', '胸胁或咽部发堵', '遇事易反刍焦虑', '睡眠浅易早醒'],
    dietTip: '可常饮玫瑰陈皮茶、佛手或白萝卜汤以轻宣理气，避免过量重油甜腻壅滞中焦。',
    lifestyleTip: '每天至少外出快走或伸展胸胁二十分钟，配合角音雅乐与书写疏解郁结。',
    recommendedPatternId: 'breath-478-science',
    recommendedMovementId: 'move-draw-bow',
  },
  'phlegm-damp': {
    id: 'phlegm-damp',
    name: '痰湿质',
    tagline: '水湿停聚，身重倦困，重在健脾化浊',
    signs: ['晨起头沉眼肿', '口黏苔厚腻', '腰腹易囤柔软', '梅雨闷热尤不适'],
    dietTip: '饮食宜清淡偏温，常搭薏米、赤小豆、冬瓜与陈皮，严格控制夜宵与含糖冷饮。',
    lifestyleTip: '养成规律微汗运动习惯，居处保持通风干爽，避免饭后立即久坐躺卧。',
    recommendedPatternId: 'breath-4462-yoga',
    recommendedMovementId: 'move-separate-heaven',
  },
};

export const DOSHA_PROFILES: Record<DoshaId, DoshaProfile> = {
  vata: {
    id: 'vata',
    name: 'Vata 风能（空+风）',
    elements: '空元素 · 风元素',
    accentVar: '--accent-indigo',
    balancedTraits: '灵动敏锐、创造力充沛、吸收新知极快、气质轻盈通透。',
    imbalanceSigns: '失衡时易焦虑漂浮、手脚干冷、肠胃胀气、作息紊乱与注意力涣散。',
    balancingKey: '以“温、润、稳、律”制风：规律三餐睡眠、热汤温油饮食与落地慢呼吸。',
  },
  pitta: {
    id: 'pitta',
    name: 'Pitta 火能（火+水）',
    elements: '火元素 · 水元素',
    accentVar: '--accent-cinnabar',
    balancedTraits: '洞察锐利、消化代谢强劲、决策果断、富有热忱与领导力。',
    imbalanceSigns: '失衡时易急躁发炎、完美主义内耗、深夜亢奋、胃灼热与苛责他人。',
    balancingKey: '以“清、柔、缓、舍”降火：留白散热、减少辛辣刺激、练习不评判观照。',
  },
  kapha: {
    id: 'kapha',
    name: 'Kapha 土能（水+土）',
    elements: '水元素 · 土元素',
    accentVar: '--accent-jade',
    balancedTraits: '敦厚稳重、耐力与免疫力出众、情绪包容安定、重诺长情。',
    imbalanceSigns: '失衡时易沉重惰怠、水肿痰湿、眷恋旧习、晨起难醒与推进缓慢。',
    balancingKey: '以“轻、暖、动、新”化滞：早起晒阳、微汗流动锻炼与清淡辛香调味。',
  },
};

export function evaluateConstitution(answers: Record<string, number>): ConstitutionResult {
  const tcmTotals: Record<TcmConstitutionId, number> = {
    balanced: 0,
    'qi-deficiency': 0,
    'yang-deficiency': 0,
    'yin-deficiency': 0,
    'qi-stagnation': 0,
    'phlegm-damp': 0,
  };

  const doshaTotals: Record<DoshaId, number> = {
    vata: 0,
    pitta: 0,
    kapha: 0,
  };

  for (const q of CONSTITUTION_QUESTIONS) {
    const selectedIndex = answers[q.id];
    if (selectedIndex === undefined || selectedIndex < 0 || selectedIndex >= q.options.length) {
      continue;
    }
    const opt = q.options[selectedIndex];
    for (const key of Object.keys(opt.tcmWeights) as TcmConstitutionId[]) {
      tcmTotals[key] += opt.tcmWeights[key] ?? 0;
    }
    for (const key of Object.keys(opt.doshaWeights) as DoshaId[]) {
      doshaTotals[key] += opt.doshaWeights[key] ?? 0;
    }
  }

  const tcmOrder: TcmConstitutionId[] = [
    'balanced',
    'qi-deficiency',
    'yang-deficiency',
    'yin-deficiency',
    'qi-stagnation',
    'phlegm-damp',
  ];

  const rankedTcm = [...tcmOrder].sort((a, b) => tcmTotals[b] - tcmTotals[a]);
  const topScore = tcmTotals[rankedTcm[0]];
  const tcmPrimary: TcmConstitutionId = topScore > 0 ? rankedTcm[0] : 'balanced';
  const secondId = rankedTcm[1];
  const secondScore = tcmTotals[secondId];
  const tcmSecondary: TcmConstitutionId | undefined =
    topScore > 0 && secondScore >= 3 && secondId !== tcmPrimary ? secondId : undefined;

  const doshaSum = doshaTotals.vata + doshaTotals.pitta + doshaTotals.kapha;
  let doshaScores: Record<DoshaId, number>;

  if (doshaSum <= 0) {
    doshaScores = { vata: 34, pitta: 33, kapha: 33 };
  } else {
    const raw: Array<{ id: DoshaId; exact: number; floor: number; rem: number }> = (
      ['vata', 'pitta', 'kapha'] as DoshaId[]
    ).map((id) => {
      const exact = (doshaTotals[id] / doshaSum) * 100;
      const floor = Math.floor(exact);
      return { id, exact, floor, rem: exact - floor };
    });

    let remaining = 100 - raw.reduce((acc, item) => acc + item.floor, 0);
    const byRem = [...raw].sort((a, b) => b.rem - a.rem);
    for (let i = 0; i < byRem.length && remaining > 0; i += 1) {
      byRem[i].floor += 1;
      remaining -= 1;
    }

    doshaScores = {
      vata: raw.find((item) => item.id === 'vata')?.floor ?? 34,
      pitta: raw.find((item) => item.id === 'pitta')?.floor ?? 33,
      kapha: raw.find((item) => item.id === 'kapha')?.floor ?? 33,
    };
  }

  const doshaOrder: DoshaId[] = ['vata', 'pitta', 'kapha'];
  const doshaPrimary = [...doshaOrder].sort((a, b) => doshaScores[b] - doshaScores[a])[0];

  return {
    tcmPrimary,
    tcmSecondary,
    doshaPrimary,
    doshaScores,
    completedAt: Date.now(),
  };
}

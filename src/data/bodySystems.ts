export interface BodyZoneComparison {
  id: string;
  name: string;
  shortLabel: string;
  yPercent: number;
  tcm: { acupoint: string; meridian: string; role: string };
  yoga: { chakra: string; nadiNote: string; role: string };
  science: { anatomy: string; physiology: string; evidence: string };
  practiceCue: string;
  linkedPatternId: string;
}

export const BODY_ZONES: BodyZoneComparison[] = [
  {
    id: 'crown',
    name: '头顶 · 百会 / 顶轮',
    shortLabel: '百会 · 顶轮',
    yPercent: 7,
    tcm: {
      acupoint: '百会穴（GV20）',
      meridian: '督脉与诸阳之会',
      role: '汇集全身阳气与清窍，传统用以安神定志、升提清阳、缓解头昏胀闷。',
    },
    yoga: {
      chakra: '顶轮（Sahasrāra）',
      nadiNote: '中脉上端出口意象',
      role: '象征超越个体狭窄边界后的澄明敞开与整体觉知。',
    },
    science: {
      anatomy: '颅顶矢状缝区与帽状腱膜，下方毗邻大脑中央前后回皮层。',
      physiology: '端坐时轻提头顶（收颌延颈）可优化寰枕关节力线，减轻颈后深层肌群代偿紧绷并改善脑静脉回流。',
      evidence: '体感定位属传统隐喻，但姿势微调降低颈源性紧张与头痛、促进清醒坐姿有明确人体工学支持。',
    },
    practiceCue: '吸气时想象头顶有一根极细丝线轻轻上引，下巴微收不仰头，避免耸肩僵直。',
    linkedPatternId: 'breath-4444-confucianism',
  },
  {
    id: 'brow',
    name: '眉心 · 印堂 / 眉间轮',
    shortLabel: '印堂 · 眉间轮',
    yPercent: 15,
    tcm: {
      acupoint: '印堂穴（EX-HN3）',
      meridian: '督脉循行要处',
      role: '被称为“上丹田”门户，主清头明目、镇惊安神，亦常作为内观凝神之轻锚。',
    },
    yoga: {
      chakra: '眉间轮（Ājñā）',
      nadiNote: '左脉、右脉与中脉交汇意象',
      role: '关联清明辨析、内在觉察与情绪二元对立的融通。',
    },
    science: {
      anatomy: '额骨眉间区、皱眉肌与三叉神经眼支末梢，内侧对应前额叶皮层区域。',
      physiology: '紧张焦虑时皱眉肌与眼轮匝肌极易潜意识锁紧，轻柔放松眉心可借面部本体反馈降低交感微觉醒。',
      evidence: '三叉神经与脑干自主核团存在反射联结；温和注意锚定可减少前额叶反复切换耗能。',
    },
    practiceCue: '轻闭双眼，像用温热毛巾敷过额头一样松开眉心与眼球后方肌肉，绝不使劲瞪眼内视。',
    linkedPatternId: 'breath-4262-buddhism',
  },
  {
    id: 'throat',
    name: '咽喉 · 天突 / 喉轮',
    shortLabel: '天突 · 喉轮',
    yPercent: 25,
    tcm: {
      acupoint: '天突穴（CV22）',
      meridian: '任脉与阴维脉交会',
      role: '位于胸骨上窝，主宣通肺气、宽胸理气、舒解“梅核气”式郁闷哽塞感。',
    },
    yoga: {
      chakra: '喉轮（Viśuddha）',
      nadiNote: '中脉喉部通道与喉呼吸（Ujjāyī）枢纽',
      role: '关联如实表达、清净倾听与声音振动的共鸣平衡。',
    },
    science: {
      anatomy: '声门、甲状软骨、甲状腺及颈动脉窦压力感受器与迷走神经干近旁。',
      physiology: '柔和的喉部微张呼气或低频嗡鸣声（如哼鸣）能轻柔增加气道正压、激发鼻窦一氧化氮释放并温和调节迷走张力。',
      evidence: '呼气哼鸣提升鼻窦一氧化氮及减缓呼吸频率已有呼吸生理学多项小样本实证支持。',
    },
    practiceCue: '吸气时喉部保持敞开无声；呼气时如轻哈温气或闭唇轻发“嗯”音，感受颈前微微松开。',
    linkedPatternId: 'breath-4462-yoga',
  },
  {
    id: 'heart',
    name: '胸中 · 膻中 / 心轮',
    shortLabel: '膻中 · 心轮',
    yPercent: 36,
    tcm: {
      acupoint: '膻中穴（CV17）',
      meridian: '任脉 · 气会（中丹田）',
      role: '为八会穴之“气会”，主宽胸解郁、调畅心肺宗气与情志舒展。',
    },
    yoga: {
      chakra: '心轮（Anāhata）',
      nadiNote: '气机上下平衡的中央节点',
      role: '象征温润共情、接纳脆弱与不带强求的敞开联结。',
    },
    science: {
      anatomy: '胸骨体中段、心包与心脏神经丛、胸腺及肺内牵张感受器核心区。',
      physiology: '慢速节律呼吸直接触发呼吸性窦性心律不齐（RSA），提升心率变异性（HRV），让压力感受器向脑干传导安全信号。',
      evidence: '慢呼吸提高 HRV、慈心冥想改善积极情绪及社会联结感具有较充分临床研究基础。',
    },
    practiceCue: '可将一手掌心轻覆胸骨中央，吸气感受肋弓柔和展开，呼气放松胸口重压感。',
    linkedPatternId: 'breath-4462-yoga',
  },
  {
    id: 'solar',
    name: '上腹 · 中脘 / 脐轮',
    shortLabel: '中脘 · 脐轮',
    yPercent: 47,
    tcm: {
      acupoint: '中脘穴（CV12）',
      meridian: '任脉 · 胃之募穴与腑会',
      role: '执掌中焦脾胃受纳运化，为后天气血生化枢纽，亦主消化与思虑焦虑之互相牵连。',
    },
    yoga: {
      chakra: '太阳神经丛轮（Maṇipūra）',
      nadiNote: '内在消化之火（Agni）意象',
      role: '象征行动力、清晰边界与稳定温和的内在活力。',
    },
    science: {
      anatomy: '腹腔神经丛（太阳神经丛）、膈肌穹窿底部及胃肠神经系统核心分布区。',
      physiology: '慢病与急性焦虑常引发上腹发紧及胃排空减缓；腹式呼吸借膈肌活塞运动按摩内脏并激活胃肠迷走传入回路。',
      evidence: '脑-肠轴（Gut-Brain Axis）双向调控及膈肌呼吸缓解功能性消化不良已获现代胃肠与神经学证实。',
    },
    practiceCue: '呼气时把意识温柔带向胃脘上方，检查是否习惯性紧吸腹部；允许上腹随呼气自然变软。',
    linkedPatternId: 'breath-478-science',
  },
  {
    id: 'lower-dantian',
    name: '小腹 · 关元 / 生殖轮',
    shortLabel: '关元 · 下丹田',
    yPercent: 58,
    tcm: {
      acupoint: '关元穴（CV4）与气海穴（CV6）',
      meridian: '任脉 · 下丹田核心区',
      role: '传统内丹与气功视之为“元气之海”，主沉潜蓄能、固本培元、引浮火下行。',
    },
    yoga: {
      chakra: '生殖轮（Svādhiṣṭhāna）',
      nadiNote: '水元素流动与情绪弹性中心',
      role: '象征生命创造力、感受流动性与柔和适应变化的能力。',
    },
    science: {
      anatomy: '脐下腹直肌与腹横肌交界区、腰椎前凸力线中枢及下腹内脏筋膜网络。',
      physiology: '将注意力与腹式呼吸落于脐下可明显降低上胸浅快呼吸比例，增强腹内压稳定性并引导身体重心沉稳下移。',
      evidence: '深腹式呼吸优化肺底通气与降低焦虑体感已被反复验证；“蓄气发热”多源于局部注意力引导与微循环改善。',
    },
    practiceCue: '吸气时让小腹四围微微向外松开而非硬顶鼓肚，呼气时体会一份温和安静的沉坠感。',
    linkedPatternId: 'breath-5272-daoism',
  },
  {
    id: 'root',
    name: '盆底 · 会阴 / 海底轮',
    shortLabel: '会阴 · 海底轮',
    yPercent: 71,
    tcm: {
      acupoint: '会阴穴（CV1）与长强穴（GV1）',
      meridian: '任脉与督脉之交汇起点',
      role: '传统小周天“任督衔接”要隘，维系下焦固摄与身体安稳扎根感。',
    },
    yoga: {
      chakra: '海底轮（Mūlādhāra）',
      nadiNote: '三脉起点与根锁（Mūla Bandha）意象',
      role: '象征安全感、生存稳定性与身心扎根大地的踏实感。',
    },
    science: {
      anatomy: '盆底肌群（提肛肌等）、坐骨结节及骶骨副交感神经丛（S2–S4）。',
      physiology: '盆底肌与膈肌在呼吸中呈现协同升降弹性；慢性高压人群常伴无意识盆底过度紧缩，温和放松有助于解除下焦应激。',
      evidence: '膈肌-盆底协同呼吸机制属康复医学常规原理，对改善躯干核心稳定与放松状态有明确依据。',
    },
    practiceCue: '感受左右坐骨均匀压在坐垫上，随缓慢呼气轻轻释放骨盆底多余夹紧，体会稳固承托。',
    linkedPatternId: 'breath-5272-daoism',
  },
  {
    id: 'sole',
    name: '足心 · 涌泉 / 接地锚点',
    shortLabel: '涌泉 · 接地',
    yPercent: 93,
    tcm: {
      acupoint: '涌泉穴（KI1）',
      meridian: '足少阴肾经井穴',
      role: '主引火归元、滋阴降逆、镇静安眠，传统睡前温水沐足揉按即重在此处。',
    },
    yoga: {
      chakra: '接地觉察（非主七轮）',
      nadiNote: '足弓力线与大地承托延伸',
      role: '在站姿与行禅中稳住足底三点支承，防止思绪飘浮散乱。',
    },
    science: {
      anatomy: '足底前掌人字纹凹陷区、丰富的机械压力感受器与动静脉吻合网。',
      physiology: '睡前温热刺激足底可促使末梢血管舒张、加快核心体温散失从而助眠；行走时专注足底压觉是最直接的接地锚点。',
      evidence: '睡前温水泡脚改善入睡潜伏期（散热效应）与本体感觉接地训练降低游离焦虑均具可靠实证。',
    },
    practiceCue: '站立或行禅时放慢脚步，清楚觉察脚跟、外侧缘与前脚掌触地的真实温度与重量。',
    linkedPatternId: 'breath-478-science',
  },
];

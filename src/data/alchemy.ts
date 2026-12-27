// 六种现代情绪四步炼金术与十方雅致红泥篆刻印章数据

import type { TraditionId } from '../types/cultivation';

export interface AlchemyStep {
  traditionId: TraditionId;
  methodName: string;
  instruction: string;
  somaticCue: string;
  scienceNote: string;
}

export interface EmotionAlchemyCase {
  id: string;
  emotion: string;
  subtitle: string;
  accentVar: string;
  triggerExample: string;
  bodySignals: string[];
  recommendedPatternId: string;
  steps: AlchemyStep[];
  integrationNote: string;
}

export interface SealDefinition {
  id: string;
  inscription: string;
  title: string;
  shape: 'square' | 'round';
  style: 'zhuwen' | 'baiwen';
  conditionText: string;
  meaning: string;
}

export interface SealEvalInput {
  completedMastersCount: number;
  completedClassicsCount: number;
  practiceLogsCount: number;
  totalMinutes: number;
  streakDays: number;
  completedProgramDaysCount: number;
  hasPathDiagnosis: boolean;
  completedKoansCount: number;
  completedAlchemyCount: number;
  hasConstitutionResult: boolean;
  exploredResonanceAudio: boolean;
  bookmarkedQuotesCount: number;
}

export const EMOTION_ALCHEMY_CASES: EmotionAlchemyCase[] = [
  {
    id: 'alchemy-anxiety',
    emotion: '焦虑',
    subtitle: '把失控的未来预演，转炼为脚下稳定的行动节律',
    accentVar: '--accent-indigo',
    triggerExample: '截稿或汇报临近，脑中不断跳出“万一搞砸怎么办”，怎么也坐不住。',
    bodySignals: ['胸口浅快发紧', '胃部隐隐悬空', '肩颈上耸不自知', '指尖或膝盖微颤'],
    recommendedPatternId: 'breath-478-science',
    steps: [
      {
        traditionId: 'buddhism',
        methodName: '念头解离（照见“焦虑正在生起”）',
        instruction:
          '把心里那句“我要完了”轻轻改写为：“我觉察到一个担心失败的念头正在经过。”不赶走它，也不和它辩论，像在站台看一列过站电车。',
        somaticCue: '觉察胸口那团紧缩的形状与边界，允许它存在而不加评价。',
        scienceNote:
          '情绪标注（Affect Labeling）可激活右腹外侧前额叶并抑制杏仁核过度唤起，快速降低主观恐慌。',
      },
      {
        traditionId: 'daoism',
        methodName: '引气归元（延长呼气沉入丹田）',
        instruction:
          '双脚平踩地面，缓吸 4 拍、微停、慢呼 7–8 拍，重复 4 轮，想象把飘浮在头顶的乱气顺着胸腹沉回脚心涌泉。',
        somaticCue: '呼气末端刻意放松下颌与肚脐周围肌肉。',
        scienceNote:
          '长呼气触发呼吸性窦性心律不齐，提升迷走神经副交感制动效应，直接减缓心率与皮质醇冲动。',
      },
      {
        traditionId: 'confucianism',
        methodName: '格物立界（拆出眼前可做之事）',
        instruction:
          '拿纸写下唯一能掌控的下一步（哪怕小到“只写完大纲前三行”），把无法掌控的他人评价与结果暂置于纸外。',
        somaticCue: '坐直脊背，双手稳放桌面，体会行动带来的踏实支点。',
        scienceNote:
          '将模糊威胁转为具体微型任务，能重新激活背外侧前额叶执行网络，打断无休止的灾难化反刍。',
      },
      {
        traditionId: 'yoga',
        methodName: '制感落地（回到五感当下）',
        instruction:
          '环顾四周轻点数出 3 件看得见的轮廓、2 种听得见的声音与 1 处身体触感，随后稳步启动刚刚定下的那一小步。',
        somaticCue: '感受臀部与椅面的稳固支撑力，如同扎根的大地。',
        scienceNote:
          '外感觉与本体觉锚定可把默认模式网络（DMN）拉回任务正相关网络，快速恢复认知带宽。',
      },
    ],
    integrationNote: '焦虑并非敌人，而是过载的预警灯；当你为它安上呼吸的阀门与具体的小步，它就化作了敏锐的筹备力。',
  },
  {
    id: 'alchemy-anger',
    emotion: '愤怒',
    subtitle: '把冲动灼人的火气，转炼为清晰而有分寸的边界力量',
    accentVar: '--accent-cinnabar',
    triggerExample: '被当众打断、误解或遭遇明显不公，血往头上涌，恨不得立刻反击。',
    bodySignals: ['面颊耳根发热', '牙关与拳头不自觉咬紧', '呼吸短促有力', '喉咙发紧急于发声'],
    recommendedPatternId: 'breath-4262-buddhism',
    steps: [
      {
        traditionId: 'buddhism',
        methodName: '止火觉照（看见灼热背后的受伤）',
        instruction:
          '先立下“十秒不开口”的缓冲线，默观那股怒火的真正核心：是被冒犯了尊严、感到委屈，还是需求长期被忽略？',
        somaticCue: '张开紧握的双手掌心朝上放于膝头，感受掌心逐渐转温而非僵硬。',
        scienceNote:
          '从情绪高峰到前额叶恢复理性抑制需数秒缓冲，短暂延迟可显著避免“杏仁核劫持”式的失言冲突。',
      },
      {
        traditionId: 'daoism',
        methodName: '疏肝降逆（微声吐出“嘘”字气）',
        instruction:
          '吸气至两胁微微展开，呼气时唇齿微开，轻轻发出无声或极低沉的“嘘”音，把闷在上焦的热气向外疏导泄开 5 次。',
        somaticCue: '体会两肋与太阳穴的胀满感随呼气一点点消散。',
        scienceNote:
          '有控阻力呼气（类似吹气或六字诀“嘘”）可降低胸腔内压波动，促进交感张力快速回落。',
      },
      {
        traditionId: 'confucianism',
        methodName: '直而有礼（以理立界而非伤人）',
        instruction:
          '用“事实—感受—请求”三句短话代替指责：“刚才方案被中途打断，我感到很不被尊重，希望下次等我说完再讨论。”',
        somaticCue: '保持声音平缓略低于平时音高，语速放慢三分之一。',
        scienceNote:
          '非暴力清晰表达能降低对方防御反应，同时维护自我效能感，避免事后压抑或后悔造成的二次内耗。',
      },
      {
        traditionId: 'yoga',
        methodName: '转化精进（释放多余肾上腺素）',
        instruction:
          '事后做 3 分钟温和展胸、甩手或快走，把仍残留于肌肉中的防御性激越能量顺畅代谢掉。',
        somaticCue: '抖松肩胛、手腕与小腿，深呼吸一次再回归工作。',
        scienceNote:
          '轻中度节律运动帮助代谢压力激素并重置肌梭张力，防止急性愤怒沉淀为慢性肩颈僵痛。',
      },
    ],
    integrationNote: '没有火气的善良容易软弱，失控的火气只会烧伤自己；炼过的怒意叫“正气”，既能护住边界又不失体面。',
  },
  {
    id: 'alchemy-rumination',
    emotion: '内耗',
    subtitle: '截断无止境的脑内法庭，转炼为清简果断的自我校准',
    accentVar: '--accent-lotus',
    triggerExample: '深夜躺床反复回放白天一句说重的话，或为一个微小选择纠结上百遍。',
    bodySignals: ['眼眶眉心酸沉', '喉口发闷想叹气', '大脑高速空转却身体疲惫', '迟迟无法入睡或行动'],
    recommendedPatternId: 'breath-4444-confucianism',
    steps: [
      {
        traditionId: 'buddhism',
        methodName: '识破空转（标定“又在播放旧电影”）',
        instruction:
          '觉察一旦发现自己在重复回放同一段对话超过两遍，就在心里轻声打个标记：“重播中。”不再给剧情续写新台词。',
        somaticCue: '松开紧锁的眉心，把目光从脑内画面退回到黑暗的眼皮背后。',
        scienceNote:
          '反刍循环由默认模式网络的自我参照回路维持，识别模式本身即可弱化自动化神经放电。',
      },
      {
        traditionId: 'daoism',
        methodName: '致虚守一（以数息占位降噪）',
        instruction:
          '不再试图强行“不想”，改为用方块呼吸（吸4-停4-呼4-停4）温和占满工作记忆，每呼气默数一，从一数到十。',
        somaticCue: '把注意力从头顶降落到鼻尖冷暖与腹部起伏。',
        scienceNote:
          '具身计数呼吸占据有限的工作记忆容量，通过自然替代而非硬性压抑来静默反刍回路。',
      },
      {
        traditionId: 'confucianism',
        methodName: '慎独定案（给纠结立下截止时刻）',
        instruction:
          '诚实问自己：“这件事现在还能立刻改变吗？”若能，定明天处理的第一步；若不能，在笔记本封存一句“已交由明日”，合本安睡。',
        somaticCue: '合上本子时轻拍桌面，给大脑一个清晰的物理“收工”信号。',
        scienceNote:
          '外化待办与设定截止点能消除未完成效应（蔡格尼克效应）对前额叶的持续后台占用。',
      },
      {
        traditionId: 'yoga',
        methodName: '观照真我（从剧情演员退回观众席）',
        instruction:
          '在寂静里反问：“是谁正在觉知到这场烦乱？”停在无言的安静空间里呼吸三次，把“我有错”松开为“我在学习”。',
        somaticCue: '全身由头至脚逐段扫描放松，像把紧绷的弦拧松半圈。',
        scienceNote:
          '自我距离化视角与自我慈悲练习可降低皮层中线结构的过度激活，加快情绪恢复速度。',
      },
    ],
    integrationNote: '反思产生答案，内耗只产生疲惫；一旦停止在深夜反复审讯自己，清醒的智慧自然会给出次日的良策。',
  },
  {
    id: 'alchemy-grievance',
    emotion: '委屈',
    subtitle: '接住不被理解的酸楚，转炼为自足温暖的内在支撑',
    accentVar: '--accent-amber',
    triggerExample: '全力付出却被轻描淡写、被误解初心或被亲近之人忽视需求。',
    bodySignals: ['鼻腔眼眶发酸', '胸口像塞着湿棉花', '喉头哽咽不想说话', '肩背微蜷缩'],
    recommendedPatternId: 'breath-5272-daoism',
    steps: [
      {
        traditionId: 'buddhism',
        methodName: '自他慈悲（先把自己当作受伤的友人）',
        instruction:
          '不急着劝自己“大度别计较”，一手轻抚胸口，心里默许：“此刻觉得委屈太正常了，我在这里陪着自己。”',
        somaticCue: '感受掌心传来的体温，随呼吸慢慢融化胸口的僵硬。',
        scienceNote:
          '自我安抚触碰与慈悲意念可促进催产素与副交感系统活跃，缓冲社交排斥引发的前扣带回痛感。',
      },
      {
        traditionId: 'daoism',
        methodName: '温养中土（顺畅流泪或缓长呼气）',
        instruction:
          '若想落泪不必强忍；若在公共场合，则缓缓吸气 5 拍、微停 2 拍、柔呼 7 拍，让堵塞于胸膈的气机慢慢散开。',
        somaticCue: '轻轻揉开胸骨正中膻中穴与两肋交界处。',
        scienceNote:
          '缓慢深长的膈肌呼吸与适度情绪释放能够下调交感警觉，缓解咽喉肌群收缩造成的“哽咽感”。',
      },
      {
        traditionId: 'confucianism',
        methodName: '返身而诚（自己先给自己的付出作证）',
        instruction:
          '诚实记录自己在这件事里做对了什么、守住了什么本心；他人未必全懂，但你的良知清楚可见，不必把全部裁判权交给外界。',
        somaticCue: '挺直腰背，轻轻点头肯定自己的尽心与真诚。',
        scienceNote:
          '内在价值确认能够重建稳固的自我概念，显著减少对外部认可的脆弱依赖。',
      },
      {
        traditionId: 'yoga',
        methodName: '开胸松心（温柔伸展心轮区域）',
        instruction:
          '双手背在身后轻轻相扣，吸气微展双肩，让含缩防御的胸腔重新面向空气舒展，同时在日后明确说出自己的需求。',
        somaticCue: '想象阳光照进胸口正中，空间一点点宽敞起来。',
        scienceNote:
          '开放性躯干体态通过本体感受反馈反向调节情绪效价，缓解低落蜷缩带来的习得性无助。',
      },
    ],
    integrationNote: '委屈提醒你曾在乎、曾真诚付出；先自己给自己一份公道与拥抱，再决定是否向对方重新表达边界。',
  },
  {
    id: 'alchemy-envy',
    emotion: '嫉妒',
    subtitle: '把刺眼的不甘与比较，转炼为照亮自身渴望的罗盘',
    accentVar: '--accent-jade',
    triggerExample: '看见同龄人或同事拿到梦寐以求的机会、光环或轻松收获，心底莫名发酸发凉。',
    bodySignals: ['胃部微微抽紧', '胸口闷堵带刺', '下意识想挑剔对方缺点', '随后冒出羞愧感'],
    recommendedPatternId: 'breath-4462-yoga',
    steps: [
      {
        traditionId: 'buddhism',
        methodName: '转识随喜（诚实看见而非压抑羞愧）',
        instruction:
          '先摘下道德帽子，坦白承认：“我此刻确实羡慕甚至有点嫉妒。”再轻轻祝愿一声：“愿他的好，不减损我未来的路。”',
        somaticCue: '察觉酸楚时把注意力落回心口，允许酸与善意同时在场。',
        scienceNote:
          '接纳负面情绪而不加以自我羞辱，可减少防御性贬低他人的冲动，重塑更健康的社会比较评估。',
      },
      {
        traditionId: 'daoism',
        methodName: '安守本根（万物各有时序）',
        instruction:
          '默念一句“松有松之晚翠，桃有桃之早华”，借深缓呼气放松紧盯别人赛道而僵硬的视线与颈肩。',
        somaticCue: '把一直“向外张望”的目光轻轻收回身体中线。',
        scienceNote:
          '停止高频向上社会比较能迅速降低慢性压力源暴露，让注意力资源回归自身可控的成长轨迹。',
      },
      {
        traditionId: 'confucianism',
        methodName: '见贤思齐（破译嫉妒里的真实渴望）',
        instruction:
          '把嫉妒当作藏宝图，写下一句真心话：“我最羡慕他的，其实是______，这说明我也深深渴望它。”并定下一个三个月内可练的技能。',
        somaticCue: '感受胸口从“闷酸发堵”逐步转为“跃跃欲试的温热”。',
        scienceNote:
          '将嫉妒转化为良性仰慕与趋近目标（Approach Motivation），能提升多巴胺驱动的长期行动力。',
      },
      {
        traditionId: 'yoga',
        methodName: '修持富足（练习“他人亦是吾光”）',
        instruction:
          '闭目呼吸 4 轮（吸4-停4-呼6-停2），想象对方展现的成功正证明着某种可能性真实存在，为自己的生命拓宽了参照天花板。',
        somaticCue: '舒展双手掌心向上，放松常因比较而紧抓的手指。',
        scienceNote:
          '扩展型认知视角可缓解零和博弈焦虑，改善人际合作氛围与自身长期心理资本。',
      },
    ],
    integrationNote: '嫉妒其实是一封写得很笨拙的情书，它用酸涩的方式提醒你：你内心深处真正热爱却还未敢全力奔赴的是什么。',
  },
  {
    id: 'alchemy-burnout',
    emotion: '倦怠',
    subtitle: '走出透支麻木的荒原，转炼为顺应节律的蓄能重启',
    accentVar: '--accent-indigo',
    triggerExample: '长期高压连轴转，即使睡了十小时仍觉得灵魂发空，对原本热爱的事也提不起兴趣。',
    bodySignals: ['四肢沉重懒动', '眼神涣散注意力难聚', '莫名易烦或彻底麻木', '对任何新任务都想逃避'],
    recommendedPatternId: 'breath-5272-daoism',
    steps: [
      {
        traditionId: 'buddhism',
        methodName: '放下伪精进（容许自己此刻没有用）',
        instruction:
          '识别那个挥舞鞭子的声音：“休息就是懒惰落后。”温柔放下评判，承认疲惫是身心保护机制发出的诚实刹车信号。',
        somaticCue: '靠稳椅背或平躺，彻底交出颈部与腰背对重力的硬撑。',
        scienceNote:
          '慢性过劳伴随前额叶功能耗竭与情绪钝化，消除“休息羞耻”是解除心理防御耗损的第一步。',
      },
      {
        traditionId: 'daoism',
        methodName: '蛰藏蓄真（减法保精、顺时早眠）',
        instruction:
          '主动砍掉本周三件“非做不可但其实无妨”的消耗事项，睡前远离发光屏幕，用温水泡脚配 5 分钟慢呼吸把散气收拢归藏。',
        somaticCue: '想象全身如冬日池水渐渐安静、沉底、澄澈。',
        scienceNote:
          '深度慢波睡眠与低刺激恢复期是重建神经递质稳态、清理代谢废物及修复免疫节律的关键窗口。',
      },
      {
        traditionId: 'confucianism',
        methodName: '重返初心（找回最小的一点真喜悦）',
        instruction:
          '暂别宏大目标，今天只做一件不求回报、也不发朋友圈的小事——看一页闲书、晒十分钟太阳或亲手煮一碗热面。',
        somaticCue: '留意身体在哪个瞬间自然舒展、嘴角微微放松。',
        scienceNote:
          '低负荷、高自主性的微体验能重新激发内在奖赏回路，逐步扭转枯竭与疏离感。',
      },
      {
        traditionId: 'yoga',
        methodName: '修复休整（仰卧摊尸式深歇）',
        instruction:
          '平躺十分钟，双掌朝上微开，不做任何体式努力，仅随呼吸感受地心引力托住全身，允许身体自行开启深层修复。',
        somaticCue: '从脚趾、小腿、骨盆到眉心、舌根逐寸软化下沉。',
        scienceNote:
          '有意识的非睡眠深度休息（NSDR/Savasana）可显著提升副交感优势、恢复主观精力与专注度。',
      },
    ],
    integrationNote: '弓弦常张必折，土地亦需休耕；真正的精进从来不是无休止加速，而是懂得在枯竭之前优雅收拢、深扎蓄水。',
  },
];

export const SEALS: SealDefinition[] = [
  {
    id: 'seal-first-heard',
    inscription: '初闻道',
    title: '初闻道',
    shape: 'square',
    style: 'zhuwen',
    conditionText: '精读完成任意 1 位宗师',
    meaning: '朝闻道，夕可安。踏出东方心性参学的第一步。',
  },
  {
    id: 'seal-broad-study',
    inscription: '博览群籍',
    title: '博览群籍',
    shape: 'square',
    style: 'baiwen',
    conditionText: '精读完成至少 6 位宗师',
    meaning: '遍访佛道儒瑜伽先贤，视野渐宽而不拘一隅。',
  },
  {
    id: 'seal-classic-seeker',
    inscription: '涵泳经典',
    title: '涵泳经典',
    shape: 'round',
    style: 'zhuwen',
    conditionText: '精读完成至少 3 篇原典篇章',
    meaning: '直入原典字句拆骨涵泳，不拾二手碎语。',
  },
  {
    id: 'seal-daily-breath',
    inscription: '守静笃',
    title: '守静笃',
    shape: 'square',
    style: 'baiwen',
    conditionText: '完成至少 5 次呼吸或静坐实修',
    meaning: '万象纷扰之中，能借一口慢呼吸守住方寸静定。',
  },
  {
    id: 'seal-long-hour',
    inscription: '日积寸功',
    title: '日积寸功',
    shape: 'round',
    style: 'zhuwen',
    conditionText: '累计实修时长达到 60 分钟',
    meaning: '不求一蹴而就的奇效，唯重日日沉淀的功夫。',
  },
  {
    id: 'seal-streak-7',
    inscription: '七日不断',
    title: '七日不断',
    shape: 'square',
    style: 'zhuwen',
    conditionText: '连续打卡实修达到 7 天',
    meaning: '一周七昼夜觉察不断线，习惯初具根基。',
  },
  {
    id: 'seal-mind-koan',
    inscription: '拈花印心',
    title: '拈花印心',
    shape: 'round',
    style: 'baiwen',
    conditionText: '完成至少 3 场经典公案对话参究',
    meaning: '不落概念边见，于机锋问答间照见活生生的当下。',
  },
  {
    id: 'seal-alchemy',
    inscription: '炼心化境',
    title: '炼心化境',
    shape: 'square',
    style: 'baiwen',
    conditionText: '完成至少 3 种情绪的四步炼金转化',
    meaning: '烦恼即菩提，在生活现场将情绪炼为清明力量。',
  },
  {
    id: 'seal-know-self',
    inscription: '明体察己',
    title: '明体察己',
    shape: 'round',
    style: 'zhuwen',
    conditionText: '完成修心路径诊断与双维体质测评',
    meaning: '识得自家气血秉性与心性偏向，方能对症调养。',
  },
  {
    id: 'seal-resonance',
    inscription: '雅乐通神',
    title: '雅乐通神',
    shape: 'square',
    style: 'zhuwen',
    conditionText: '体验五音雅乐并收藏至少 3 条铭心金句',
    meaning: '耳受清音、心存嘉言，身心审美与修养融为一境。',
  },
];

export function evaluateUnlockedSeals(input: SealEvalInput): string[] {
  const unlocked: string[] = [];

  if (input.completedMastersCount >= 1) {
    unlocked.push('seal-first-heard');
  }
  if (input.completedMastersCount >= 6) {
    unlocked.push('seal-broad-study');
  }
  if (input.completedClassicsCount >= 3) {
    unlocked.push('seal-classic-seeker');
  }
  if (input.practiceLogsCount >= 5) {
    unlocked.push('seal-daily-breath');
  }
  if (input.totalMinutes >= 60) {
    unlocked.push('seal-long-hour');
  }
  if (input.streakDays >= 7) {
    unlocked.push('seal-streak-7');
  }
  if (input.completedKoansCount >= 3) {
    unlocked.push('seal-mind-koan');
  }
  if (input.completedAlchemyCount >= 3) {
    unlocked.push('seal-alchemy');
  }
  if (input.hasPathDiagnosis && input.hasConstitutionResult) {
    unlocked.push('seal-know-self');
  }
  if (input.exploredResonanceAudio && input.bookmarkedQuotesCount >= 3) {
    unlocked.push('seal-resonance');
  }

  return unlocked;
}

export interface TrigramModel {
  id: string;
  symbol: string;
  lines: [0 | 1, 0 | 1, 0 | 1];
  name: string;
  nature: string;
  bodyPart: string;
  mindState: string;
  modernSystemsRole: string;
  cultivationCue: string;
}

export interface HexagramDynamic {
  id: string;
  number: number;
  name: string;
  upperTrigramId: string;
  lowerTrigramId: string;
  lines: [0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1, 0 | 1];
  situationTags: string[];
  systemPhase: string;
  coreWisdom: string;
  psychologicalTrap: string;
  actionGuide: string;
  lifeScienceLink: string;
  recommendedPatternId: string;
}

export const SITUATION_FILTERS: string[] = [
  '蓄势潜伏',
  '承压险阻',
  '顺境防满',
  '转折初萌',
  '失序闭塞',
  '止息定静',
];

export const TRIGRAMS: TrigramModel[] = [
  {
    id: 'qian',
    symbol: '☰',
    lines: [1, 1, 1],
    name: '乾',
    nature: '天 · 健动不息',
    bodyPart: '头首、骨髓与脊柱中轴',
    mindState: '清明刚健、主动发起、意志凝聚',
    modernSystemsRole: '正向驱动力与系统边界拓展引擎，提供初始化能量与方向感。',
    cultivationCue: '刚而能节，发起之前先确认节奏与承载力，避免过度透支。',
  },
  {
    id: 'kun',
    symbol: '☷',
    lines: [0, 0, 0],
    name: '坤',
    nature: '地 · 厚德载物',
    bodyPart: '脾腹、肌肉与盆底支撑',
    mindState: '包容接纳、沉稳耐受、不争不抢',
    modernSystemsRole: '缓冲容量与底座稳定性，吸收外部扰动并承接长期生长。',
    cultivationCue: '先松腹沉气，以响应替代对抗，让稳固底盘成为行动前提。',
  },
  {
    id: 'zhen',
    symbol: '☳',
    lines: [1, 0, 0],
    name: '震',
    nature: '雷 · 奋发初动',
    bodyPart: '足部、筋腱与起动肌群',
    mindState: '警醒跃动、破局锐气、由静转行',
    modernSystemsRole: '相变触发脉冲，在临界点打破惯性僵局、开启新循环。',
    cultivationCue: '动于微末而心不惊慌，只跨出当下最小且可逆的第一步。',
  },
  {
    id: 'xun',
    symbol: '☴',
    lines: [0, 1, 1],
    name: '巽',
    nature: '风 · 渐入渗透',
    bodyPart: '股腿、气息通道与呼吸肌',
    mindState: '柔和顺入、细密觉察、灵活微调',
    modernSystemsRole: '低阻力渗透与渐进式校准，通过微小反馈持续重塑结构。',
    cultivationCue: '舍弃硬碰硬，如风行草偃般借细长呼气与习惯微调缓慢渗入。',
  },
  {
    id: 'kan',
    symbol: '☵',
    lines: [0, 1, 0],
    name: '坎',
    nature: '水 · 险陷流通',
    bodyPart: '耳肾、体液循环与内分泌轴',
    mindState: '幽深承压、审慎应变、险中守诚',
    modernSystemsRole: '高阻力通道与压力测试场，检验系统核心信条是否真实可靠。',
    cultivationCue: '不逃避不适也不被情绪淹没，如水流般贴合地形保留内心实轴。',
  },
  {
    id: 'li',
    symbol: '☲',
    lines: [1, 0, 1],
    name: '离',
    nature: '火 · 明丽依附',
    bodyPart: '目睛、心脏与视觉皮层网络',
    mindState: '明察辨析、热忱照耀、外明内虚',
    modernSystemsRole: '信息表征与高能聚焦模块，照亮关键路径但也依赖燃料持续供给。',
    cultivationCue: '心虚而明、有所依而不执着，警惕高能专注演化为焦躁与烧灼。',
  },
  {
    id: 'gen',
    symbol: '☶',
    lines: [0, 0, 1],
    name: '艮',
    nature: '山 · 止息厚重',
    bodyPart: '手背、关节与躯干制动结构',
    mindState: '知止安定、界限清晰、不被外牵',
    modernSystemsRole: '负反馈刹车与阻尼器，防止系统在失控正反馈中过热崩溃。',
    cultivationCue: '行所当行、止所当止，在思绪将奔未奔之际温柔停下一次。',
  },
  {
    id: 'dui',
    symbol: '☱',
    lines: [1, 1, 0],
    name: '兑',
    nature: '泽 · 和悦流通',
    bodyPart: '口舌、肺系与面部表情肌',
    mindState: '敞开交流、共情喜悦、适度释放',
    modernSystemsRole: '跨节点信息交换与社会情绪润滑接口，促成协作与张力疏解。',
    cultivationCue: '以诚恳沟通代替讨好迎合，悦人之前先保持内在边界清朗。',
  },
];

export const HEXAGRAM_DYNAMICS: HexagramDynamic[] = [
  {
    id: 'qian',
    number: 1,
    name: '乾',
    upperTrigramId: 'qian',
    lowerTrigramId: 'qian',
    lines: [1, 1, 1, 1, 1, 1],
    situationTags: ['蓄势潜伏', '顺境防满'],
    systemPhase: '纯阳递进 · 从潜藏蓄能到巅峰控速的六阶段周期',
    coreWisdom:
      '《乾》卦并不鼓吹一路猛冲，而是描绘完整动力学弧线：潜龙勿用（积蓄）、见龙在田（显露）、终日乾乾（自律）、或跃在渊（试错）、飞龙在天（协同）至亢龙有悔（过冲衰减）。真正强健的系统懂得在高峰到来前主动引入节制。',
    psychologicalTrap:
      '将早期动能误判为无限带宽，沉迷持续加速而忽视疲劳累积与视角盲区，最终在最高点因缺乏缓冲而硬着陆。',
    actionGuide:
      '若处于起步阶段，压住急于证明的冲动，先打磨底层能力；若已居顺境高位，强制设置复盘窗口与外部异议通道，主动降速换取长期续航。',
    lifeScienceLink:
      '对应应激适应曲线中的高唤醒区：适度交感激活提升执行力，但长期脱离副交感恢复周期会引发动态负荷（allostatic load）超载与前额叶弹性下降。',
    recommendedPatternId: 'breath-4444-confucianism',
  },
  {
    id: 'kun',
    number: 2,
    name: '坤',
    upperTrigramId: 'kun',
    lowerTrigramId: 'kun',
    lines: [0, 0, 0, 0, 0, 0],
    situationTags: ['蓄势潜伏', '止息定静'],
    systemPhase: '纯阴承载 · 低消耗扩容与环境同频的基底期',
    coreWisdom:
      '《坤》卦以“先迷后得主”揭示非线性策略：在局势不明或能量尚弱时，强行抢先定义答案反而耗损资源；先观察、接纳、稳固支撑并顺应反馈流，往往在关键节点自然迎来清晰方向。',
    psychologicalTrap:
      '把包容误解为无边界顺从或被动拖延，在应该确立底线与发声时压抑真实感受，导致内在积怨与失能感。',
    actionGuide:
      '暂缓激进重构，将精力放在睡眠、体能、财务缓冲与核心关系维护上；倾听多于辩解，记录事实多于急于定论，让底层承载力厚实起来。',
    lifeScienceLink:
      '对应副交感主导的修复与巩固阶段：充足慢波睡眠、平稳腹式呼吸与温和社交支持共同扩充心率变异性（HRV）基线，提升未来抗压冗余。',
    recommendedPatternId: 'breath-5272-daoism',
  },
  {
    id: 'kan',
    number: 29,
    name: '坎',
    upperTrigramId: 'kan',
    lowerTrigramId: 'kan',
    lines: [0, 1, 0, 0, 1, 0],
    situationTags: ['承压险阻'],
    systemPhase: '双重阻滞 · 高不确定压力下的核心保稳态',
    coreWisdom:
      '上下皆水为《坎》，喻示阻力重重、进退维谷的现实处境。其解不在幻想危机立刻消失，而在于“维心亨”与“习坎”：在反复穿越不适的过程中守住诚实判断，像水一样不强撞峭壁，只持续流向低阻力的下一步。',
    psychologicalTrap:
      '陷入灾难化预测或习得性无助，在恐慌中同时抛弃核心原则与基本节律，或者病急乱投医制造出更大的次生风险。',
    actionGuide:
      '将巨大威胁拆解为“今天可控的三个小动作”，牢牢保住饮食、睡眠与呼吸节拍；用客观记录代替反复空想，在阻力中保留哪怕 10% 的主动调整权。',
    lifeScienceLink:
      '高压环境中杏仁核劫持易收窄工作记忆并放大僵化反应；长呼气呼吸激活迷走神经制动回路，有助于恢复情绪粒度与前额叶现实检验能力。',
    recommendedPatternId: 'breath-478-science',
  },
  {
    id: 'li',
    number: 30,
    name: '离',
    upperTrigramId: 'li',
    lowerTrigramId: 'li',
    lines: [1, 0, 1, 1, 0, 1],
    situationTags: ['承压险阻', '转折初萌'],
    systemPhase: '高能明辨 · 信息清晰但易过热耗竭的聚焦期',
    coreWisdom:
      '《离》有“丽（依附）”与“明（照亮）”双义。火不能离薪独燃，人的洞察力与激情也必须扎根在具体事实、健康体魄与可持续秩序之上；内爻中虚提示我们保持谦虚开放，方能照见真相而不被自我光环灼伤。',
    psychologicalTrap:
      '沉迷高强度多任务刺激与即时认可，在看似极其清醒高效的状态下持续烧干情绪燃料，随后突坠于空虚与倦怠。',
    actionGuide:
      '把强烈情绪转化为清晰清单，定期校验所追逐目标的“燃料来源”（精力、时间与关系）；每深度专注九十分钟即移目远眺并彻底放空五分钟。',
    lifeScienceLink:
      '高能认知聚焦依赖蓝斑-去甲肾上腺素系统精准调节，但长期处于超载唤醒状态会诱发前额叶代谢疲劳与视觉皮层过度紧张，间歇虚焦休息可重启警觉弹性。',
    recommendedPatternId: 'breath-4462-yoga',
  },
  {
    id: 'tai',
    number: 11,
    name: '泰',
    upperTrigramId: 'kun',
    lowerTrigramId: 'qian',
    lines: [1, 1, 1, 0, 0, 0],
    situationTags: ['顺境防满'],
    systemPhase: '双向畅通 · 能量、信息与信任高度耦合的协同窗口',
    coreWisdom:
      '地气在上而下降、天气在下而上升，上下交感谓之《泰》。顺境之所以珍贵，在于沟通摩擦低、努力转化率高；但卦辞早早提醒“无平不陂，无往不复”，通泰之时正是修复隐性漏洞、储备越冬粮草的最佳时机。',
    psychologicalTrap:
      '将系统顺风误当成个人全能，放松质量检验与风险对冲，甚至在舒适区中放纵习惯滑坡，让隐性熵增悄然堆积。',
    actionGuide:
      '借势完成最耗信任与协力的难事，同时把 20% 的顺境盈余投入健康底盘、知识复利与应急机制建设，不在风平浪静时拆掉救生筏。',
    lifeScienceLink:
      '正对应身体与心理稳态的高弹性区间：此时神经可塑性与学习吸收率较佳，最适合建立长期有益的习惯回路以缓冲未来必然出现的低谷。',
    recommendedPatternId: 'breath-4444-confucianism',
  },
  {
    id: 'pi',
    number: 12,
    name: '否',
    upperTrigramId: 'qian',
    lowerTrigramId: 'kun',
    lines: [0, 0, 0, 1, 1, 1],
    situationTags: ['失序闭塞', '蓄势潜伏'],
    systemPhase: '上下阻隔 · 反馈断联与投入产出失真的僵滞期',
    coreWisdom:
      '乾上坤下、各向背离谓之《否》。此刻沟通成本极高、外界激励失灵，盲目加码只会加剧内耗。智慧在于“俭德辟难”：收敛锋芒、减少无谓争辩，在外部通道封闭期悄悄保存火种、升级内部结构。',
    psychologicalTrap:
      '反复敲打一扇紧闭的门，把失败归因为别人顽固而陷入长期怨恨与反刍，白白耗散原本足以熬过寒冬的心理能量。',
    actionGuide:
      '暂停向低反馈对象过度索求认可，果断缩减虚耗社交与无意义战线；把时间收回深耕可迁移技能、整理生活秩序，静待系统接口重新打开。',
    lifeScienceLink:
      '长期低可控感与社交受挫会持续激活下丘脑-垂体-肾上腺（HPA）轴并损耗动力多巴胺基线；主动收缩战线、切换为小颗粒自我可控任务可止损皮质醇耗竭。',
    recommendedPatternId: 'breath-4262-buddhism',
  },
  {
    id: 'fu',
    number: 24,
    name: '复',
    upperTrigramId: 'kun',
    lowerTrigramId: 'zhen',
    lines: [1, 0, 0, 0, 0, 0],
    situationTags: ['转折初萌', '蓄势潜伏'],
    systemPhase: '一阳来复 · 极度低谷后微小正向信号重启的拐点',
    coreWisdom:
      '五阴在上、一阳初生于下，是为《复》。“复，其见天地之心乎”提醒我们：真正深远的转机往往悄无声息，幼小而脆弱，既不能悲观忽略它，也不能急躁拔苗助长，唯有用安静与耐心护持它度过最初的脆弱期。',
    psychologicalTrap:
      '刚恢复一点状态就立刻背回全部旧包袱、立下过于宏大的誓言，结果三天后再度反弹挫败，彻底怀疑自己。',
    actionGuide:
      '只保护这一颗“刚冒头的微阳”：每天五分钟散步、一次按时熄灯或一句坦诚对话即可；允许恢复曲线呈波浪式上行，重在连续不断而非猛烈爆发。',
    lifeScienceLink:
      '对应神经可塑性与行为重构的微小起始阶段：低阻力微习惯绕过大脑对巨变的威胁警报，依靠稳定重复逐渐增强基底节自动化奖赏回路。',
    recommendedPatternId: 'breath-5272-daoism',
  },
  {
    id: 'qian-humility',
    number: 15,
    name: '谦',
    upperTrigramId: 'kun',
    lowerTrigramId: 'gen',
    lines: [0, 0, 1, 0, 0, 0],
    situationTags: ['顺境防满'],
    systemPhase: '内实外平 · 高势能自我隐匿以降低系统摩擦的均衡态',
    coreWisdom:
      '地中有山谓之《谦》：绝非虚弱自卑，而是确有巍峨实力却不居功显摆。系统物理学中，势差过大必然招致剧烈反作用；“裒多益寡，称物平施”通过主动降低 ego 尖刺，让协作阻力骤降而长久通行。',
    psychologicalTrap:
      '把谦逊歪曲为自我贬低或讨好型退让，压制合理主张与成就感，使真实实力被误读并不断流失话语权。',
    actionGuide:
      '对外多述事实与共同贡献、少炫耀个人头衔；对内坦然肯定自己走过的难关，遇到分歧时先复述对方核心关切，让真话更容易被听见。',
    lifeScienceLink:
      '低防御姿态会显著减少人际交互中的社会威胁信号（社交评估焦虑），令对方与自身杏仁核警觉度同步下降，催产素与协作信任回路更易激活。',
    recommendedPatternId: 'breath-4444-confucianism',
  },
  {
    id: 'gen',
    number: 52,
    name: '艮',
    upperTrigramId: 'gen',
    lowerTrigramId: 'gen',
    lines: [0, 0, 1, 0, 0, 1],
    situationTags: ['止息定静', '失序闭塞'],
    systemPhase: '负反馈制动 · 在惯性失控边缘主动切入静止的止观节点',
    coreWisdom:
      '两山重立为《艮》，“时止则止，时行则行”。当代人往往极擅长加速却几乎丧失刹车能力；《艮》卦揭示真正的定力并非麻木冻结，而是在情绪、欲望或争执惯性滚烫之时，果断于临界点踩下清明的刹车。',
    psychologicalTrap:
      '将“止”误用为冷战逃避或情感麻木，外表静止不动而内心依然剧烈反刍与指责，形成隐蔽的心理内耗。',
    actionGuide:
      '设定具体的“止损闹钟”：争执升温时暂停二十分钟、深夜刷屏时放下设备、念头绕圈时转入呼吸计数；止住之后留出空白，再重新决定下一步是否前行。',
    lifeScienceLink:
      '主动抑制冲动反应直接锻炼右腹外侧前额叶与前扣带皮层的抑制控制网络，打破默认模式网络（DMN）的高速反刍循环，恢复心理空间感。',
    recommendedPatternId: 'breath-4262-buddhism',
  },
  {
    id: 'jiji',
    number: 63,
    name: '既济',
    upperTrigramId: 'kan',
    lowerTrigramId: 'li',
    lines: [1, 0, 1, 0, 1, 0],
    situationTags: ['顺境防满', '承压险阻'],
    systemPhase: '稳态已成 · 高度有序却内藏熵增隐患的完成态',
    coreWisdom:
      '水在火上、阴阳六爻各得其位谓之《既济》。看似圆满无缺，恰恰最易暗生裂隙，故爻辞警示“初吉终乱，思患而预防之”。在复杂系统中，达成稳态不是终点，而是维护秩序、防止僵化与迟滞的新起点。',
    psychologicalTrap:
      '达成阶段目标后急于宣布“彻底解决”，忽视环境漂移与细微衰退信号，等到问题全面显露时才发现已丧失迭代窗口。',
    actionGuide:
      '为已完成的项目或稳定关系保留轻量“定期体检”，识别哪一环最先出现懈怠或倦怠；在旧秩序尚未腐朽前，小步引入健康的新变数与学习反馈。',
    lifeScienceLink:
      '揭示动态稳态（homeodynamics）与热力学熵增规律：生命系统的健康从来不是冻结在静态满分，而是在持续微扰、监测与自我校准中维持适应度。',
    recommendedPatternId: 'breath-4462-yoga',
  },
];

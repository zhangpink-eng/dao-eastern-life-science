import type { TraditionId } from '../types/cultivation';

export interface EastWestPoint {
  dimension: string;
  eastView: string;
  westView: string;
}

export interface SophiaLink {
  label: string;
  philosopherId: string;
  note: string;
  path?: string;
}

export interface EastWestDialogue {
  id: string;
  title: string;
  subtitle: string;
  eastTraditionId: TraditionId;
  eastMasterId: string;
  eastFigure: string;
  westFigure: string;
  westSchool: string;
  sharedQuestion: string;
  convergence: string;
  divergence: string;
  points: EastWestPoint[];
  modernSynthesis: string;
  practiceTakeaway: string;
  sophiaLink?: SophiaLink;
}

export const EAST_WEST_DIALOGUES: EastWestDialogue[] = [
  {
    id: 'stoicism-wang-yangming',
    title: '控制二分与致良知',
    subtitle: '斯多葛学派 × 王阳明心学',
    eastTraditionId: 'confucianism',
    eastMasterId: 'wang-yangming',
    eastFigure: '王阳明',
    westFigure: '爱比克泰德 / 马可·奥勒留',
    westSchool: '斯多葛学派',
    sharedQuestion: '在动荡失控的外部世界里，人如何守住不可被剥夺的内在自由与道德主权？',
    convergence:
      '两者皆将幸福与尊严从外部得失、声誉和运气中剥离出来，直指“我之回应与念头”这一可控主权。都强调哲学不是书斋清谈，而是面对侮辱、逆境与死亡时的即刻操练。',
    divergence:
      '斯多葛偏重理性判断与冷静克制（控制感情冲动），对自然命运持顺应态度；王阳明则认为“良知”兼具道德直觉与鲜活情感（恻隐、羞恶），在“知行合一”中更强调亲身投入人伦事功而非仅作内在盾牌。',
    points: [
      {
        dimension: '主权边界',
        eastView: '心外无理，事上磨练，外境只是触发良知显发的镜面。',
        westView: '控制二分法：仅将判断、意愿与行动划归己有，结果与他评归于外部。',
      },
      {
        dimension: '情绪观',
        eastView: '喜怒哀乐发而中节，良知自有温度与分寸，不灭真情。',
        westView: '警惕错误价值判断滋生的破坏性激情，追求无扰的宁静（Apatheia）。',
      },
      {
        dimension: '修炼场域',
        eastView: '在日常政务、家庭冲突与进退难处中“事上磨心”。',
        westView: '通过晨间预演逆境、晚间自省与理性重评锻造心理韧性。',
      },
      {
        dimension: '终极气象',
        eastView: '天地万物一体之仁，以良知联通众人痛痒。',
        westView: '世界公民意识，将个人理性融入宇宙逻各斯秩序。',
      },
    ],
    modernSynthesis:
      '二者与现代认知行为疗法（CBT）的“事件—信念—反应”模型深度共振：把精力从争辩无法掌控的外界撤回，用来校准当下认知评估与价值一致的小行动。',
    practiceTakeaway:
      '下次感到委屈或愤怒时，先在纸上写两栏：“我无法控制的变量”与“此刻符合良知的一个最小行动”，做完 4 轮箱式呼吸后仅执行右栏。',
    sophiaLink: {
      label: '去《爱智之径》读爱比克泰德',
      philosopherId: 'epictetus',
      note: '互证斯多葛控制二分法与《手册》原典细读',
    },
  },
  {
    id: 'husserl-zhiyi-zhiguan',
    title: '悬置判断与如实止观',
    subtitle: '胡塞尔现象学 × 佛家天台止观',
    eastTraditionId: 'buddhism',
    eastMasterId: 'zhiyi',
    eastFigure: '智顗',
    westFigure: '埃德蒙德·胡塞尔',
    westSchool: '现象学',
    sharedQuestion: '如何摆脱先入为主的习惯滤镜，直接看清意识经验本来显现的样子？',
    convergence:
      '两者均敏锐指出日常心态被“自然态度”或“分别妄执”所劫持，把未经检验的预设当成铁板钉钉的客观现实；都要求暂停自动化评判，转而对“经验本身正在如何浮现”进行第一人称精细考察。',
    divergence:
      '胡塞尔的“现象学悬置（Epoché）”主要作为建立严格认识论与哲学科学的方法论工具；智顗的“止观双运”则以断除烦恼执着、转化生命苦迫为根本指向，并在体感、呼吸与定力训练上具备完整操作阶梯。',
    points: [
      {
        dimension: '破除对象',
        eastView: '贪嗔痴与概念戏论对当下经验的层层染色与虚构。',
        westView: '未经反思的“自然态度”与预先假定的客体实存成见。',
      },
      {
        dimension: '核心操作',
        eastView: '以“止”息散乱波涛，以“观”照见念头无常、缘起、空性。',
        westView: '加括号悬置外在实存判断，专注还原纯粹意识的意向性结构。',
      },
      {
        dimension: '身体参与',
        eastView: '调身、调息、调心并行，由粗入细稳固注意锚点。',
        westView: '偏向智性反思与第一人称文本分析，较少系统呼吸身体训练。',
      },
      {
        dimension: '终极归宿',
        eastView: '心无挂碍的解脱智慧与慈悲应物（一念三千而不执）。',
        westView: '揭露意义构成的先验主体性，为诸科学奠定严谨基础。',
      },
    ],
    modernSynthesis:
      '正念认知科学常以“去中心化”与神经现象学串联二者：第一人称精细觉察搭配第三人称脑成像，既帮助我们松开自动叙事反刍，又保留清晰而不冷漠的当下辨识力。',
    practiceTakeaway:
      '面对一件令你心烦的小事，先练习“加括号”三分钟：不急于贴上“他很自私”或“我完了”的标签，只用感官语言记录“胸口发紧、思绪重复、呼吸变浅”。',
    sophiaLink: {
      label: '去《爱智之径》读胡塞尔',
      philosopherId: 'husserl',
      note: '互证现象学悬置与第一人称意识考察',
    },
  },
  {
    id: 'spinoza-shankara-advaita',
    title: '唯一实体与不二论',
    subtitle: '斯宾诺莎 × 商羯罗不二论吠檀多',
    eastTraditionId: 'yoga',
    eastMasterId: 'shankara',
    eastFigure: '商羯罗',
    westFigure: '巴鲁赫·斯宾诺莎',
    westSchool: '近代欧陆理性主义',
    sharedQuestion: '纷繁变化的万物、心灵与物质背后，是否只有一个终极实在，人如何由此走出孤立与恐惧？',
    convergence:
      '二者均彻底否定把世界割裂为“彼岸造物主”与“卑微受造物”的二元论，坚信存在唯一的终极实在（“神即自然”与“梵我一如”）。人类的苦痛与慌乱，皆源于把局部有限视角误认作孤立全部。',
    divergence:
      '斯宾诺莎将实体同时赋予广延（物质）与思维（心灵）属性，肯定自然法则本身的必然与真实；商羯罗则更激进地视现象界的多样性为无明覆盖下的相对显现（摩耶），主张唯纯然觉性（梵）具有绝对实在性。',
    points: [
      {
        dimension: '终极本体',
        eastView: '非二元之“梵”，不可被客体化、超越名相的纯然觉性。',
        westView: '自因的唯一实体（Deus sive Natura），兼具无限属性。',
      },
      {
        dimension: '苦之成因',
        eastView: '“叠加/错认”（Adhyasa）：把有限身心误认作真实自我。',
        westView: '不充分观念导致的被动情感，把自身看作因果链之外的孤岛。',
      },
      {
        dimension: '自由路径',
        eastView: '借辨别（Viveka）与静观识破错认，安住当下无边觉察。',
        westView: '借理性理解因果必然性，升华至对整体的“理智之爱”。',
      },
      {
        dimension: '世界态度',
        eastView: '强调胜义与世俗二层真理，最终归于无执解脱。',
        westView: '肯定现世伦理、政治自由与科学探索皆是自然秩序展开。',
      },
    ],
    modernSynthesis:
      '系统论与现代生态学重述了这种“整体先于碎片”的洞见：个体的呼吸、肠道菌群、情绪与社会关系原本嵌入同一张交互之网，减少孤立感本身便能显著降低存在性焦虑。',
    practiceTakeaway:
      '在窗前静坐两分钟，依次觉察“我的想法—我的呼吸—室内空气—远处树影”，问自己：如果边界其实没有画得那么死，此刻的紧绷是否能松开一分？',
    sophiaLink: {
      label: '去《爱智之径》读斯宾诺莎',
      philosopherId: 'spinoza',
      note: '互证“神即自然”与几何学实体论',
    },
  },
  {
    id: 'jung-taiyi-jinhua',
    title: '自性整合与回光守中',
    subtitle: '荣格分析心理学 × 《太乙金华宗旨》',
    eastTraditionId: 'daoism',
    eastMasterId: 'lv-dongbin',
    eastFigure: '吕洞宾（托名传承）',
    westFigure: '卡尔·荣格',
    westSchool: '分析心理学',
    sharedQuestion: '当人被意识表层的执念与碎片化冲动撕扯时，如何借象征与内观找回完整人格？',
    convergence:
      '荣格正是读到《太乙金华宗旨》德译本后深受震撼，将其视为东西方心理转化的惊人呼应。二者都不把潜意识或躁动念头视作纯然敌人，而是借“回光/内省”把外耗的心理能量回收，在容器般的静观中完成阴影整合与人格成熟。',
    divergence:
      '荣格从临床心理与神话原型出发，强调与阴影、梦境及集体无意识展开象征对话，重在建立健康而弹性的“自性”结构；内丹传统则进一步把这种能量回流落脚在呼吸、丹田体感与身国同构的生理-意象转化体系中。',
    points: [
      {
        dimension: '能量方向',
        eastView: '“回光返照”：将顺着感官外泄之神光收回内守，生出澄明稳态。',
        westView: '从外在人格面具（Persona）撤回投射，转向内在自性化进程。',
      },
      {
        dimension: '象征语言',
        eastView: '以金华、元神、识神、铅汞水火描绘内在心理与生理动力。',
        westView: '以曼陀罗、阴影、阿尼玛与炼金术隐喻描述潜意识整合阶段。',
      },
      {
        dimension: '对立处理',
        eastView: '识神退位而元神用事，调和刚柔水火使躁动归于温厚。',
        westView: '不压抑对立冲动，在张力中持有“超越功能”等待新综合涌现。',
      },
      {
        dimension: '实操锚点',
        eastView: '垂帘含光、微守眉心与脐下丹田，绵长呼吸沉淀身心。',
        westView: '梦境记录、积极想象与绘画曼陀罗，将幽暗感受具象表达。',
      },
    ],
    modernSynthesis:
      '将两者合参能避免两大极端：既不陷入缺乏身体根基的纯概念剖析，也不落入神秘玄虚的逃避幻想，而是把情绪阴暗面转化为可被安放、理解与整合的生命燃料。',
    practiceTakeaway:
      '当某种反复出现的情绪困扰你时，先花三分钟用道家绵长呼气安顿小腹，再把它画成或写成“一个来访的信使”，问它正在提醒你哪项被忽略的需求。',
    sophiaLink: {
      label: '去《爱智之径》读叔本华',
      philosopherId: 'schopenhauer',
      note: '互证意志、潜意识与东方静观传统',
    },
  },
  {
    id: 'aristotle-zhongyong',
    title: '实践智慧与中庸之道',
    subtitle: '亚里士多德 × 《中庸》',
    eastTraditionId: 'confucianism',
    eastMasterId: 'zengzi-zisi',
    eastFigure: '曾子与子思',
    westFigure: '亚里士多德',
    westSchool: '德性伦理学',
    sharedQuestion: '美德不是死板戒律，人如何在具体多变的生活处境里精准拿捏“刚刚好”的分寸？',
    convergence:
      '两者皆坚决反对“机械折中”的平庸理解：所谓“中”或“黄金中道”，是在特定人、时、事中避开过度与不及的动态最优解；而且都强调德性并非天生一次到位，而是靠长期日常练习养成习惯与直觉分寸。',
    divergence:
      '亚里士多德重在通过城邦公共实践锤炼“实践智慧（Phronesis）”，将沉思理性置于人类卓越活动之顶；《中庸》则把日常分寸一路上溯至天地秩序的“诚”与“慎独”，在无人监督的微细动念处同样要求如一。',
    points: [
      {
        dimension: '中的本质',
        eastView: '“时中”与“致中和”：如弓弦张弛随境而调，绝非折半和稀泥。',
        westView: '德性是处于过度与不及之间的合宜状态（例如勇敢介于鲁莽与怯懦）。',
      },
      {
        dimension: '养成机制',
        eastView: '慎独、博学、审问、慎思、明辨、笃行，在微处修养不偏。',
        westView: '反复实践公正与节制之行，由“做”塑成稳定的品格习惯。',
      },
      {
        dimension: '情感地位',
        eastView: '喜怒哀乐“发而皆中节”，情绪本然即是和谐秩序的一部分。',
        westView: '在恰当时间、对恰当对象、以恰当方式与分寸去感受与行动。',
      },
      {
        dimension: '终极支撑',
        eastView: '以“诚”贯通内心与外在天地，达至“致中和，天地位焉”。',
        westView: '以蓬勃完善的整全人生（Eudaimonia）与理智沉思为最高善。',
      },
    ],
    modernSynthesis:
      '现代自适应控制与情绪调节研究印证了“时中”逻辑：健康人格从不等于永远温和或永远强硬，而是具备高度情境敏感度，能依据反馈灵活动态微调输出强度。',
    practiceTakeaway:
      '复盘今天一次让你略感后悔的表达，写下它的“过度版”和“不及版”，再拟定一句“发而中节”的替代说法，为下一次同类处境预先排练。',
    sophiaLink: {
      label: '去《爱智之径》读亚里士多德',
      philosopherId: 'aristotle',
      note: '互证黄金中道与《尼各马可伦理学》细读',
    },
  },
  {
    id: 'heraclitus-zhuangzi-flux',
    title: '万物皆流与游刃有余',
    subtitle: '赫拉克利特 × 庄子',
    eastTraditionId: 'daoism',
    eastMasterId: 'zhuangzi',
    eastFigure: '庄子',
    westFigure: '赫拉克利特',
    westSchool: '古希腊前苏格拉底自然哲学',
    sharedQuestion: '当一切事物都在永恒变化与对立转换中奔涌时，人为何还要执着于静止的标签与死磕的意志？',
    convergence:
      '两人都以流动之水与生灭之火为根本隐喻，揭示“对立面彼此依存并互相转化”的深层法则（“上坡路与下坡路是同一条路”，与“方生方死，方死方生”）。真正的智慧不是筑堤阻挡变化，而是学会与流变共舞。',
    divergence:
      '赫拉克利特笔调冷峻刚毅，突出斗争张力与严密支配万物的“逻各斯（Logos）”；庄子则化严峻为从容逍遥，以幽默寓言化解价值僵化，在顺应物性（庖丁解牛、乘物游心）中腾出自在呼吸的心理空间。',
    points: [
      {
        dimension: '变化本体',
        eastView: '“物化”与“道通为一”，一切形态只是气之聚散暂歇。',
        westView: '“人不能两次踏入同一条河流”，万物如活火按尺度燃熄。',
      },
      {
        dimension: '对立关系',
        eastView: '是非彼我互为前提，打破僵化二元评判即可消解对立焦虑。',
        westView: '对立面的张力如弓与琴弦，冲突本身维系着宇宙和谐。',
      },
      {
        dimension: '面对无常',
        eastView: '安时而处顺，以轻盈无执的“游”代替沉重死板的“抓”。',
        westView: '清醒直面变化法则，拒绝沉睡在静止幻想的狭隘小世界里。',
      },
      {
        dimension: '行动美学',
        eastView: '“依乎天理，因其固然”，借势避骨而令工具历久如新。',
        westView: '洞悉事物内在节律，于动态博弈中持守清醒的尺度感。',
      },
    ],
    modernSynthesis:
      '心理灵活性（ACT 接纳承诺疗法）核心正与二者相通：焦虑常来自试图用固定剧本控制流动生活；学会在变化里微调姿态，远比强行冻结现状更有生命力。',
    practiceTakeaway:
      '把一句让你僵住的自我判断（如“我总是拖延”）改写为流动陈述（“此刻在面对这件事时，我正感到阻力与想逃避的冲动”），留意身体是否松动了一点。',
    sophiaLink: {
      label: '去《爱智之径》读赫拉克利特',
      philosopherId: 'heraclitus',
      note: '互证“万物皆流”与对立统一逻各斯',
    },
  },
  {
    id: 'william-james-patanjali',
    title: '意识流与心波平息',
    subtitle: '威廉·詹姆斯 × 帕坦伽利《瑜伽经》',
    eastTraditionId: 'yoga',
    eastMasterId: 'patanjali',
    eastFigure: '帕坦伽利',
    westFigure: '威廉·詹姆斯',
    westSchool: '机能主义心理学 / 实用主义',
    sharedQuestion: '人类的注意力为什么总是漂浮跳跃，我们究竟能否像训练肌肉一样主动驯服注意？',
    convergence:
      '威廉·詹姆斯曾感叹“反复把游走的注意温柔带回，正是判断力、品格与意志的根本所在”——这与《瑜伽经》开篇“止息心识之波动（Chitta Vritti Nirodha）”及“练习与不执（Abhyasa & Vairagya）”几乎逐字呼应。',
    divergence:
      '詹姆斯以精密科学观察剖析意识流、习惯与身体情绪反馈，旨在服务现代心理学与积极行动；帕坦伽利则构建了从伦理自律、体式呼吸到专注禅定的八支体系，最终指向超越日常自我叙事的澄明觉照（Kaivalya）。',
    points: [
      {
        dimension: '心灵画像',
        eastView: '如风中起伏的湖面心波（Vritti），记忆、幻想、误解时刻荡漾。',
        westView: '如奔流不息的“意识流”，兼具连续跳跃与边缘余光。',
      },
      {
        dimension: '核心难题',
        eastView: '观者误与心波混为一谈，随波动喜怒轮转而丧失本真清明。',
        westView: '注意天然偏好新奇与刺激，缺少主动锚定便被习惯冲走。',
      },
      {
        dimension: '训练公式',
        eastView: '“反复稳固练习（Abhyasa）”搭配“温柔不贪着结果（Vairagya）”。',
        westView: '把走神视为练习常态，每次温柔拉回即是一次神经习惯重塑。',
      },
      {
        dimension: '身心关联',
        eastView: '呼吸稳则心念稳，体式与调息为注意安顿提供安静底盘。',
        westView: '身体状态与动作反馈直接参与情绪体验的建构与转化。',
      },
    ],
    modernSynthesis:
      '当代认知神经科学证实了这种“拉回训练”机制：每一次觉察到走神并将注意移回呼吸，都会同步锻炼背外侧前额叶的执行控制网络与岛叶的元觉察敏感度。',
    practiceTakeaway:
      '做 5 分钟瑜伽平衡调息时，不再懊恼“我又走神了”，而是每发现一次走神就在心中微笑默念“已拉回”，把它当作一次成功的意志力深蹲。',
    sophiaLink: {
      label: '去《爱智之径》读威廉·詹姆斯',
      philosopherId: 'james',
      note: '互证意识流、注意训练与实用主义行动观',
    },
  },
  {
    id: 'hume-nagarjuna-noself',
    title: '捆绑自我与缘起无我',
    subtitle: '大卫·休谟 × 龙树中观学派',
    eastTraditionId: 'buddhism',
    eastMasterId: 'nagarjuna',
    eastFigure: '龙树',
    westFigure: '大卫·休谟',
    westSchool: '苏格兰经验主义',
    sharedQuestion: '当我们真正向内仔细搜寻时，那个恒常不变、独立主宰一切的“实体我”究竟在哪里？',
    convergence:
      '休谟向内省察时发现，除了冷热、喜悲、念头与印象的不断交替，根本找不到一个独立永恒的“自我实体”，遂提出“捆绑理论（Bundle Theory）”。龙树则以极其锋利的逻辑证明：一切事物包括“我”，都依赖条件关系暂存，没有孤立自性（空性）。',
    divergence:
      '休谟在解构自我实体后坦然退回日常习惯与社会同情，将其视作难以消除的哲学悖论（并在怀疑论书斋与台球桌之间切换）；龙树则视“空性”为彻底化解执着与恐惧的解放之钥，指出正是因为无自性，成长、慈悲与改变才成为可能。',
    points: [
      {
        dimension: '自我真相',
        eastView: '五蕴和合之假名，离开条件关系并不存在独立不变的内核。',
        westView: '一束急速流动的知觉与印象，找不到其背后隐藏的实体基质。',
      },
      {
        dimension: '论证方式',
        eastView: '归谬破斥“一异有无”四句执见，凸显一切皆依缘而立。',
        westView: '严格依据第一人称经验检验，拒绝缺乏印象依据的形而上预设。',
      },
      {
        dimension: '解构后果',
        eastView: '卸下沉重固定的自我防卫，反倒生出更广阔的自由与无条件慈悲。',
        westView: '承认理性界限，回到温厚的日常习惯、经验合作与人情共鸣。',
      },
      {
        dimension: '常见误读',
        eastView: '绝非虚无“什么都没有”，而是“因空故一切法得成”。',
        westView: '绝非否定日常人格连续感，而是否认实体灵魂的哲学独断。',
      },
    ],
    modernSynthesis:
      '现代认知科学与预测加工模型同样发现：大脑并不存在一个控制全局的“中央小人”，所谓的“我”是由身体内感受、记忆叙事与社会反馈实时编织的动态界面。',
    practiceTakeaway:
      '当你被一句否定刺痛时，试着问：“痛的是哪一个固定标签？如果这个‘我’只是此刻不断流动的经验束，我还需要拼命捍卫一块永不变形的雕塑吗？”',
    sophiaLink: {
      label: '去《爱智之径》读大卫·休谟',
      philosopherId: 'hume',
      note: '互证“自我捆绑理论”与经验主义论证',
    },
  },
];

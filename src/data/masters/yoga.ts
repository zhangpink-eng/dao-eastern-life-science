import type { Master } from '../../types/cultivation';

export const YOGA_MASTERS: Master[] = [
  {
    id: 'patanjali',
    name: '帕坦伽利',
    title: '《瑜伽经》编撰者 · 八支瑜伽工程架构师',
    period: '约公元前2世纪—公元4世纪（学界多定为约2—4世纪）',
    traditionId: 'yoga',
    lineage: '古典胜论—数论派瑜伽（Rāja Yoga）',
    oneLineInsight: '你之所以看不清自己和世界，不是因为眼睛瞎了，而是心湖表面的波纹抖得太剧烈。',
    tagline: '以196条如钻石般精炼的经文，构建人类最早也最系统的身心八阶训练手册。',
    tags: ['八支瑜伽', '心意波动', '调息法', '制感', '三摩地'],
    flagshipModelId: 'eight-limbs-chakras',
    layer1: {
      dilemma:
        '想靠冥想获得宁静，却发现身体僵硬、呼吸短浅、生活一团糟、感官天天被手机拉扯，一闭眼满脑子旋涡。',
      analogyTitle: '起风的湖面与清澈的湖底',
      analogy:
        '湖底的宝石（真实的觉知）一直都在那里，从来没丢过。但只要风不停吹（生活混乱、呼吸紊乱、欲望拉扯），水面全是波纹，你看到的永远是扭曲晃动的倒影。八支瑜伽就是按顺序关窗、平波、见底的完整施工图。',
      coreTeachings: [
        '瑜伽即止息心意波动：一切练习的核心目标在于平息多余心理噪音。',
        '八支递进：由伦理环境（持戒、精进），到身息底座（体式、调息），再到收摄与入定。',
        '练习与放下双轮：持续温和重复（Abhyāsa），同时不死抓结果（Vairāgya）。',
      ],
    },
    layer2: {
      sections: [
        {
          title: '心意波动：经典瑜伽的第一性定义',
          body:
            '《瑜伽经》第二句干脆利落地定义了一切：Yogaś citta-vṛtti-nirodhaḥ——**瑜伽就是[[chitta-vritti|心意波动]]的止息**。注意，帕坦伽利并非叫人毁掉大脑思考能力，而是分清五类波纹（正确认知、误解、想象、睡眠、记忆），不让它们像背景噪音一样擅自篡夺“我是谁”的宝座。',
        },
        {
          title: '八支瑜伽：由粗入精的工程闭环',
          body:
            '现代健身房常把瑜伽缩写为拉伸动作，但在帕坦伽利那里，体式只是第三支。完整的**[[ashtanga-yoga|八支瑜伽]]**从不伤害、不偷盗等外部伦理减噪出发（持戒、精进），用稳固舒适的体式与**[[pranayama|调息法]]**校稳身息底座，再通过关键枢纽**[[pratyahara|制感]]**切断对外界的惯性抓取，最后才自然过渡到专注、[[dhyana|禅定]]与[[samadhi|三摩地]]。',
        },
        {
          title: '精进与放手：防止修学沦为绩效焦虑',
          body:
            '帕坦伽利给实修者留了极其温柔的双保险：既要持续稳定地练习（Abhyāsa），又必须配合松开执念的放下（Vairāgya）。**没有练习，平静只是偶发；没有放下，练习会变成另一种紧绷的强迫。**',
        },
      ],
      pitfalls: [
        {
          misconception: '瑜伽就是把腿掰到脖子后面做高难度杂技动作。',
          correction:
            '《瑜伽经》对体式的定义只有一句：“稳定而舒适”（sthira sukham āsanam）。一切以疼痛和憋气为代价的拗造型都背离古典瑜伽。',
        },
        {
          misconception: '修到后面就能随便停掉生活纪律，只靠冥想搞定一切。',
          correction:
            '前两支（持戒与精进）是降噪基石；若每天透支欺骗、人际剧烈冲突，神经系统根本无法安心进入禅定。',
        },
      ],
    },
    layer3: {
      quotes: [
        {
          id: 'patanjali-q1',
          original: 'Yogaś citta-vṛtti-nirodhaḥ.',
          originalLang: '梵文',
          vernacular: '瑜伽即是心意波动的止息。',
          source: '《瑜伽经》1.2',
          commentary: '短短四个词立下古典瑜伽总纲，将焦点从体能竞赛拉回意识澄清。',
        },
        {
          id: 'patanjali-q2',
          original: 'Sthira sukham āsanam.',
          originalLang: '梵文',
          vernacular: '体式应当是稳固而舒适的。',
          source: '《瑜伽经》2.46',
          commentary: '判断任何坐姿或伸展是否合格的最简金标准。',
        },
      ],
      works: [
        {
          title: '《瑜伽经》（Yoga Sūtras）',
          period: '古典时期',
          summary: '分定品、修品、神通品、解脱品四章共196条格言，堪称东方心智科学巅峰之作。',
        },
      ],
      practiceGuide:
        '按“微型八支”完成一次15分钟练习：① 关手机静音（持戒/制感）；② 做3分钟肩颈与脊柱温和伸展至稳固舒适（体式）；③ 做5分钟“吸4秒—呼6秒”轻柔鼻呼吸（调息）；④ 最后7分钟安静感受眉心与胸口波动慢慢平缓，如实安住（专注/禅定）。',
    },
    lifeScienceNote:
      '帕坦伽利八支结构精准对应现代身心干预的“自下而上＋自上而下”整合模型：体式改善本体感觉，调息通过呼吸性窦性心律不齐（RSA）提高 HRV，制感降低外界感觉过载，最终为专注心流与默认模式网络静默创造最优生理前提。',
    keyTermIds: [
      'ashtanga-yoga',
      'chitta-vritti',
      'pranayama',
      'prana',
      'pratyahara',
      'dhyana',
      'samadhi',
      'hrv',
      'respiratory-sinus-arrhythmia',
      'flow-state',
    ],
    relatedMasters: ['shankara', 'svatmarama', 'vivekananda', 'krishnamacharya', 'shakyamuni', 'zhiyi'],
  },
  {
    id: 'shankara',
    name: '商羯罗',
    title: '不二论吠檀多宗师 · 五鞘辨析与梵我哲学家',
    period: '约788—820年（传统纪年）',
    traditionId: 'yoga',
    lineage: '不二论吠檀多（Advaita Vedānta）',
    oneLineInsight: '那个安静看着你情绪翻腾、身体衰老的觉知本身，从来没有被波浪打湿过一分。',
    tagline: '以极致澄明的辨析力剥开五鞘外壳，将“你是谁”从有限脆弱的角色标签中彻底解放。',
    tags: ['梵我合一', '五鞘', '不二论', '觉知', '辨析'],
    flagshipModelId: 'five-sheaths-synthesis',
    layer1: {
      dilemma:
        '把全部自我价值都死死捆绑在外貌、头衔、情绪好坏或账户数字上，这些东西一旦晃动，整个人就天塌地陷。',
      analogyTitle: '月夜里被错看成毒蛇的麻绳',
      analogy:
        '昏暗小路上你看见一条“毒蛇”，吓得心跳飙升、浑身冒汗；走近拿灯一照，原来只是一根盘着的麻绳。现实里的很多恐慌和自我否定，都是大脑在低光下误认“叠加投影”为真实本体。灯光亮起（智慧辨析），恐惧瞬间消散。',
      coreTeachings: [
        '五鞘分层辨析：身体、能量、情绪、理智都是被观察的层层外壳，而非观察者本身。',
        '梵我合一：个体纯粹觉知与宇宙整体实相本无二致。',
        '“不是这个，也不是那个”（Neti Neti）：用温柔否定法卸下狭窄的自我认领。',
      ],
    },
    layer2: {
      sections: [
        {
          title: '五鞘架构：逐层剥洋葱式的身心整合',
          body:
            '承袭《泰帝利耶奥义书》，商羯罗把人的经验系统精密拆解为**[[koshas|五鞘]]**：食物鞘（躯体）、[[prana|能量鞘]]（呼吸与神经节律）、意念鞘（情绪与冲动）、智慧鞘（辨别与[[metacognition|元认知]]）与喜悦鞘（深层宁静）。它既是定位困扰的绝佳地图——例如疲惫常源于前两鞘，焦灼常源于第三鞘——又提醒我们不要把自己永远缩死在某一层外壳里。',
        },
        {
          title: '梵我合一：不是傲慢，而是松开孤立',
          body:
            '商羯罗不二论最核心的洞察是**[[atman-brahman|梵我合一]]**。剥除所有会变化的标签后，留下的是纯粹、开放、能见证一切变化的“觉知背景”。它不是教人狂妄地说“我主宰宇宙”，恰恰相反，它把人从窒息的孤岛感里捞出来，如海洋中的浪花终于认出自己就是水本身。',
        },
        {
          title: '辨析（Viveka）与真我参究',
          body:
            '相较于偏重体式调息的路径，商羯罗以极锐利的哲学辨析切入，与佛教中观[[shunyata|空性]]在破除僵化实体上遥相呼应，也为近代拉玛那·马哈希的[[atma-vichara|真我参究]]铺平道路：每当强烈焦虑说“我完了”，轻轻反问“是谁在看着这个念头出现？”',
        },
      ],
      pitfalls: [
        {
          misconception: '说“现象都是幻象（Māyā）”，是不是否定吃饭、工作和科学规律？',
          correction:
            '商羯罗明确划分经验真实与绝对真实。在日常生活层（Vyāvahārika），身体需要营养、行动遵守因果，绝不能用“一切是幻”逃避责任。',
        },
        {
          misconception: '五鞘越往里是不是越高级，所以可以忽略身体不管？',
          correction:
            '五鞘是同心嵌套的活系统；忽略食物鞘与能量鞘的基础照料，所谓高阶觉察往往站不稳脚跟。',
        },
      ],
    },
    layer3: {
      quotes: [
        {
          id: 'shankara-q1',
          original: 'Brahma satyam, jagan mithyā, jīvo brahmaiva nāparaḥ.',
          originalLang: '梵文（传统归商羯罗纲要）',
          vernacular: '终极实相恒常真实，现象界如变幻投影而非独立实体，个体真我与整体实相本无分别。',
          source: '《辨析宝珠》（传统归名商羯罗）与不二论要旨',
          commentary: '以三句短语高度凝练不二论吠檀多的核心视角转换。',
        },
        {
          id: 'shankara-q2',
          original: '我不是心意、智识、自我感与记忆……我是纯粹的觉知与宁静。',
          originalLang: '梵文译意（《涅槃六颂》Nirvāṇa Ṣaṭkam）',
          vernacular: '剥离掉所有随时间变动的身心部件与角色标签，留下的便是那个澄明自在的见证本身。',
          source: '《Nirvāṇa Ṣaṭkam》',
          commentary: '极佳的晚间解离冥想诵词，能迅速卸下白天背负的身份焦虑。',
        },
      ],
      works: [
        {
          title: '《梵经注》（Brahma Sūtra Bhāṣya）',
          period: '约8世纪',
          summary: '印度哲学史上逻辑最严密宏大的注疏巨著之一，奠定不二论体系。',
        },
        {
          title: '《奥义书注》与《辨析宝珠》（传统归名）',
          period: '古典时期',
          summary: '深入阐发五鞘、绳蛇之喻与辨析出离的哲学与实修手册。',
        },
      ],
      practiceGuide:
        '下次因失败、被批评或身体不适而心神不宁时，花3分钟做一次“五鞘扫层”：① 食物鞘：我的肩背紧吗？渴了吗？② 能量鞘：呼吸急还是浅？放长三口呼气；③ 意念鞘：此刻是什么情绪浪头？④ 智慧鞘：大脑在编什么绝对化结论？⑤ 喜悦/觉知背景：安静看着以上四层变化的那个空间，此刻是不是依然完整安静？',
    },
    lifeScienceNote:
      '商羯罗的五鞘分层恰好映照现代整合身心医学的多层干预框架（代谢与营养→呼吸自主神经→边缘情绪→前额叶元认知→整体幸福感），而“见证者视角”能有效弱化内侧前额叶中自我贬低的叙事活动。',
    keyTermIds: ['koshas', 'atman-brahman', 'chitta-vritti', 'atma-vichara', 'samadhi', 'interoception', 'shunyata'],
    relatedMasters: ['patanjali', 'ramana-maharshi', 'vivekananda', 'nagarjuna', 'zhang-boduan'],
  },
  {
    id: 'svatmarama',
    name: '斯瓦特玛拉玛',
    title: '《哈他瑜伽之光》作者 · 身息与脉轮调练大师',
    period: '约15世纪',
    traditionId: 'yoga',
    lineage: '纳斯传承 · 古典哈他瑜伽',
    oneLineInsight: '既然心神太躁抓不住，不如反过来从稳固脊柱、清洁呼吸与柔和伸展这扇侧门进去。',
    tagline: '系统整理体式、调息、身印与气脉图谱，为全球现代瑜伽实践打下最坚实的技术地基。',
    tags: ['哈他瑜伽', '气脉与脉轮', '调息法', '普拉纳', '身息合一'],
    layer1: {
      dilemma:
        '一味坐着强迫大脑“别想了、安静点”，结果越坐越焦躁烦闷，身心积压的僵硬毫无出口。',
      analogyTitle: '飘动的风筝与手里的线',
      analogy:
        '呼吸（普拉纳）和心意就像拴在同一根线上的风筝与手。光冲风筝大喊“别飘了”毫无作用，但只要你温和稳定地牵住呼吸这根线，心意这只狂舞的风筝自然会缓缓安定下来。',
      coreTeachings: [
        '呼吸稳则心稳：哈他瑜伽视呼吸控制为直通心意澄明的物理杠杆。',
        '身是器皿：先通过体式与洁净法让身体通畅轻盈，再谈高阶静定。',
        '阴阳平衡：“哈”（日/交感活力）与“他”（月/副交感修复）的动态调和。',
      ],
    },
    layer2: {
      sections: [
        {
          title: '以身入心：普拉纳与调息法的物理杠杆',
          body:
            '斯瓦特玛拉玛在《哈他瑜伽之光》里留下了一句极其精辟的身心宣言：“**气动则心摇，气稳则心静**。”相比于直接和混乱的思绪肉搏，哈他瑜伽选择了一条聪明得多的旁路——用伸展激活本体感觉，再借[[pranayama|调息法]]（如交替鼻孔呼吸 Nāḍī Śodhana、蜜蜂嗡鸣呼吸 Bhrāmarī）温和牵动[[prana|普拉纳]]与[[autonomic-nervous-system|自主神经系统]]。',
        },
        {
          title: '气脉与脉轮：古印度版躯体能量地图',
          body:
            '哈他经典详述了左脉（清凉、偏副交感）、右脉（温热、偏交感）与中脉的协同，以及沿脊柱排列的[[nadis-chakras|气脉与脉轮]]。剥去神秘色彩来看，它与中国道家的[[meridians|经络]]及[[microcosmic-orbit|小周天]]颇有异曲同工：**通过将注意力与呼吸引向躯干中轴及各神经丛所在区域，消除单侧失衡与僵硬。**',
        },
        {
          title: '渐进安全的呼吸原则',
          body:
            '古籍中虽记载了强度很高的屏息（Kumbhaka）与洁净法，但斯瓦特玛拉玛反复警告：**调息必须如驯服狮子、大象与老虎一般缓慢耐心**，急功近利反会损伤呼吸与神经。对现代练习者而言，温和渐进地提升[[co2-tolerance|二氧化碳耐受]]才是安全长久的正道。',
        },
      ],
      pitfalls: [
        {
          misconception: '把脉轮理解成身体里真实可以拍 X 光片找到的发光圆盘。',
          correction:
            '脉轮并非解剖学实体器官，而是古人用于整合体觉、情绪主题与脊柱中轴注意力的象征性功能地图。',
        },
        {
          misconception: '盲目模仿古书里高难度的长时间闭气或倒立技巧。',
          correction:
            '古代修炼多有师承监护与特殊前提；日常修学应严守舒适呼吸原则，头晕、耳鸣、胸闷时立即停止。',
        },
      ],
    },
    layer3: {
      quotes: [
        {
          id: 'svatmarama-q1',
          original: 'Cale vāte calaṁ cittaṁ niścale niścalaṁ bhavet.',
          originalLang: '梵文',
          vernacular: '呼吸飘忽波动时，心意便随之摇摆；呼吸稳固安宁时，心意也随之沉静下来。',
          source: '《哈他瑜伽之光》2.2',
          commentary: '用最简洁的因果句式点破“身息心理学”的核心开关。',
        },
        {
          id: 'svatmarama-q2',
          original: '正如驯服狮子、大象与老虎一般，气息应当一点一点轻柔地调顺。',
          originalLang: '梵文译意',
          vernacular: '不要粗暴逼迫呼吸，必须耐心温和地循序渐进，否则反而会伤及自身。',
          source: '《哈他瑜伽之光》2.15',
          commentary: '所有调息练习最重要的安全护栏。',
        },
      ],
      works: [
        {
          title: '《哈他瑜伽之光》（Haṭha Yoga Pradīpikā）',
          period: '约15世纪',
          summary: '分体式、调息与洁净法、身印与三摩地四章，是最具影响力的古典哈他典籍。',
        },
      ],
      practiceGuide:
        '练习5分钟“交替鼻孔呼吸”（Nāḍī Śodhana）：脊背坐直，右拇指轻掩右鼻孔，左鼻轻柔吸气4秒；轻掩左鼻孔，右鼻缓慢呼气6秒；接着右鼻吸4秒，左鼻呼6秒为一轮。全程轻柔无声、绝不憋气，体会两侧鼻腔与情绪迅速变得均衡安稳。',
    },
    lifeScienceNote:
      '斯瓦特玛拉玛所描述的左/右脉平衡与交替鼻孔呼吸、蜜蜂嗡鸣呼吸（Bhrāmarī），经多项生理研究验证可通过改善鼻腔一氧化氮流动、迷走神经反射与 CO₂ 耐受阈值，快速降低交感兴奋与收缩压波动。',
    keyTermIds: [
      'pranayama',
      'prana',
      'nadis-chakras',
      'pratyahara',
      'autonomic-nervous-system',
      'co2-tolerance',
      'meridians',
    ],
    relatedMasters: ['patanjali', 'krishnamacharya', 'lv-dongbin', 'gehong', 'huangdi-qibo'],
  },
  {
    id: 'ramana-maharshi',
    name: '拉玛那·马哈希',
    title: '阿鲁纳恰拉圣者 · “我是谁”真我参究导师',
    period: '1879—1950年（近代印度）',
    traditionId: 'yoga',
    lineage: '现代不二论与真我参究',
    oneLineInsight: '你无需辛苦扫清一万个烦恼念头，只需轻声追问一句：此刻说“我好烦”的那个“我”到底是谁？',
    tagline: '十七岁直面死亡体验后终生静居圣山，以极简、无仪式门槛的“真我参究”直指寂静本心。',
    tags: ['真我参究', '我是谁', '梵我合一', '寂静', '元认知'],
    layer1: {
      dilemma:
        '越想解决“焦虑、羞耻、孤独、不被理解”，大脑就越不断生出新的“我该如何如何”，陷入无休止的自我内耗旋涡。',
      analogyTitle: '抓贼的警察与不存在的贼',
      analogy:
        '想把脑海里每个念头一一抓住消灭，就像警察乔装成小偷在屋里抓小偷，越抓越热闹。马哈希的办法极聪明：直接追问“是谁在发号施令？这根把所有烦恼串起来的‘我’字线头，到底拴在哪里？”线头一松，整串念头自然散开。',
      coreTeachings: [
        '我是谁（Nān Yār）：把向外纠缠的注意力掉转180度，回望念头的源头。',
        '念头依附于“我”念：所有担忧都以“我”为宿主，看清宿主便平息大半。',
        '不离生活：无需抛弃工作与家庭，在日常活动里安静保留内在见证空间。',
      ],
    },
    layer2: {
      sections: [
        {
          title: '真我参究：直取源头的极简刀法',
          body:
            '面对现代人越学越复杂的修行焦虑，马哈希只给出了一把极其利落的手术刀——**[[atma-vichara|真我参究]]**。他教导说：每当愤怒、担忧或悲伤升起时，不必陷入跟念头辩论的泥潭，只需温和问一句：**“这个念头是对谁升起的？”**答案总是“对我”。紧接着再静问：**“我是谁？”**——注意，千万别用脑筋急转弯或背诵哲学去回答，只需把注意力安静地停在问完后的那一瞬留白里。',
        },
        {
          title: '超越默认模式网络的自我叙事中心',
          body:
            '马哈希敏锐地发现，所有令人疲惫的内耗都黏附在一个核心词上——“我”。在现代脑科学中，这恰好对应过度自转的[[dmn|默认模式网络]]（DMN）。当人反复用[[atma-vichara|真我参究]]把注意焦点从“关于我的故事”转向“见证故事的静谧空间”，就自然体证了商羯罗所说的[[atman-brahman|梵我合一]]，无需任何繁复仪式。',
        },
        {
          title: '寂静的禅定不需要躲进山洞',
          body:
            '虽然马哈希本人一生安静留在南印度圣山，但面对来自全球的工程师、医生与主妇，他总是反复强调：**阻碍平静的不是你的工作和孩子，而是“我是行动者、我必须掌控一切”的执念。**这份直截洒脱与禅宗惠能的“无念不离世间觉”宛如同一颗明珠的两面。',
        },
      ],
      pitfalls: [
        {
          misconception: '一直嘴里念叨“我是谁、我是谁”当作咒语重复就行。',
          correction:
            '机械念口诀反而制造新噪音。关键是“转身回看”的动作——把向外追逐的聚光灯轻轻转回觉知自身。',
        },
        {
          misconception: '问完“我是谁”没找到答案，是不是自己悟性太差失败了？',
          correction:
            '头脑找不到概念答案正是成功！那一刻短暂的空白与无念清晰，恰恰就是你真正想要体验的宁静背景。',
        },
      ],
    },
    layer3: {
      quotes: [
        {
          id: 'ramana-q1',
          original: '你已经是你一直在寻找的那份平静；唯一妨碍它的，是你以为自己还没有得到它。',
          originalLang: '泰米尔语/英语转译',
          vernacular: '不必拼命向外抓凑宁静，只需看见不断制造“我还不够”的那个念头。',
          source: '《拉玛那·马哈希对话录》要旨',
          commentary: '一句话卸下现代修行者身上最沉重的“精神绩效焦虑”。',
        },
        {
          id: 'ramana-q2',
          original: '当其他念头升起时，不要追随它们，而应当追问：它们是对谁升起的？',
          originalLang: '泰米尔语译意',
          vernacular: '念头再多也无妨，只要温和回问一句“是谁在经历它”，注意力便能立刻回到源头。',
          source: '《我是谁？》（Nān Yār）',
          commentary: '极易记忆、随时可在地铁或会议间隙使用的微型锚点。',
        },
      ],
      works: [
        {
          title: '《我是谁？》（Who Am I? / Nān Yār）',
          period: '20世纪初（弟子整理问答）',
          summary: '篇幅仅数千字，直白清澈，毫无繁琐术语门槛的真我参究入门小册。',
        },
        {
          title: '《拉玛那·马哈希对话录》（Talks with Sri Ramana Maharshi）',
          period: '1935—1939年记录',
          summary: '跨越东西方背景的数百场问答实录，温和幽默又直透本质。',
        },
      ],
      practiceGuide:
        '今天在焦虑或烦躁浮现的瞬间，尝试60秒“转身回看”：① 听见脑内念头（如“这事肯定搞砸了”）；② 不反驳、不安慰，只轻问：“这个担心是对谁升起的？”；③ 再轻轻问：“此刻觉察到这一切的‘我’是什么样子？”安静停留在随后的三秒沉默里，感受胸腔的松宽。',
    },
    lifeScienceNote:
      '神经影像研究提示，专注于“是谁在体验”的开放式自我觉知能打破默认模式网络（DMN）中“叙事性自我”的死循环，将其重心转向“体验性觉知”（元认知与岛叶此刻感官），迅速减弱焦虑反刍。',
    keyTermIds: ['atma-vichara', 'atman-brahman', 'dhyana', 'dmn', 'metacognition'],
    relatedMasters: ['shankara', 'huineng', 'patanjali', 'vivekananda', 'shakyamuni'],
  },
  {
    id: 'vivekananda',
    name: '辨喜',
    title: '王瑜伽现代化先驱 · 东方内修与科学对话桥梁',
    period: '1863—1902年（近代印度）',
    traditionId: 'yoga',
    lineage: '罗摩克里希纳传统 / 现代整合瑜伽',
    oneLineInsight: '真正的灵性不是畏缩逃避现实的脆弱神秘，而是能经得起理性检验、让人更加勇敢清醒的心智科学。',
    tagline: '首次将瑜伽与吠檀多系统引入现代全球视野，主张用科学实验精神检验内在意识训练。',
    tags: ['王瑜伽', '科学互证', '四瑜伽整合', '专注力', '心理韧性'],
    flagshipModelId: 'neuro-cultivation',
    layer1: {
      dilemma:
        '觉得传统修行太玄虚迷信难以信任，而纯物质与工具理性的生活又让人精神空虚、缺乏内在定海神针。',
      analogyTitle: '把意识当作实验室',
      analogy:
        '辨喜常对现代听众说：科学从不要求你盲目轻信，它只说“按步骤做实验，亲自看结果”。内在修学也一样——身体是你的仪器，呼吸与注意力是旋钮，专注与宁静是可被你亲身验证的实验读数。',
      coreTeachings: [
        '四瑜伽整全路径：兼顾行动（业瑜伽）、情感（奉爱）、辨析（智瑜伽）与专注（王瑜伽）。',
        '专注力是万学之钥：一切知识发现与内在觉醒都源于注意力的高度凝练。',
        '反迷信、重实证：拒绝装神弄鬼与权威盲从，坚信真理必经理性与实践考验。',
      ],
    },
    layer2: {
      sections: [
        {
          title: '以科学实验重塑八支瑜伽与王瑜伽',
          body:
            '1893年芝加哥世界宗教大会后，辨喜写下里程碑式的《王瑜伽》，用清晰坦荡的现代语言重述帕坦伽利的[[ashtanga-yoga|八支瑜伽]]。他明确反对把[[pranayama|调息法]]和[[dhyana|禅定]]包装成神秘特异功能，反而直白指出：**这是人类系统研究自身注意力、情绪与[[autonomic-nervous-system|自主神经系统]]的实证心理学。**',
        },
        {
          title: '神经修养的现代闭环：神经可塑性与前额叶调控',
          body:
            '辨喜极其强调力量、清晰与可重复训练——他有一句名言：“如果你能把全部心意专注在一个点上，你就拥有了改造自身的最大工具。”今天我们知道，他反复倡导的长期规律专注与伦理自律，本质上正是借助**[[neuroplasticity|神经可塑性]]**重塑**[[prefrontal-regulation|前额叶调控]]**、下调过度警报反应、并在现实重压下稳步提升心理弹性。',
        },
        {
          title: '四瑜伽协同：给不同气质的人打开四扇门',
          body:
            '与古代派别互相排斥不同，辨喜极具包容眼光：爱做事的走行动服务之路（业瑜伽），重情感的走慈悲联结之路（奉爱），好思辨的走[[koshas|五鞘]]与哲学辨析之路（智瑜伽），喜静修的走专注与[[samadhi|三摩地]]之路（王瑜伽）。**修学不应强迫所有人套用同一双鞋。**',
        },
      ],
      pitfalls: [
        {
          misconception: '把东方修学和科学互证，是不是就能宣称冥想可以包治百病？',
          correction:
            '绝非如此。辨喜本人痛恨伪科学夸大；现代神经与生理证据肯定的是它在压力管理、情绪弹性、注意力与辅助健康层面的切实价值，绝不替代规范医疗。',
        },
        {
          misconception: '只读关于“大脑科学和瑜伽理论”的书，就能长出真正的定力。',
          correction:
            '辨喜反复提醒：“一盎司的实践胜过一吨理论。”知道 HRV 和 DMN 的原理很好，但真正改写回路靠的是每天坐下去呼吸的十分钟。',
        },
      ],
    },
    layer3: {
      quotes: [
        {
          id: 'vivekananda-q1',
          original: 'If you want to understand yourself, experiment with your own mind.',
          originalLang: '英语',
          vernacular: '如果你想真正理解自己，就在自己的心智里亲手做实验。',
          source: '《王瑜伽》（Rāja Yoga）演讲精神',
          commentary: '为现代怀疑论者与理性主义者推开了东方内修的大门。',
        },
        {
          id: 'vivekananda-q2',
          original: 'Strength is life, weakness is death.',
          originalLang: '英语',
          vernacular: '内在的清明力量带来生机，怯懦与自我麻痹带来枯萎。',
          source: '《辨喜全集》演讲录',
          commentary: '扭转了“修心等于柔弱顺从”的刻板印象，呼应孟子的浩然骨气。',
        },
      ],
      works: [
        {
          title: '《王瑜伽》（Rāja Yoga）',
          period: '1896年',
          summary: '现代英语世界第一部系统阐释《瑜伽经》与调息禅定机制的经典著作。',
        },
        {
          title: '《业瑜伽》《智瑜伽》《奉爱瑜伽》系列讲录',
          period: '1895—1896年',
          summary: '以清晰激昂的现代风格分别论述行动、辨析与情感慈悲三条修学路径。',
        },
      ],
      practiceGuide:
        '做一次“辨喜7天内修微实验”：挑选一个可量化指标（如晨起焦虑分1–10、或专注工作被打断次数），连续7天每天早晨用10分钟完成“2分钟慢呼气＋8分钟专注鼻端计数呼吸”。第7天对比前后记录，只相信你亲身观察到的数据。',
    },
    lifeScienceNote:
      '辨喜是连接古代内修与现代神经科学的思想先驱。今天脑成像与生理监测正逐步验证其核心直觉：持续的专注、调息与亲社会行动通过神经可塑性强化前额叶执行网络、抑制杏仁核过度唤醒，并改善 HRV 与情绪复原力。',
    keyTermIds: [
      'ashtanga-yoga',
      'pranayama',
      'dhyana',
      'samadhi',
      'chitta-vritti',
      'neuroplasticity',
      'prefrontal-regulation',
      'autonomic-nervous-system',
      'koshas',
    ],
    relatedMasters: ['patanjali', 'shankara', 'ramana-maharshi', 'krishnamacharya', 'atisha', 'wang-yangming'],
  },
  {
    id: 'krishnamacharya',
    name: '克里希那玛查雅',
    title: '现代瑜伽之父 · 呼吸主导与个体化疗愈大师',
    period: '1888—1989年（百岁宗师）',
    traditionId: 'yoga',
    lineage: '现代整合与呼吸治疗瑜伽（Viniyoga 源头）',
    oneLineInsight: '不是让人去削足适履迎合一个标准体式，而是让每一次呼吸与动作都温柔贴合你此刻的身体。',
    tagline: '百岁高龄仍以“呼吸先于动作、因人施教”奠定现代科学瑜伽与呼吸疗愈的黄金准则。',
    tags: ['因人施教', '调息法', '呼吸主导', '迷走神经', 'HRV'],
    layer1: {
      dilemma:
        '跟着统一的高难度跟练视频或教条课表硬练，结果越练腰越痛、心越累，反而错失了修学的舒畅本质。',
      analogyTitle: '量体裁衣的老师傅',
      analogy:
        '同样一套西装穿在少年、孕妇和百岁老人身上一定会出错。真正的高手从不用同一个模子压每个人，而是仔细观察你今天的呼吸、睡眠、筋骨弹性与工作压力，为你缝制一套刚好舒展合身的练习。',
      coreTeachings: [
        '因人施教（Viniyoga）：瑜伽必须适应人，而非强迫人去适应固定姿态。',
        '呼吸是核心主角：动作永远包裹在顺畅、有意识的长呼吸里（Vinyāsa）。',
        '延长呼气以养神：把柔和拉长呼气视为平息现代焦虑最安全直接的开关。',
      ],
    },
    layer2: {
      sections: [
        {
          title: '呼吸先于动作：调息法与普拉纳的现代复兴',
          body:
            '克里希那玛查雅教出了埃扬格、帕塔比·乔伊斯与德西卡查等影响全球的弟子，而他晚年反复强调的真正精髓其实是：**体式只是包裹呼吸的外壳，[[pranayama|调息法]]才是瑜伽的心脏。**无论多简单的抬手弯腰，只要让动作精准乘载着无声舒缓的吸气与呼气，便能温和充养[[prana|普拉纳]]、大幅改善[[koshas|五鞘]]前两层的僵滞。',
        },
        {
          title: '拉长呼气：直通迷走神经与心率变异性的黄金钥匙',
          body:
            '这位百岁宗师在日常个体化指导中极重“延长呼气”（例如吸4秒、呼6–8秒）与轻微喉音阻力（胜利呼吸 Ujjāyī）。现代心肺生理研究完美印证了他的直觉：拉长呼气能直接启动**[[respiratory-sinus-arrhythmia|呼吸性窦性心律不齐]]**，温和刺激**[[vagus-nerve|迷走神经]]**并显著拉升**[[hrv|心率变异性]]（HRV）**。',
        },
        {
          title: '温和校准二氧化碳耐受，告别死板标准',
          body:
            '哪怕面对年迈、体弱或慢性疼痛的学生，克里希那玛查雅总能设计出一套坐着或躺着就能完成的极简练习：幅度不必大、流汗不必多，只要呼吸轻柔不憋、结束后觉得更清醒踏实，就是一次极高质量的[[ashtanga-yoga|八支瑜伽]]与[[pratyahara|制感]]修习。',
        },
      ],
      pitfalls: [
        {
          misconception: '只有满头大汗、做完动作精疲力竭，才算练到位的瑜伽课。',
          correction:
            '克里希那玛查雅认为，好的练习结束后身体应轻盈舒畅、呼吸更细长、头脑更清醒，而非彻底耗空。',
        },
        {
          misconception: '把胜利呼吸（Ujjāyī）练成咬紧喉咙、发出刺耳响声的粗重喘息。',
          correction:
            '喉咙微收只是为了增加极其温柔的阻力来拖慢呼气，声音应当细腻得只有自己听得见。',
        },
      ],
    },
    layer3: {
      quotes: [
        {
          id: 'krishnamacharya-q1',
          original: 'If you can breathe, you can do yoga.',
          originalLang: '英语转述（Viniyoga 传承名言）',
          vernacular: '只要你还能呼吸，你就可以练瑜伽。',
          source: '克里希那玛查雅教学传承',
          commentary: '彻底打破年龄、柔韧度与体能的焦虑门槛，把修学还给每个普通人。',
        },
        {
          id: 'krishnamacharya-q2',
          original: '教导的是活生生的人，而不是僵硬的瑜伽体系。',
          originalLang: '德西卡查记录师训意旨',
          vernacular: '必须根据学生此刻的体质、季节与心境灵活剪裁方法，切忌照本宣科。',
          source: '《瑜伽之心》（The Heart of Yoga）传承记述',
          commentary: '与《黄帝内经》“因人、因时、因地制宜”的医道精神完全相通。',
        },
      ],
      works: [
        {
          title: '《瑜伽秘笈》（Yoga Makaranda）',
          period: '1934年',
          summary: '阐释呼吸配合动态串联、饮食调养与体式细节的经典实修著作。',
        },
        {
          title: '《瑜伽之心》（德西卡查依其父教导撰写）',
          period: '1995年',
          summary: '最温和清晰、最适合现代人理解“因人施教与呼吸主导”的经典读本。',
        },
      ],
      practiceGuide:
        '试试克里希那玛查雅式“5分钟动态呼吸串联”：坐在椅子或站立，吸气4秒缓缓双手从两侧举过头顶展开胸廓；呼气6秒缓慢合掌下落并微收下颌，顺势放松双肩与腰背。重复10次后静坐一分钟，体会心率平稳降速后的清爽专注。',
    },
    lifeScienceNote:
      '克里希那玛查雅推崇的“呼吸先于动作＋轻柔延长呼气”完美吻合现代 HRV 共振呼吸与迷走神经调节研究：每分钟约5–6次的慢节律呼气配合轻柔大肌群伸展，能同步改善呼吸性窦性心律不齐、二氧化碳耐受与动脉压力感受器反射灵敏度。',
    keyTermIds: [
      'pranayama',
      'prana',
      'vagus-nerve',
      'hrv',
      'respiratory-sinus-arrhythmia',
      'co2-tolerance',
      'koshas',
      'ashtanga-yoga',
      'pratyahara',
    ],
    relatedMasters: ['svatmarama', 'patanjali', 'vivekananda', 'huangdi-qibo'],
  },
];

import type { PathQuizQuestion, ScenarioQuiz } from '../types/cultivation';

export const PATH_QUIZ_QUESTIONS: PathQuizQuestion[] = [
  {
    id: 'path-q1',
    prompt: '当你处于持续高压或焦虑时，你最本能想先做哪件事？',
    options: [
      {
        label: '安静观察脑海里的念头和胸口感觉，弄清楚是什么触发了不安',
        description: '倾向以清醒觉察抽丝剥茧',
        weights: { buddhism: 3, yoga: 1 },
      },
      {
        label: '先彻底放松肩颈、深呼吸或去公园走走，让整个人松下来',
        description: '倾向先顺应身心节律与气机',
        weights: { daoism: 3, yoga: 1 },
      },
      {
        label: '拿出纸笔理清轻重缓急与责任边界，稳住节奏先把核心事做好',
        description: '倾向在有序行动中安顿心灵',
        weights: { confucianism: 3, buddhism: 1 },
      },
      {
        label: '铺开垫子伸展脊柱、做几轮有节律的深长调息，迅速复位身体',
        description: '倾向由精准身体-呼吸序列进入平静',
        weights: { yoga: 3, daoism: 1 },
      },
    ],
  },
  {
    id: 'path-q2',
    prompt: '你更认同哪一种“理想生命状态”的描绘？',
    options: [
      {
        label: '看透得失无常而不执着，内心清澈自在，同时怀抱温暖慈悲',
        weights: { buddhism: 3, confucianism: 1 },
      },
      {
        label: '顺应四时与本性，柔韧从容、精力饱满，不卷入无谓争夺',
        weights: { daoism: 3, buddhism: 1 },
      },
      {
        label: '言行表里如一，对家人与社会有担当，在烟火人间活出底气与温度',
        weights: { confucianism: 3, daoism: 1 },
      },
      {
        label: '身心通透轻盈、意志专注如激光，随时能进入平稳澄明的定境',
        weights: { yoga: 3, buddhism: 1 },
      },
    ],
  },
  {
    id: 'path-q3',
    prompt: '你目前最希望通过东方修学解决的人生课题是什么？',
    options: [
      {
        label: '思绪停不下来、反复反刍，想从根源减轻自我内耗与执念',
        weights: { buddhism: 3, yoga: 1 },
      },
      {
        label: '经常觉得累、睡眠浅、气色差，想重塑作息与内在精力池',
        weights: { daoism: 3, yoga: 2 },
      },
      {
        label: '在职场、家庭或道德选择里容易摇摆焦虑，想练出定力与主心骨',
        weights: { confucianism: 3, buddhism: 1 },
      },
      {
        label: '长期久坐紧绷、情绪起伏大，想通过呼吸与动作练出高抗压基线',
        weights: { yoga: 3, daoism: 1 },
      },
    ],
  },
  {
    id: 'path-q4',
    prompt: '面对每天只有 15 分钟的练习时间，哪类活动最让你期待而非觉得枯燥？',
    options: [
      {
        label: '静坐数息与身体扫描，像科学家一样细察念头的生灭变化',
        weights: { buddhism: 3, yoga: 1 },
      },
      {
        label: '缓慢站桩、松静腹式吐纳或散步观风听水',
        weights: { daoism: 3, confucianism: 1 },
      },
      {
        label: '读几句经典原典，配一段诚恳的日记复盘与次日微行动计划',
        weights: { confucianism: 3, buddhism: 1 },
      },
      {
        label: '循序渐进的体式流动、精准计数调息和短暂的仰卧深放松',
        weights: { yoga: 3, daoism: 1 },
      },
    ],
  },
  {
    id: 'path-q5',
    prompt: '你更喜欢怎样的指导风格与思想气质？',
    options: [
      {
        label: '逻辑严密、层层解构心智机制，不回避无常与苦的真相',
        weights: { buddhism: 3 },
      },
      {
        label: '灵动诗意、善用自然隐喻（水、风、谷、虚），讲究留白与反直觉',
        weights: { daoism: 3 },
      },
      {
        label: '朴实厚重、关切人伦公义与日常修养，强调知行合一、事上见功夫',
        weights: { confucianism: 3 },
      },
      {
        label: '步骤清晰、体系阶梯分明（由身入息、由息入心、由心入定）',
        weights: { yoga: 3 },
      },
    ],
  },
  {
    id: 'path-q6',
    prompt: '如果和至亲或同事产生激烈观念冲突，你最看重哪一步？',
    options: [
      {
        label: '先看见自己心里“非要对方认错”的执念，以及对方行为背后的局限',
        weights: { buddhism: 3, daoism: 1 },
      },
      {
        label: '不急着顶回去，像水一样留出缓冲，避开硬碰硬、等火气消退',
        weights: { daoism: 3, buddhism: 1 },
      },
      {
        label: '先反求诸己是否失礼偏心，再本着诚意与边界把道理平心静气说清',
        weights: { confucianism: 3 },
      },
      {
        label: '先做三次延长呼气稳住心跳，不让神经失控，再用温和坚定的态度沟通',
        weights: { yoga: 3, confucianism: 1 },
      },
    ],
  },
  {
    id: 'path-q7',
    prompt: '哪一句古语最能瞬间击中此刻的你？',
    options: [
      {
        label: '“应无所住，而生其心。”（不被成败好恶绑死，仍能鲜活回应当下）',
        weights: { buddhism: 3 },
      },
      {
        label: '“致虚极，守静笃；上善若水，利万物而不争。”',
        weights: { daoism: 3 },
      },
      {
        label: '“人须在事上磨，方立得住；知行合一。”',
        weights: { confucianism: 3 },
      },
      {
        label: '“瑜伽即心意波动的平息，彼时观者安住自身本性。”',
        weights: { yoga: 3 },
      },
    ],
  },
  {
    id: 'path-q8',
    prompt: '你更倾向把“身体”当作修行中的什么角色？',
    options: [
      {
        label: '最诚实的内感受道场：借呼吸和身体触感照见念头与执着',
        weights: { buddhism: 3, yoga: 1 },
      },
      {
        label: '需要顺时滋养的小宇宙：精力、睡眠与气血好了，心自然稳',
        weights: { daoism: 3 },
      },
      {
        label: '践行修养的仪态容器：端正坐姿、稳重言行会反向涵养内心敬意',
        weights: { confucianism: 3 },
      },
      {
        label: '可以系统雕琢的能量圣殿：通过体式与调息精准校准神经状态',
        weights: { yoga: 3, daoism: 1 },
      },
    ],
  },
];

export const SCENARIO_QUIZZES: ScenarioQuiz[] = [
  // Buddhism (4)
  {
    id: 'scen-bud-1',
    title: '深夜反复复盘白天的失误',
    traditionId: 'buddhism',
    masterId: 'shakyamuni',
    scenario: '凌晨一点，你躺在床上，脑海不停重播下午开会时说错的那句话，越想越觉得所有人都在嘲笑你，胸口发闷难以入睡。',
    question: '依佛家正念与“两支箭”的智慧，此时最契合的回应是？',
    options: [
      {
        label: '强迫自己“别想了、马上睡”，并责怪自己心态太差',
        feedback: '这是用嗔心对抗念头，反而叠加了“第二支箭”，让交感神经更加亢奋。',
        isRecommended: false,
      },
      {
        label: '觉察到“这是一个反复播放的担忧剧本”，把注意轻放到呼气和被窝触感上',
        feedback: '精妙！这把“事实失误”（第一支箭）与“脑补灾难”（第二支箭）剥离开来，直接切断反刍链条。',
        isRecommended: true,
        traditionId: 'buddhism',
      },
      {
        label: '立刻打开手机把明天的补救方案写满三页备忘录',
        feedback: '虽然看似积极，但蓝光与高负荷分析会固化焦虑回路；不如写下“明早九点处理”一句就放下。',
        isRecommended: false,
      },
      {
        label: '安慰自己“都是同事太苛刻，错不在我”',
        feedback: '甩锅能短暂麻痹羞耻，却让人丧失如实复盘的清醒，情绪往往还会反扑。',
        isRecommended: false,
      },
    ],
    keyInsight: '失误本身是暂态缘起（第一支箭），深夜不断重演与羞辱自己才是真正的苦（第二支箭）；看到念头只是念头，即已松绑。',
  },
  {
    id: 'scen-bud-2',
    title: '看到同龄人成就比自己高',
    traditionId: 'buddhism',
    masterId: 'atisha',
    scenario: '刷到大学同学升职加薪买房的消息，你表面点了赞，心里却突然一阵发酸、自我否定和隐隐的妒意。',
    question: '借阿底峡“修心七要”与佛教观照，哪一步最能真正化开这股酸涩？',
    options: [
      {
        label: '暗自挑剔他“肯定只是运气好或靠关系”',
        feedback: '贬低他人来抬高小我只会滋养嗔心与分别执着，心胸反而越发窄小。',
        isRecommended: false,
      },
      {
        label: '诚实认出胸口的比较与不安，在心里试着向他送出一句真实的“随喜”，也对自己保持温柔',
        feedback: '极好！承认酸涩而不自责，再以随喜心松动匮乏感，这正是打破我执比较的良药。',
        isRecommended: true,
        traditionId: 'buddhism',
      },
      {
        label: '立刻卸载所有社交软件并决定熬夜加班追上他',
        feedback: '短暂减少触发可以，但由妒意驱动的盲目内卷往往导致更快倦怠。',
        isRecommended: false,
      },
      {
        label: '告诉自己“嫉妒是可耻的，我不该有这种肮脏念头”',
        feedback: '压抑与道德羞辱会让情绪转入地下，更难真正转化。',
        isRecommended: false,
      },
    ],
    keyInsight: '“随喜”并非虚伪鼓掌，而是看穿匮乏错觉后的智慧选择——他人的顺遂没有抢走你的半分可能。',
  },
  {
    id: 'scen-bud-3',
    title: '长期关系中的控制与不安',
    traditionId: 'buddhism',
    masterId: 'nagarjuna',
    scenario: '伴侣最近工作忙碌回复消息变慢，你脑中立刻浮现“他/她是不是不爱我了”，忍不住反复查手机并想发长文质问。',
    question: '用龙树“缘起”视角审视这一刻，哪种回应更有智慧？',
    options: [
      {
        label: '连发十条消息要求对方立刻证明心意',
        feedback: '焦虑索取只会触发防御，将对方越推越远，验证自己的恐惧预言。',
        isRecommended: false,
      },
      {
        label: '先停手呼吸，看见“回复变慢”可能有十种缘起（开会、累了、没看手机），等平静后再温和表达自己的想念与需要',
        feedback: '非常成熟！打破单一灾难归因（破执），既照看自己的脆弱，也尊重对方作为独立因缘个体。',
        isRecommended: true,
        traditionId: 'buddhism',
      },
      {
        label: '冷战到底，以后他也别指望我主动回复',
        feedback: '以防御性的冷漠回报不安，只是把贪求爱变成了嗔恨筑墙。',
        isRecommended: false,
      },
      {
        label: '逼自己彻底不再在乎这段关系，假装毫无感情',
        feedback: '这不是无执，而是用麻木逃避依恋与亲密中的脆弱。',
        isRecommended: false,
      },
    ],
    keyInsight: '苦来自把单一猜测当作绝对事实（执实）；缘起观提醒我们留出多元解释空间，从而从容沟通而非冲动自卫。',
  },
  {
    id: 'scen-bud-4',
    title: '冥想时总是走神想晚饭',
    traditionId: 'buddhism',
    masterId: 'huineng',
    scenario: '你鼓起勇气静坐十分钟，却发现前八分钟全在想今晚吃什么、周末去哪玩，越坐越挫败，觉得自己“根本没有禅定天赋”。',
    question: '按惠能与安般念的心法，这一刻真正的评判标准是什么？',
    options: [
      {
        label: '既然这么乱干脆别坐了，等生活完全清闲再修',
        feedback: '生活永远不会自动变清闲；恰恰是喧嚣的日常最需要正念的微训练。',
        isRecommended: false,
      },
      {
        label: '笑着肯定自己“终于觉察到了走神”，因为发现走神的那一秒正是清醒的回归，然后温柔回到下一次呼吸',
        feedback: '正中核心！一次“发现走神并拉回”就像一次心理深蹲，正是前额叶注意控制与正念塑形的发生时刻。',
        isRecommended: true,
        traditionId: 'buddhism',
      },
      {
        label: '惩罚自己再硬坐一小时，直到完全没念头为止',
        feedback: '把静坐变成苦差与自我惩罚，只会制造抗拒，背离放松觉察本意。',
        isRecommended: false,
      },
      {
        label: '改用强烈的音乐和想象画面压住杂念',
        feedback: '可以暂作放松，但长期来看仍是用外境覆盖念头，不如直面觉察本身。',
        isRecommended: false,
      },
    ],
    keyInsight: '禅修的KPI从来不是“零杂念”，而是“走神之后能温柔觉察并回来的次数与速度”。',
  },

  // Daoism (4)
  {
    id: 'scen-dao-1',
    title: '职场遭遇无理抢功与甩锅',
    traditionId: 'daoism',
    masterId: 'laozi',
    scenario: '跨部门会议上，对方把原本属于你团队的成果含糊揽走，还把延期的责任推到你头上。你气血上涌，恨不得当场拍桌争个明白。',
    question: '若借老子“上善若水、不争而善胜”的策略，哪种处理最能保护你？',
    options: [
      {
        label: '当场情绪失控地与对方高声对骂、翻旧账',
        feedback: '即便你占据事实，失控的情绪也会消耗自身精气，让旁观者模糊焦点。',
        isRecommended: false,
      },
      {
        label: '先沉气慢呼稳定声调，不纠缠意气输赢，平静列出可核查的时间线、分工文档与后续推进方案',
        feedback: '高明！不争“一时情绪之锋”，却借事实如水落低处般清晰流露，既守住底线又不耗损内神。',
        isRecommended: true,
        traditionId: 'daoism',
      },
      {
        label: '一言不发闷头忍下，回家后憋出偏头痛和怨气',
        feedback: '“不争”绝非任人践踏或逆气淤堵；委屈硬咽最伤气血与心神。',
        isRecommended: false,
      },
      {
        label: '暗地里造谣抹黑对方作为报复',
        feedback: '以机心报复机心，只会把自己拖进无休止的内耗泥潭。',
        isRecommended: false,
      },
    ],
    keyInsight: '道家“不争”是不与情绪、面子和零和陷阱较劲，而是以柔稳的定力顺势托出事实真相，保住自己最大的精力优势。',
  },
  {
    id: 'scen-dao-2',
    title: '项目失控后的极度倦怠',
    traditionId: 'daoism',
    masterId: 'zhuangzi',
    scenario: '你倾注半年心血的方案因政策突然调整而叫停。面对堆积如山的废稿，你感到深深的无力与自我怀疑。',
    question: '依庄子“知其不可奈何而安之若命”的智慧，此时最适合怎么做？',
    options: [
      {
        label: '熬夜通宵写十套备选方案证明自己没有输',
        feedback: '在外部周期冻结时硬拼蛮力，就像拿斧头砍石头，只会迅速耗竭精力。',
        isRecommended: false,
      },
      {
        label: '坦然接受外部变量已变、允许自己彻底休整两天，再冷静清点哪些经验和能力依然属于自己',
        feedback: '深得逍遥三昧！放过对不可控因素的死磕，反而留住了元气，随时能乘下一阵风而起。',
        isRecommended: true,
        traditionId: 'daoism',
      },
      {
        label: '从此认定“努力毫无意义”，彻底躺平摆烂',
        feedback: '这是从过度执控摆向消极绝望，依然没能做到安然自适。',
        isRecommended: false,
      },
      {
        label: '整日抱怨大环境不公，见人就重复一遍委屈',
        feedback: '重复倾诉苦水会持续加深受害者循环，白白漏失精气神。',
        isRecommended: false,
      },
    ],
    keyInsight: '区分“可耕耘之田”与“不可测之天”，及时松手不是认输，而是顺应时势、保存生命元气的最高理性。',
  },
  {
    id: 'scen-dao-3',
    title: '报复性熬夜与白天萎靡',
    traditionId: 'daoism',
    masterId: 'huangdi-qibo',
    scenario: '虽然白天很累，可一到晚上十一点就舍不得睡，非要刷短视频到凌晨两点觉得“这一天才算属于我”，结果次日头昏脑胀、易怒焦虑。',
    question: '依《黄帝内经》“起居有常，顺时调养”的原则，哪一个切入点最可行？',
    options: [
      {
        label: '继续熬夜，白天靠三杯特浓美式硬撑',
        feedback: '透支肾精与皮质醇储备换来的清醒终究是借高利贷，情绪与免疫系统会先报警。',
        isRecommended: false,
      },
      {
        label: '先从“把睡前提前20分钟放手机、换成温水泡脚+缓腹式呼吸”做起，同时在白天留出20分钟真正属于自己的休息留白',
        feedback: '非常懂生活！既顺应子时前后阳气潜藏的节律，也温和满足了内心“拥有自主时间”的需求。',
        isRecommended: true,
        traditionId: 'daoism',
      },
      {
        label: '发狠立规矩“从今晚起每天必须9点半闭眼睡觉”，失败就彻底放弃',
        feedback: '违背当前生理惯性的极端命令容易引发叛逆反弹；微调循序更合自然之道。',
        isRecommended: false,
      },
      {
        label: '买一堆名贵补品边熬夜边吃',
        feedback: '不堵住损耗的漏口，再贵的滋补品也只是杯水车薪。',
        isRecommended: false,
      },
    ],
    keyInsight: '“虚邪贼风，避之有时”——最好的情绪稳定剂往往不在高深冥想里，而在尊重昼夜生物钟、好好睡一觉的朴素节律里。',
  },
  {
    id: 'scen-dao-4',
    title: '练呼吸想尽快“打通周天”',
    traditionId: 'daoism',
    masterId: 'lv-dongbin',
    scenario: '刚练习静坐腹式呼吸两周，你读了些古籍故事后非常兴奋，开始用力憋气并拼命用意念把一股气往后背和头顶拽，结果感到头胀、心慌、胸口发闷。',
    question: '依内丹家“勿忘勿助”的铁律，此时应当立即如何纠偏？',
    options: [
      {
        label: '以为这是“冲关好迹象”，加大力度继续往上顶',
        feedback: '危险！这是典型的用力过猛导致过度通气与颅压/焦虑升高，易生偏差。',
        isRecommended: false,
      },
      {
        label: '立刻停止意念引导，起身走动活动肩颈、轻揉腹部，此后只练自然松柔的鼻息与微呼气下沉',
        feedback: '非常正确！内丹功夫贵在松静自然、先松后通；把气从头部松回脚底和小腹，闷胀自然化解。',
        isRecommended: true,
        traditionId: 'daoism',
      },
      {
        label: '找收费昂贵的大师帮忙“发功打通”',
        feedback: '依赖外力强行开穴缺乏安全依据，极易落入玄学诈骗陷阱。',
        isRecommended: false,
      },
      {
        label: '从此觉得所有静坐呼吸都危险，再也不碰',
        feedback: '问题出在“硬拽憋气”，而非温和的自然腹式呼吸本身。',
        isRecommended: false,
      },
    ],
    keyInsight: '凡是在调息中让人觉得头胀、憋闷、紧绷的做法，一定背离了道家“自然、绵柔、舒适”的根本法则。',
  },

  // Confucianism (4)
  {
    id: 'scen-conf-1',
    title: '无人监督时走捷径的诱惑',
    traditionId: 'confucianism',
    masterId: 'zengzi-zisi',
    scenario: '你负责提交一份客户数据报告，发现其中一项指标略逊预期。只需悄悄调整一下统计口径没人能察觉，还会帮你顺利拿到季度奖金。',
    question: '以儒家“慎独”与“诚意”观照，哪种选择真正保护了你的长远安稳？',
    options: [
      {
        label: '“大家都这么干”，改一点点无伤大雅',
        feedback: '从众心理是最常见的遮蔽；一旦跨过诚实底线，内心的亏欠与不安会暗中侵蚀定力。',
        isRecommended: false,
      },
      {
        label: '如实呈现数据，同时附上坦诚的原因复盘与切实可行的改进措施',
        feedback: '这正是“慎独”之勇——无人看见处仍能坦荡立身，既守住长期信任资本，也令夜寐安然。',
        isRecommended: true,
        traditionId: 'confucianism',
      },
      {
        label: '改掉数据后拿奖金捐一半出去求心安',
        feedback: '“欺己欺人再行善”无法消除根本失诚，反成自我麻痹。',
        isRecommended: false,
      },
      {
        label: '干脆谎称电脑故障拖延不交',
        feedback: '回避同样是不诚与不负责任，只是把小问题拖成更大危机。',
        isRecommended: false,
      },
    ],
    keyInsight: '“慎独”不是为了演给别人看的高尚，而是为了守护自己内心“坦荡无愧”的安全感底座——欺人或许一时得手，欺心必令神经常悬。',
  },
  {
    id: 'scen-conf-2',
    title: '和父母在生活方式上激烈争吵',
    traditionId: 'confucianism',
    masterId: 'confucius',
    scenario: '回家吃饭时，父母又一次唠叨你的婚恋与工作选择，你忍无可忍顶了一句“你们什么都不懂，别管我！”，气氛瞬间冰冻，事后自己又懊悔不已。',
    question: '依孔子“己所不欲，勿施于人”与“中节之和”的精神，接下来怎么处理最妥帖？',
    options: [
      {
        label: '赌气摔门走人，半年不联系以示独立',
        feedback: '以切断情感来证明边界，往往在双方心里留下长期冷伤与愧疚。',
        isRecommended: false,
      },
      {
        label: '先平静道歉自己的语气过重，承认父母的出发点是关心，同时温和而坚定地说明自己希望被倾听与自主决定的边界',
        feedback: '极佳的“温和有界”！既有孝敬与体谅（仁），又保持独立人格与诚实沟通（义与中节）。',
        isRecommended: true,
        traditionId: 'confucianism',
      },
      {
        label: '从此什么都顺着父母安排，哪怕内心极度压抑',
        feedback: '盲从并非真孝，压抑久了往往演变成更剧烈的怨恨爆发。',
        isRecommended: false,
      },
      {
        label: '下次带上几十页PPT辩论到父母彻底认输',
        feedback: '家庭不是辩论赛场，赢了逻辑输了亲情，背离了“和”之本旨。',
        isRecommended: false,
      },
    ],
    keyInsight: '儒家讲“和而不同”：既不因孝敬而放弃自我边界，也不因追求独立而丧失对他者关切的体谅。',
  },
  {
    id: 'scen-conf-3',
    title: '道理都懂，却一直拖延不行动',
    traditionId: 'confucianism',
    masterId: 'wang-yangming',
    scenario: '你买了五本好书、收藏了二十篇效率与修行攻略，甚至很清楚自己应该早睡运动和开始写毕业/项目论文，但一坐下来就忍不住刷视频。',
    question: '依王阳明“知行合一”的标准，你此刻真正的症结是什么？',
    options: [
      {
        label: '方法还不够全，再买一门高阶课程学完就能改变',
        feedback: '以“收集更多知识”逃避开始，是现代人最隐蔽的知行割裂。',
        isRecommended: false,
      },
      {
        label: '停下来承认自己并非“真知”——若只停在口头明白而不动身，说明仍被怕难怕错的私欲拦着；立刻挑一个5分钟就能开始的最小动作去做',
        feedback: '直击要害！阳明说“真知即所以为行”，真正的明白必然带有当下的行动力，哪怕只是写下第一行提纲。',
        isRecommended: true,
        traditionId: 'confucianism',
      },
      {
        label: '痛骂自己是个懒惰没救的废物',
        feedback: '羞辱会激活威胁反应，让人更想借短视频逃避不适感。',
        isRecommended: false,
      },
      {
        label: '等待某天突然降临“完美灵感与充沛干劲”再开始',
        feedback: '情绪与干劲往往是行动之后的副产品，等不到它们自己先来。',
        isRecommended: false,
      },
    ],
    keyInsight: '在王阳明看来，没有进入行动的“知道”只是听说的幻觉；哪怕今天只行动五分钟，就已经把书本里的知化成了骨血里的行。',
  },
  {
    id: 'scen-conf-4',
    title: '面对团队困难感到心虚退缩',
    traditionId: 'confucianism',
    masterId: 'mencius',
    scenario: '你第一次带领新人小组接下棘手任务，进度落后、客户催促，你开始夜不能寐，只想找个理由把项目转交给别人。',
    question: '依孟子“养浩然之气”与“行有不慊于心，则馁矣”的教诲，该如何稳住脊梁？',
    options: [
      {
        label: '强装自己无所不能，掩盖风险不让上司知道',
        feedback: '虚荣与隐瞒会让心里发虚（不慊于心），压力只会加倍滚雪球。',
        isRecommended: false,
      },
      {
        label: '诚恳评估现状、透明同步风险并主动承担责任，带领团队逐项攻克眼前最要紧的一件事',
        feedback: '浩然之气正是从“集义”——也就是一次次诚实、公允、不躲避的担当中养出来的！',
        isRecommended: true,
        traditionId: 'confucianism',
      },
      {
        label: '把责任全推给新人“经验不足”来保住自己口碑',
        feedback: '甩锅会瞬间摧毁团队信任，也让你自己内心愈发怯懦。',
        isRecommended: false,
      },
      {
        label: '每天默念一百遍“我是最棒的”给自己打气',
        feedback: '脱离事实行动的空洞口号，无法生成真正的内在底气。',
        isRecommended: false,
      },
    ],
    keyInsight: '底气（浩然之气）不是靠假装强大吹出来的，而是靠问心无愧地扛事、一步步累积的真实自我信任。',
  },

  // Yoga (4)
  {
    id: 'scen-yoga-1',
    title: '上台发言前心跳飙升手心冒汗',
    traditionId: 'yoga',
    masterId: 'patanjali',
    scenario: '再过三分钟就要站上重要会议室做汇报，你突然感觉呼吸又短又浅、胸口发紧、脑子一片空白，越想冷静越慌。',
    question: '按瑜伽“以身息调心”的原理，哪一项三分钟操作见效最快？',
    options: [
      {
        label: '狂灌一大杯冰咖啡振作精神',
        feedback: '咖啡因会进一步放大交感神经兴奋，加剧心悸与手抖。',
        isRecommended: false,
      },
      {
        label: '挺直脊柱、双脚稳踩地面，连续做6轮“鼻吸4秒、缓呼6–8秒”的长呼气调息',
        feedback: '直击生理阀门！延长呼气直接激活迷走神经制动，在90秒内拉低心率，把大脑从恐慌模式切回表达模式。',
        isRecommended: true,
        traditionId: 'yoga',
      },
      {
        label: '不停大口喘气拼命把胸口吸满空气',
        feedback: '过度浅快换气会洗掉过多二氧化碳，引发头晕、手麻和更强烈的窒息错觉。',
        isRecommended: false,
      },
      {
        label: '不停默念“千万别紧张、千万别忘词”',
        feedback: '否定句往往让大脑反而紧盯“紧张”和“忘词”，加重表现焦虑。',
        isRecommended: false,
      },
    ],
    keyInsight: '焦虑发作时，靠大脑劝大脑往往失效；先用延长呼气的物理开关安抚自主神经，思维清晰度自然随之回归。',
  },
  {
    id: 'scen-yoga-2',
    title: '瑜伽练习中为了拍照硬掰关节',
    traditionId: 'yoga',
    masterId: 'svatmarama',
    scenario: '团课上看到旁边的同学轻松完成高难度体式，你胜负心顿起，咬紧牙关把身体往下狠压，膝盖隐隐刺痛，呼吸也憋住了。',
    question: '依帕坦伽利与斯瓦特玛拉玛“稳固而舒适”及“不害（Ahimsa）”原则，应该如何调整？',
    options: [
      {
        label: '咬牙忍住刺痛继续下压，“痛才有进步”',
        feedback: '刺痛是韧带与关节发出的保护警报，硬掰只会造成运动损伤，违背“不害”首戒。',
        isRecommended: false,
      },
      {
        label: '立即退回舒适且呼吸顺畅的幅度，借助砖块或辅具稳定承托，把注意力从比较拉回自身感受',
        feedback: '这才是真瑜伽！“不害”的第一对象就是你自己的身体；当呼吸重新柔软下来，体式才真正滋养神经。',
        isRecommended: true,
        traditionId: 'yoga',
      },
      {
        label: '气馁地认为自己天生骨头硬、不适合练瑜伽',
        feedback: '瑜伽从不以折叠幅度评判修为，僵硬反而意味着体式会带来最明显的收益。',
        isRecommended: false,
      },
      {
        label: '狠瞪旁边那位同学，怪老师动作安排太难',
        feedback: '把内在竞争外化为抱怨，会进一步加剧心意波动。',
        isRecommended: false,
      },
    ],
    keyInsight: '“Sthira Sukham Asanam”（稳固而舒适）是最诚实的标尺：一旦你开始憋气或忍受锐痛，你就离开了瑜伽。',
  },
  {
    id: 'scen-yoga-3',
    title: '倾尽全力后却对结果焦灼难安',
    traditionId: 'yoga',
    masterId: 'vivekananda',
    scenario: '你已认真准备了几个月的面试或申请，材料已提交完毕，但在等待结果的这两周里，你每天刷新邮箱二十次，茶饭不思。',
    question: '依行动瑜伽（Karma Yoga）“专注行动，放下执果”的核心精神，如何自处？',
    options: [
      {
        label: '每半小时刷一次邮箱并反复幻想落选后的惨状',
        feedback: '提前预演一千次失败无法改变结果，只会耗尽当下的生命能量。',
        isRecommended: false,
      },
      {
        label: '每天限定只在早晚各查看一次邮箱，其余时间把全副专注投入下一件具体有价值的生活或学习行动中',
        feedback: '干净利落！在可控阶段倾尽全力，在等待阶段安然交托，保持心意的完整与轻盈。',
        isRecommended: true,
        traditionId: 'yoga',
      },
      {
        label: '干脆发邮件撤回申请，免得面对落选的难受',
        feedback: '为了逃避不确定性而放弃机会，会让自我世界越来越缩窄。',
        isRecommended: false,
      },
      {
        label: '找塔罗牌或算命软件每天占卜十遍求定心丸',
        feedback: '外部确定性成瘾会削弱内在觉察与承压韧性。',
        isRecommended: false,
      },
    ],
    keyInsight: '行动瑜伽不是教人不努力，而是把“100%认真准备”与“不为不可控的结果自我折磨”彻底解绑。',
  },
  {
    id: 'scen-yoga-4',
    title: '陷入“我不够好”的身份认同漩涡',
    traditionId: 'yoga',
    masterId: 'ramana-maharshi',
    scenario: '一次重要项目没拿第一后，你脑中反复回响“我果然是个平庸的失败者”，整个人沉入低落与羞耻，连简单的日常工作都提不起劲。',
    question: '借拉玛那·马哈希“我是谁”的自我探究（Atma-Vichara），如何解开这个结？',
    options: [
      {
        label: '顺着这个结论，开始列举自己过去十年所有的丢脸记录',
        feedback: '这只会给暂态的失望浇油，把一次事件焊接成僵化的人格标签。',
        isRecommended: false,
      },
      {
        label: '安静反问：“现在冒出‘我是失败者’的这个念头，是被谁看见的？”体会到你是那片观察天气的天空，而非一次失利的乌云',
        feedback: '精妙的觉知抽离！当把“一次失败”从“我的本质”中剥离出来，空间感与行动力立刻重新打开。',
        isRecommended: true,
        traditionId: 'yoga',
      },
      {
        label: '报复性地给自己定下十倍苛刻的目标证明自己不是平庸者',
        feedback: '仍旧认同了“必须靠第一名证明价值”的前提，赢了也会继续提心吊胆。',
        isRecommended: false,
      },
      {
        label: '躲在房间刷剧整周麻痹情绪',
        feedback: '短暂休息可以，但长期借娱乐逃避只会加深空虚与自责。',
        isRecommended: false,
      },
    ],
    keyInsight: '痛苦往往不源于事件本身，而源于把一个流动的想法当成了永恒的“我”。问一句“谁在觉知这个念头？”，就能瞬间退后一步获得自由。',
  },
];

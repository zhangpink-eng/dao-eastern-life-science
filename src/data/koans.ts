// 六场经典公案对话推演数据

import type { TraditionId } from '../types/cultivation';

export type KoanStance =
  | 'clinging-being'
  | 'nihilistic-void'
  | 'conceptual-split'
  | 'present-awareness';

export interface KoanChoice {
  label: string;
  stance: KoanStance;
  stanceLabel: string;
  masterReply: string;
  insight: string;
}

export interface KoanRound {
  prompt: string;
  choices: KoanChoice[];
}

export interface KoanCase {
  id: string;
  title: string;
  traditionId: TraditionId;
  masterId: string;
  masterName: string;
  source: string;
  scene: string;
  rounds: KoanRound[];
  multiTraditionEcho: string;
  dailyTakeaway: string;
}

export const KOAN_CASES: KoanCase[] = [
  {
    id: 'koan-zhaozhou-tea',
    title: '赵州吃茶去',
    traditionId: 'buddhism',
    masterId: 'huineng',
    masterName: '赵州从谂',
    source: '《五灯会元》卷四',
    scene:
      '秋日廊下，茶烟初起。一位远道而来的新僧、一位驻寺多年的旧僧先后参问赵州，老禅师竟都只答三个字：“吃茶去。”院主忍不住上前发问，师复唤院主之名，院主应诺，师又道：“吃茶去！”',
    rounds: [
      {
        prompt: '你初入禅堂，见老僧对来过与未曾来过的人说同一句话，心头一凛，你会怎样作答？',
        choices: [
          {
            label: '这杯茶里想必暗藏禅机密码，我得细细参透它象征什么大道理。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“茶还是热的，你却已在嘴边搭起一座概念高楼，凉了可惜。”',
            insight: '把活生生的当下体验当作需要破译的暗号，恰恰多添了一层分别心。',
          },
          {
            label: '既无来去高下，那参学求道又有何用？索性什么都不必追问了。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“不问也罢，若只缩在无所谓里躲懒，连茶味都尝不真切。”',
            insight: '平淡不是消极放弃，放下虚妄追逐是为了让清醒的知觉重回眼前。',
          },
          {
            label: '放下“懂没懂”的计较，双手端盏，闻清香、觉温热，安然饮下。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“嗯，茶温刚好。这一口，谁也替你喝不得。”',
            insight: '道不在玄妙口诀里，而在端碗、呼吸与品味冷暖的完整在场中。',
          },
          {
            label: '老僧定是偏爱随性之风，我以后也模仿他逢人只答这三个字。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“学我口头禅，只拾得一只空茶碗，却漏掉了自己的唇舌。”',
            insight: '把某个外在形式固着为标准答案，禅机便死在了模仿里。',
          },
        ],
      },
      {
        prompt: '一盏茶尽，老僧追问：“刚才喝茶的，与此刻发愣想悟道的，是同一人吗？”',
        choices: [
          {
            label: '当然是我这个固定不变的自我在主导，喝完茶便该升起更高境界。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“你急着抓住一个主事者，结果反而背着‘我要开悟’的包袱走不动。”',
            insight: '将瞬息生灭的觉知误认成僵硬不变的实体，会生出隐微的傲慢与焦虑。',
          },
          {
            label: '喝茶时唯有温热与动作，发愣时也只是一念飘过，都不必添作两人。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“既见这一念来去，洗碗去吧。”',
            insight: '如实照见身体动作与念头生灭，不虚构主宰，也不否定感受。',
          },
          {
            label: '前一个是身识，后一个是意识，按经论正好可以分门别类理清。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“名相借来指路则可，拿来当挡箭牌，茶碗便被你搁在了经书堆里。”',
            insight: '理论辨析有助于明理，但若在实修当下仍停留在贴标签，则失了直觉体验。',
          },
          {
            label: '本来无一物，既没有喝茶的，也没有茶，一切皆是幻影何必较真。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“那下一盏滚水倒在你手背上，看你躲不躲？”',
            insight: '空性不是否认现实感受的存在，而是看穿其无固定自性、随缘而生灭。',
          },
        ],
      },
    ],
    multiTraditionEcho:
      '佛家借一盏茶截断分别心；道家同契“道在屎溺”的无处不在；儒家呼应“百姓日用而不知”的诚意工夫；瑜伽则将其译为把普通饮茶化作无分别的 Karma Yoga（行动瑜伽）。',
    dailyTakeaway:
      '今天选一件日常小事——泡茶、洗杯或走路——不边做边刷消息，用三十秒完整感知温度、触感与呼吸。',
  },
  {
    id: 'koan-baizhang-fox',
    title: '百丈野狐禅',
    traditionId: 'buddhism',
    masterId: 'huineng',
    masterName: '百丈怀海',
    source: '《无门关》第二则',
    scene:
      '百丈禅师每回上堂，总有一位老人随众听法。一日众散而老人独留，坦言自己昔日曾为僧，因答学者“大修行人还落因果也无”时答了一句“不落因果”，五百世堕落野狐身。今恳请禅师代转一语。',
    rounds: [
      {
        prompt: '老人郑重发问：“大修行人还落因果也无？”你会如何立脚答他？',
        choices: [
          {
            label: '大修行人已经超脱尘世，自然不受因果法则的任何束缚。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“正因这一句拨无因果，让人误把放纵当自由，五百世困在迷雾里。”',
            insight: '借“超脱”之名否定客观规律与行为后果，是修行路上极隐蔽的偏坠。',
          },
          {
            label: '不昧因果。事来如实受报，却在清醒照察中不再造作新的执缚。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '老人闻言当下大悟，作礼而退：“吾已免野狐身矣。”',
            insight: '既不逃避因果律，也不被情绪二次反刍拖垮，清醒承担就是真自由。',
          },
          {
            label: '凡事都有绝对铁律，既然落入因果，再怎么修也改不了命数。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“你把缘起当成了死板的宿命石碑，却忘了当下一念正是新因。”',
            insight: '把动态因果僵化为宿命论，会抹杀觉察与自我修正的全部空间。',
          },
          {
            label: '从胜义谛看“不落”，从世俗谛看“不昧”，分开讲两全其美。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“逻辑虽圆滑，却劈开了你自己的双脚；站在一处说话试试。”',
            insight: '光靠两边骑墙的概念调和，在真遇逆境考验时仍会瞬间失守。',
          },
        ],
      },
      {
        prompt: '若现实中你刚犯了一个失误导致损失，“不昧因果”落在心里是什么模样？',
        choices: [
          {
            label: '我必须牢牢记住这次愚蠢，反复自责惩罚自己才算长记性。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“羞耻反刍不是承担，只是拿昨天的一箭再射自己十遍。”',
            insight: '过度自责看似负责，实则是自我叙事在重复加固“我很糟”的执着。',
          },
          {
            label: '世事本空，赔就赔了，闭眼不管自然就翻篇了。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“闭眼盖住烂泥，脚步却仍陷在原地，何谈翻篇？”',
            insight: '压抑与回避只是暂缓痛感，不会教会我们如何在下一次做出更好的选择。',
          },
          {
            label: '区分“事实失误”与“自我否定”，坦然弥补后果，静心看清成因。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“既认清后果，又不添无名火，这便是活生生的不昧。”',
            insight: '清醒接纳后果并立即采取修复行动，是心理韧性与智慧的合流。',
          },
          {
            label: '先把责任拆成外因七分、内因三分，写出精准复盘表再说感受。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“账本算得清，若逃避了心口那一点真实的懊悔，下回仍易再犯。”',
            insight: '理性归因极有价值，但它需建立在诚实面对情绪的前提之上。',
          },
        ],
      },
    ],
    multiTraditionEcho:
      '佛家讲“不昧因果”；道家谓“福祸相倚、顺势无为”；儒家以“行有不得，反求诸己”承接现实责任；瑜伽《博伽梵歌》则教人不执果报而全心投入正行。',
    dailyTakeaway:
      '下次遇到不如意，先默念四字：“不昧因果。”不推诿也不自我鞭挞，只做眼前能修正的第一小步。',
  },
  {
    id: 'koan-huineng-wind-flag',
    title: '六祖风动幡动',
    traditionId: 'buddhism',
    masterId: 'huineng',
    masterName: '惠能',
    source: '《六祖坛经·行由品》',
    scene:
      '广州法性寺内，夜风吹动高幡。两名僧人争执不休，一人说是风在动，一人说是幡在动。久匿猎人队中的惠能上前淡淡一句：“不是风动，不是幡动，仁者心动。”全场悚然。',
    rounds: [
      {
        prompt: '若你也在庭院之中，听闻惠能道出“仁者心动”，你第一念会怎样回应？',
        choices: [
          {
            label: '既然都是心动，那眼前这面幡其实根本不存在，只是眼睛错觉。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“夜风凉透僧袍，幡影拂过台阶，谁叫你把外境一笔抹杀了？”',
            insight: '惠能点破的是执着与争竞的源头，而非否认物理世界中空气流动。',
          },
          {
            label: '物理上确是风推动了布幡，您说的“心动”只是哲学比喻罢了。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“你忙着给风和幡做裁判，却没察觉刚才是谁急着要赢这场口舌。”',
            insight: '只把公案缩减为物理与修辞的二元区分，便错失了返照自心的契机。',
          },
          {
            label: '先停下站队争赢的冲动，直接看见此刻“被争论牵着走的那一念”。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“风依旧吹，幡依旧飘，你的心先稳下来了。”',
            insight: '当注意力从外境对错回照到自身反应，剧烈的心理摩擦便瞬间松开。',
          },
          {
            label: '一定是我的心太肮脏，所以才看见风吹幡动，我得把心压死不动。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“压得死水一潭，木头石头也比你强，那不是觉照。”',
            insight: '心动不可怕，死压念头反而是在与心为敌；如实照见即是不被卷走。',
          },
        ],
      },
      {
        prompt: '回到职场，同事发来一条语气生硬的消息，你胸口骤然一紧。这一刻的“风、幡、心”各是什么？',
        choices: [
          {
            label: '对方语气太差就是铁一般的事实，我发火完全是对方逼的。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“把方向盘全交给了别人的语气，你的安心岂不随风乱飘？”',
            insight: '将情绪反应百分之百归咎外境，会让人失去内在的主权与选择余地。',
          },
          {
            label: '算了，人际关系本来都是虚幻，我装作无所谓不看消息就行。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“逃进冷漠不算定力，未解决的事明天照样敲门。”',
            insight: '用精神解离逃避真实沟通，只会令关系淤积更深的误解。',
          },
          {
            label: '消息是风，胸闷是幡，觉察“我想防卫反击”的那股冲动正是回看心动。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“看清了心动，再回复时既能立住边界，又不必伤人伤己。”',
            insight: '在刺激与回应之间拉出三秒觉察缝隙，是禅宗与现代情绪调节共同的核心。',
          },
          {
            label: '只要我分析出对方这是投射心理还是沟通失误，情绪自然会归零。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“贴满心理学标签，有时只是穿了西装的争辩。”',
            insight: '认知重评需在身体先降速之后才最有效，单靠头脑辩论易加剧内耗。',
          },
        ],
      },
    ],
    multiTraditionEcho:
      '佛家直指“仁者心动”；道家教人“虚己以游世，人孰能害之”；儒家云“君子求诸己”；瑜伽《瑜伽经》则开宗明义：“瑜伽即止息心意波动（Citta Vritti Nirodhah）。”',
    dailyTakeaway:
      '今天每次想急着争辩对错时，先停一拍默问：“此刻是风在吵，还是我的心先动了？”',
  },
  {
    id: 'koan-zhuangzi-fish',
    title: '庄子濠梁之辩',
    traditionId: 'daoism',
    masterId: 'zhuangzi',
    masterName: '庄子',
    source: '《庄子·秋水》',
    scene:
      '庄子与惠施同游濠水桥上。庄子望见白鱼悠然游弋，赞叹：“这便是鱼儿的快乐。”惠施素喜辩析，立时反诘：“你不是鱼，怎知鱼之乐？”庄子回敬：“你不是我，怎知我不知鱼之乐？”最后归于一句：“我知之濠上也。”',
    rounds: [
      {
        prompt: '面对惠施“你不是鱼，怎知鱼之乐”的犀利追问，你更赞同哪一种体会？',
        choices: [
          {
            label: '惠施完全正确，严格逻辑证明不了鱼的情感，一切共情皆是主观错觉。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“尺子量得出长度，却量不出春风拂面时胸口舒开的那口气。”',
            insight: '概念逻辑擅长切分边界，但若独霸全部认知，会遮蔽人与万物的直接共鸣。',
          },
          {
            label: '我就是感受到了，鱼绝对百分百在欢喜跳跃，不容任何怀疑。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“把自心舒畅硬套成鱼的定论，反倒落入了我执的独断。”',
            insight: '真切的情感共鸣不必变成不容置疑的绝对命题，轻盈才合乎庄子之风。',
          },
          {
            label: '鱼乐不乐都无所谓，人间山水不过是毫无意义的化学分子集合。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“若把生机都看成冷冰冰的虚无，桥上的风可白吹了。”',
            insight: '冷漠化还原论削弱了生命力，庄子的自在是饱含兴味的澄明。',
          },
          {
            label: '我立于濠梁之上，与清波游鱼共享此刻的通畅生机，这份呼应本自真切。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“好一个‘我知之濠上’！在此处，人与万物本就不隔。”',
            insight: '体验先于定义：在松弛开放的状态下，感官自然能映照周围的生机。',
          },
        ],
      },
      {
        prompt: '当身边亲近的人向你倾诉委屈，你却忍不住在心里分析“他的逻辑哪里有问题”——庄子会点拨你什么？',
        choices: [
          {
            label: '立刻替他拆解对错、给出十条改进方案，这才叫真正帮到他。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“他正站在水里冷，你却在桥上递去一把算盘。”',
            insight: '在情感尚未被看见之前急于分析解决，常让对方感到更深的孤立。',
          },
          {
            label: '先放下评判和争辩，安静坐在他身旁的“濠梁之上”，听见他的真实感受。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“心斋虚室，对方未说尽的苦衷，自会流进你的理解里。”',
            insight: '真正的倾听是暂时腾空“我的标准”，用完整在场承接他人的生命。',
          },
          {
            label: '情绪本来就是虚空的，直接告诉他别多想、放下就好了。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“轻飘飘一句别多想，往往是最沉重的不耐烦。”',
            insight: '跳过共情直接给出“高维大道理”，只会阻断真诚联结。',
          },
          {
            label: '必须完全认同他的每一句怨气，陪着一起责骂对方才算够义气。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“两团火堆在一起，烧得更旺，却谁也没有清凉。”',
            insight: '共情不是被情绪吞没，而是既温暖陪伴又保有清醒的定力。',
          },
        ],
      },
    ],
    multiTraditionEcho:
      '道家“物我两忘”破除过度分析；佛家以“同体大悲”融解自他高墙；儒家言“万物一体之仁”；瑜伽则称这种超越狭隘小我的共鸣为“梵我一如”的日常微光。',
    dailyTakeaway:
      '今日在窗边或公园停足一分钟，不急着拍照也不下定义，只安静感受树叶、风声与自己呼吸的同频。',
  },
  {
    id: 'koan-yangming-flower',
    title: '阳明南镇观花',
    traditionId: 'confucianism',
    masterId: 'wang-yangming',
    masterName: '王阳明',
    source: '《传习录》下 · 岩中花树',
    scene:
      '阳明先生游南镇，一友指岩中花树发问：“天下无心外之物，如此花树在深山中自开自落，于我心亦何相关？”先生温言答道：“你未看此花时，此花与汝心同归于寂；你来看此花时，则此花颜色一时明白起来。”',
    rounds: [
      {
        prompt: '你听见“你未看此花时，同归于寂；你来看此花时，颜色一时明白起来”，会作何理解？',
        choices: [
          {
            label: '这岂不是唯心主义说花本来不存在？只要闭上眼世界就消失了。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“莫把活生生的心学念成怪诞幻术！花自开落，只是未入你之觉照而已。”',
            insight: '阳明谈的是意义与觉知的显现，而非否认客观物理花树的存在。',
          },
          {
            label: '这正好证明大脑才是宇宙唯一实体，万事万物都归我的主观意志操控。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“把良知膨胀成自大狂妄，离‘致良知’便隔了十万八千里。”',
            insight: '心外无物并非鼓励唯我独尊，反而强调人与万物的责任休戚相关。',
          },
          {
            label: '未觉察时，花与心皆隐于混沌习惯；一旦诚意凝神照见，当下的生命便鲜活明亮。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“正是如此！这一念‘明白’，便是你的良知正亲自点灯。”',
            insight: '注意力的质量决定了生命体验的质感；你真心看见什么，什么才真正为你敞开。',
          },
          {
            label: '这属于认识论里的主客关系辩论，我得先厘清唯心与唯物的学派归属。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“若只顾着替我贴哲学派别标签，眼前的山花早就谢了。”',
            insight: '心学是“事上磨练”的实践工夫，不是用来在书斋里争辩名词的考卷。',
          },
        ],
      },
      {
        prompt: '如果把“岩中花树”换成你日常工作中厌烦却必须完成的一件事，你会如何修“一时明白”？',
        choices: [
          {
            label: '既然厌烦，就把它彻底当作虚幻泡影，敷衍糊弄过去。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“敷衍一刻，心里便暗添一分愧疚的尘埃。”',
            insight: '逃避责任并不会带来内心轻松，反而制造持续的自我撕裂。',
          },
          {
            label: '收回飘向焦虑与抱怨的念头，把全副诚意落在眼前这一行字、这一通沟通上。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“事上磨练，就在此处！诚意一到，繁琐小事也自放光明。”',
            insight: '当你停止与当下任务对抗，执行本身会生出流畅而踏实的心流。',
          },
          {
            label: '必须先从理论里找出这件事的宏大意义，否则我绝不肯投入心神。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“等你想通所有大道理，光阴已白白流走了。”',
            insight: '很多时候意义不是想出来的，而是在全神贯注去做之后显现的。',
          },
          {
            label: '死盯着完美结果咬牙死磕，绝不容许半点瑕疵，证明自己很厉害。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“这已掺了争胜好强的私欲，不是光明坦荡的致良知。”',
            insight: '过度执着于他人评价与完美人设，会让人迅速陷入疲惫与紧绷。',
          },
        ],
      },
    ],
    multiTraditionEcho:
      '儒家讲“致良知、知行合一”；佛家相近于“心净则国土净”；道家契合“以神遇而不以目视”；瑜伽则在正念专注（Dharana）中让被观照对象与澄明心镜融为一体。',
    dailyTakeaway:
      '今天挑一件原本敷衍的日常任务，投入百分百的诚意做完它，感受“一时明白起来”的爽利感。',
  },
  {
    id: 'koan-ramana-who-am-i',
    title: '拉玛那参究我是谁',
    traditionId: 'yoga',
    masterId: 'ramana-maharshi',
    masterName: '拉玛那·马哈希',
    source: '《我是谁？》（Nan Yar）核心问答',
    scene:
      '阿鲁纳查拉圣山脚下，静默的圣者面对满心焦虑、不停追问人生意义的求道者，没有长篇讲演，只温柔指引一条返源之路：“每当念头升起，别顺着它跑，只问一句——这念头是为谁生起的？那么，我是谁？”',
    rounds: [
      {
        prompt: '当一个念头突然冒出“我不够好，一定会搞砸”时，按马哈希的指引你会怎么做？',
        choices: [
          {
            label: '立刻反复默念“我是谁、我是谁”当成催眠咒语，直到什么都想不起来。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“机械重复一个问句只是造出新念头，重点是顺着线索回头看源头。”',
            insight: '自我参究不是口头禅，而是一股温和却锐利地回向觉知自身的注意力转向。',
          },
          {
            label: '追问“这担忧是为谁升起的？”——答案是“为我”——再静默反问：“我是谁？”',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“停在发问后那一瞬间无言的澄明里。焦虑找不着主人，便自消融。”',
            insight: '当“我”从具体的身份标签退回纯粹的觉知背景，念头便失去了抓手。',
          },
          {
            label: '这念头太可怕，肯定是因为我就是个软弱失败的人，得赶紧补救。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“你把一张闪过的乌云照片，当成了天空本身。”',
            insight: '把短暂的自我评判固着为永久人格，是大多数焦虑与羞愧的根源。',
          },
          {
            label: '反正也没有真正的“我”，一切努力与关系都只是空泡，躺平算了。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“否认日常责任不是证悟；真知者反而最温和清醒地生活在世界里。”',
            insight: '超越狭隘的小我执着，是为了绽放更宽阔的稳定与善意，而非麻木遁世。',
          },
        ],
      },
      {
        prompt: '顺着反问一路剥离：我不是我的头衔、情绪、甚至身体感觉。剥到尽头时，剩下的是什么？',
        choices: [
          {
            label: '一定剩下某种漆黑虚无的真空，想想就觉得空落落的可怕。',
            stance: 'nihilistic-void',
            stanceLabel: '落入顽空',
            masterReply: '“若真是漆黑虚无，此刻是谁正清醒地觉察着‘可怕’呢？”',
            insight: '纯粹觉知不是冰冷空洞，而是温暖、明亮、从不匮乏的背景在场。',
          },
          {
            label: '什么也不急着命名，只是安静地安住在“我此刻清醒存在”的明净觉察里。',
            stance: 'present-awareness',
            stanceLabel: '契入当下观照',
            masterReply: '“正是这份无需证成的寂静在场——万念起落其中，它自身圆满如初。”',
            insight: '如同屏幕从不被剧情烧毁或淋湿，清醒的背景觉知天然稳定安宁。',
          },
          {
            label: '是哲学家说的“先验主体”与“阿特曼”，我可以画张架构图把它定下来。',
            stance: 'conceptual-split',
            stanceLabel: '落于概念分别',
            masterReply: '“拿纸笔给太阳画边框，太阳却不会钻进你的方框里。”',
            insight: '真我只能亲证体察，任何定义都只是指向月亮的手指。',
          },
          {
            label: '应该是一个会发金光、永不犯错的超凡神我降临在我的头顶。',
            stance: 'clinging-being',
            stanceLabel: '执着实有',
            masterReply: '“那仍是渴望变得特别的小我在幻想新袍子。”',
            insight: '追逐神秘光晕或特殊体验，反而遮蔽了此刻平实无瑕的清醒。',
          },
        ],
      },
    ],
    multiTraditionEcho:
      '瑜伽不二论直问“我是谁”；禅宗话头逼问“念佛是谁 / 父母未生前本来面目”；道家称之为“抱一守真”；儒家则归于“反身而诚，乐莫大焉”的澄澈本心。',
    dailyTakeaway:
      '今晚睡前躺好，若又冒出明天要烦的念头，只轻柔问自己一遍：“这念头是为谁而起的？此刻是谁在知道它在想？”然后停在安静的三秒里。',
  },
];

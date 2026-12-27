import type { TraditionId } from '../types/cultivation';

export interface ProgramDay {
  day: number;
  key: string;
  title: string;
  theme: string;
  estimatedMinutes: number;
  breathingPatternId: string;
  meditationMinutes: number;
  classicId?: string;
  masterId?: string;
  dailyPractice: string;
  reflectionPrompt: string;
}

export interface CultivationProgram {
  id: string;
  title: string;
  subtitle: string;
  traditionId: TraditionId | 'science';
  accentVar: string;
  durationDays: number;
  targetAudience: string;
  overview: string;
  scienceMechanism: string;
  days: ProgramDay[];
}

export const CULTIVATION_PROGRAMS: CultivationProgram[] = [
  {
    id: 'calm-7d',
    title: '7 日副交感安神重启营',
    subtitle: '以呼吸、节律与减法收拢慢性焦虑与浅眠消耗',
    traditionId: 'science',
    accentVar: '--accent-jade',
    durationDays: 7,
    targetAudience: '长期高压紧绷、入睡困难、傍晚心烦难静或总觉精力见底的现代修习者。',
    overview:
      '本营融合现代呼吸生理学、昼夜节律医学与道家医道“恬淡虚无、起居有常”的底层智慧。不追求玄妙境界，只用 7 个低门槛的微小闭环，把长期悬在交感警报线上的神经系统温柔牵回修复轨道。',
    scienceMechanism:
      '通过规律拉长呼气（触发呼吸性窦性心律不齐与迷走神经传入制动）、稳定昼夜光照与进食窗口、主动降低高频刺激过载，逐步提升心率变异性（HRV）基线，下调杏仁核过度警觉与睡前反刍活动。',
    days: [
      {
        day: 1,
        key: 'calm-7d::1',
        title: '校准第一道刹车：拉长呼气',
        theme: '神经基线摸底',
        estimatedMinutes: 12,
        breathingPatternId: 'breath-478-science',
        meditationMinutes: 5,
        classicId: 'huangdi-neijing-tianzhen',
        masterId: 'huangdi-qibo',
        dailyPractice:
          '午后或睡前安静坐卧，完成 4 轮 4-7-8 呼吸；随后闭眼 5 分钟不改呼吸节奏，只感受胸肩每次呼气后自然下沉的重量。',
        reflectionPrompt: '此刻我身体最容易不知不觉绷紧的两个部位是什么？拉长呼气后它们松开了几分？',
      },
      {
        day: 2,
        key: 'calm-7d::2',
        title: '给白天装上节拍：晨光与温食',
        theme: '生物钟锚定',
        estimatedMinutes: 14,
        breathingPatternId: 'breath-5272-daoism',
        meditationMinutes: 6,
        classicId: 'huangdi-neijing-tianzhen',
        masterId: 'huangdi-qibo',
        dailyPractice:
          '醒后 1 小时内接触 5 分钟户外自然光并饮温水；傍晚做 6 轮 5-2-7-2 道家绵长腹式呼吸，配合 6 分钟小腹温热静坐。',
        reflectionPrompt: '今天把早晨光照和晚餐时间稍微提前后，晚上的困意是否来得更柔和自然？',
      },
      {
        day: 3,
        key: 'calm-7d::3',
        title: '信息减法：致虚守静半小时',
        theme: '多巴胺降噪',
        estimatedMinutes: 15,
        breathingPatternId: 'breath-5272-daoism',
        meditationMinutes: 8,
        classicId: 'daodejing-core',
        masterId: 'laozi',
        dailyPractice:
          '选定一个非必要消息源或短视频时段今天主动留白 30 分钟；端坐完成 6 轮 5-2-7-2 调息，静坐 8 分钟任浑水般的杂念自行沉底。',
        reflectionPrompt: '当我暂时不刷新外界信息时，先浮出来的是无聊、焦虑，还是一种久违的宽敞感？',
      },
      {
        day: 4,
        key: 'calm-7d::4',
        title: '松开躯体铠甲：堕肢体放松法',
        theme: '自下而上松弛',
        estimatedMinutes: 16,
        breathingPatternId: 'breath-4462-yoga',
        meditationMinutes: 8,
        classicId: 'zhuangzi-xinzhai-zuowang',
        masterId: 'zhuangzi',
        dailyPractice:
          '先做 3 分钟温和肩颈与胸椎伸展，再练 6 轮 4-4-6-2 平衡调息，静坐 8 分钟逐寸放松眼皮、咬肌、掌心与盆底。',
        reflectionPrompt: '以前我是不是常在身体早已发紧累垮后，才用情绪发火或失眠意识到压力？',
      },
      {
        day: 5,
        key: 'calm-7d::5',
        title: '睡前断念门禁：归根复命',
        theme: '晚间过渡仪轨',
        estimatedMinutes: 15,
        breathingPatternId: 'breath-478-science',
        meditationMinutes: 7,
        classicId: 'daodejing-core',
        masterId: 'laozi',
        dailyPractice:
          '睡前 40 分钟调暗灯光并放下手机，写下明日 1 件首要待办把大脑清空；温水泡脚后做 4 轮 4-7-8 呼吸与 7 分钟静躺听息。',
        reflectionPrompt: '把担心写到纸上再上床，对比放在脑海里反复打转，心率与入睡速度有什么差异？',
      },
      {
        day: 6,
        key: 'calm-7d::6',
        title: '识别隐形耗能：持满而不透支',
        theme: '能量境界感',
        estimatedMinutes: 14,
        breathingPatternId: 'breath-4462-yoga',
        meditationMinutes: 8,
        classicId: 'huangdi-neijing-tianzhen',
        masterId: 'krishnamacharya',
        dailyPractice:
          '今天在感到“精力只剩两成”前主动停歇 5 分钟，闭目做 6 轮柔和 4-4-6-2 调息，不刷手机只喝温水远眺。',
        reflectionPrompt: '哪些生活习惯其实是“务快其心”的短促刺激，在悄悄掏空我第二天的底盘精力？',
      },
      {
        day: 7,
        key: 'calm-7d::7',
        title: '立下你的常驻安神节律',
        theme: '整合与延续',
        estimatedMinutes: 18,
        breathingPatternId: 'breath-478-science',
        meditationMinutes: 10,
        classicId: 'daodejing-core',
        masterId: 'laozi',
        dailyPractice:
          '综合演练：晚间温水沐足，完成 4 轮 4-7-8 安神呼吸后静坐 10 分钟；并在笔记里定下未来 30 天最容易坚持的两条作息底线。',
        reflectionPrompt: '回顾七天，哪一个最小动作给我的睡眠或情绪带来了最切实的正反馈？',
      },
    ],
  },
  {
    id: 'zhiguan-7d',
    title: '7 日天台止观入门营',
    subtitle: '以安般念与五调次第，从散乱心走入止观双运',
    traditionId: 'buddhism',
    accentVar: '--accent-amber',
    durationDays: 7,
    targetAudience: '常被思绪反刍拖走、想系统入门禅修却怕陷入枯坐发呆或自我苛责的练习者。',
    overview:
      '循天台宗智顗大师《小止观》的核心框架，从调饮食、调睡眠、调身、调息、调心“五调”平稳起步，借数息、随息锚定注意力（止），再逐步开启对身体、感受与念头生灭的清醒照见（观）。',
    scienceMechanism:
      '集中注意（止）强化背外侧前额叶与突显网络的注意稳态；开放觉照（观）提升岛叶内感受精度与元认知解离能力，减少默认模式网络（DMN）对情绪叙事的自动黏附，将“我就是焦虑”转化为可观察的瞬时现象。',
    days: [
      {
        day: 1,
        key: 'zhiguan-7d::1',
        title: '具缘与调身：安放脊柱的稳座',
        theme: '身心环境整备',
        estimatedMinutes: 12,
        breathingPatternId: 'breath-4262-buddhism',
        meditationMinutes: 6,
        masterId: 'zhiyi',
        dailyPractice:
          '整理一角安静无打扰的座位，手机静音。先确认骨盆微前倾、脊柱自然直立、双肩松沉，做 6 轮 4-2-6-2 数息并静坐 6 分钟。',
        reflectionPrompt: '当坐姿既不垮塌昏沉、也不僵直紧绷时，我的呼吸顺畅度发生了什么变化？',
      },
      {
        day: 2,
        key: 'zhiguan-7d::2',
        title: '安般念数息：驯服跳动的注意力',
        theme: '奢摩他入门',
        estimatedMinutes: 14,
        breathingPatternId: 'breath-4262-buddhism',
        meditationMinutes: 8,
        masterId: 'shakyamuni',
        dailyPractice:
          '完成 8 轮 4-2-6-2 缓呼法，静坐 8 分钟在每次呼尽时默数 1 至 10；一旦走神，不自责，温和从 1 重新开始。',
        reflectionPrompt: '我发现走神后，第一反应是批评自己，还是平静微笑并轻轻回到呼吸？',
      },
      {
        day: 3,
        key: 'zhiguan-7d::3',
        title: '识别五蕴：拆解“我好烦”的包装盒',
        theme: '观照入门',
        estimatedMinutes: 16,
        breathingPatternId: 'breath-4262-buddhism',
        meditationMinutes: 10,
        classicId: 'heart-sutra',
        masterId: 'shakyamuni',
        dailyPractice:
          '先做 6 轮数息稳心，静坐 10 分钟中每当明显念头或情绪浮现，依次轻标：身体紧绷（色）、苦乐感（受）、评判故事（想）。',
        reflectionPrompt: '把一段烦心事拆成生理感觉、感受和脑内台词后，它的压迫感是否立刻小了一号？',
      },
      {
        day: 4,
        key: 'zhiguan-7d::4',
        title: '由数入随：觉察息出息入的微细流动',
        theme: '止的细化',
        estimatedMinutes: 16,
        breathingPatternId: 'breath-4262-buddhism',
        meditationMinutes: 10,
        masterId: 'zhiyi',
        dailyPractice:
          '以 4 轮 4-2-6-2 呼吸开场，随后彻底放下数字计数，静坐 10 分钟如实跟随气息经鼻端微凉而入、温热而出的完整弧线。',
        reflectionPrompt: '拿掉数字支架后，我的心更容易漂浮昏沉，还是反而体验到更轻柔连贯的安住？',
      },
      {
        day: 5,
        key: 'zhiguan-7d::5',
        title: '缘起与空性：破除绝对化标签',
        theme: '松开固执叙事',
        estimatedMinutes: 18,
        breathingPatternId: 'breath-4462-yoga',
        meditationMinutes: 10,
        classicId: 'heart-sutra',
        masterId: 'nagarjuna',
        dailyPractice:
          '阅读《心经》“色即是空”一节；先练 4 轮 4-4-6-2 呼吸，静坐 10 分钟观察一个反复出现的念头如何在呼吸之间生起、停留又自行散去。',
        reflectionPrompt: '此刻最困扰我的一句自我评价（如“我总是拖延”），是否真的独立固定、毫无变化空间？',
      },
      {
        day: 6,
        key: 'zhiguan-7d::6',
        title: '历缘对境：无所得的轻盈禅心',
        theme: '动中修止观',
        estimatedMinutes: 18,
        breathingPatternId: 'breath-4262-buddhism',
        meditationMinutes: 12,
        classicId: 'platform-sutra-huineng',
        masterId: 'huineng',
        dailyPractice:
          '静坐 12 分钟（前 4 轮 4-2-6-2 数息引航），刻意练习“不给今天的静坐打分”；另在洗漱或倒茶时练习 2 分钟全身在场觉察。',
        reflectionPrompt: '如果修行不为了追求“高深体验或满分表现”，只是如实清醒地活着，身心会不会松弛很多？',
      },
      {
        day: 7,
        key: 'zhiguan-7d::7',
        title: '止观双运：把清凉带入喧嚣生活',
        theme: '整合与回向',
        estimatedMinutes: 20,
        breathingPatternId: 'breath-4262-buddhism',
        meditationMinutes: 15,
        classicId: 'heart-sutra',
        masterId: 'zhiyi',
        dailyPractice:
          '完成 6 轮 4-2-6-2 呼吸后静坐 15 分钟：前 7 分钟安稳系念呼吸（止），后 8 分钟开放觉知声响、体觉与念头如云过空（观），结尾以慈心祝愿自己与身边人安宁。',
        reflectionPrompt: '未来遇到突如其来的情绪浪头时，我准备用哪一个 10 秒“止观口诀”稳住阵脚？',
      },
    ],
  },
  {
    id: 'mind-7d',
    title: '7 日阳明事上磨炼营',
    subtitle: '将慎独、致良知与知行合一直接锻造进工作与关系',
    traditionId: 'confucianism',
    accentVar: '--accent-cinnabar',
    durationDays: 7,
    targetAudience: '道理懂了很多却仍易拖延、内耗、人际冲动或受挫心虚，渴望在现实里修出定力的行动者。',
    overview:
      '儒家修身从不躲进深山避世。本营以《大学》“知止而后有定”为地基，结合王阳明《传习录》“事上磨炼、致良知”的锋利心法，让你在每天真实的汇报、冲突、拖延与独处现场中，一点点磨出不动如山的定力与通透。',
    scienceMechanism:
      '将抽象道德与情绪理念转化为具体场景的微习惯触发器（if-then 执行意图），配以 4-4-4-4 箱式呼吸赢得短暂延迟窗口，有效激活前额叶皮层对边缘系统冲动的调控，并借行为与价值一致降低认知失调耗能。',
    days: [
      {
        day: 1,
        key: 'mind-7d::1',
        title: '知止定锚：重建中正呼吸',
        theme: '定而后能静',
        estimatedMinutes: 12,
        breathingPatternId: 'breath-4444-confucianism',
        meditationMinutes: 5,
        classicId: 'daxue-chapter-one',
        masterId: 'zengzi-zisi',
        dailyPractice:
          '读《大学》首章“知止而后有定”段；于上午开工前与午后烦躁时各做 4 轮 4-4-4-4 箱式呼吸，静坐 5 分钟端身正坐稳住中枢。',
        reflectionPrompt: '当我先停下来做四拍等长呼吸，再开口回应或点击发送时，语气和决策质量有什么区别？',
      },
      {
        day: 2,
        key: 'mind-7d::2',
        title: '慎独微察：独处暗室里的一盏灯',
        theme: '诚意不自欺',
        estimatedMinutes: 14,
        breathingPatternId: 'breath-4444-confucianism',
        meditationMinutes: 6,
        classicId: 'daxue-chapter-one',
        masterId: 'zengzi-zisi',
        dailyPractice:
          '今天选定一个无人监督的微时刻（如刚打开电脑准备拖延时），做 2 轮箱式呼吸并诚实说一句“我现在想逃避”，再立刻推进 5 分钟最关键小步；晚间静坐 6 分钟自省。',
        reflectionPrompt: '那个常在独处时悄悄出现、劝我“就破例放纵一次”的小借口通常长什么样？',
      },
      {
        day: 3,
        key: 'mind-7d::3',
        title: '破心中贼：看见面子与焦躁的起念',
        theme: '心上用功',
        estimatedMinutes: 15,
        breathingPatternId: 'breath-4444-confucianism',
        meditationMinutes: 7,
        classicId: 'chuanxilu-core',
        masterId: 'wang-yangming',
        dailyPractice:
          '精读《传习录》关于“破心中贼”段落；全天捕捉一次好胜、嫉妒或怕被批评的微念，不急着辩解，做 3 轮 4-4-4-4 呼吸看清它，晚间静坐 7 分钟梳理。',
        reflectionPrompt: '比起眼前的具体困难，今天有多少内耗其实是来自怕丢面子或强求完美的心贼？',
      },
      {
        day: 4,
        key: 'mind-7d::4',
        title: '怒中不失矩：以恕道化冲突',
        theme: '人际修身',
        estimatedMinutes: 14,
        breathingPatternId: 'breath-4444-confucianism',
        meditationMinutes: 6,
        masterId: 'confucius',
        dailyPractice:
          '在一次有分歧或略显急躁的对话中，先沉肩慢呼气 3 秒，用一句复述确认对方真正关切点（恕），再平稳表达自己的边界；晚间静坐 6 分钟回放。',
        reflectionPrompt: '对方说话带刺时，背后是否也藏着一份焦虑或未被听见的难处？',
      },
      {
        day: 5,
        key: 'mind-7d::5',
        title: '事上磨炼：专挑一件麻烦事练心',
        theme: '知行合一',
        estimatedMinutes: 16,
        breathingPatternId: 'breath-4444-confucianism',
        meditationMinutes: 6,
        classicId: 'chuanxilu-core',
        masterId: 'wang-yangming',
        dailyPractice:
          '挑一件你拖延多日、略有抵触的真实任务，先练 4 轮箱式呼吸，把它当作“磨心刀石”沉稳切入完成关键一块；晚间静坐 6 分钟复盘心境变化。',
        reflectionPrompt: '原来让我怕得发抖的事，真正动手踏实做下去以后，内心的紧绷感是变强还是消融了？',
      },
      {
        day: 6,
        key: 'mind-7d::6',
        title: '集义养气：积累不愧于心的微底气',
        theme: '浩然之气',
        estimatedMinutes: 15,
        breathingPatternId: 'breath-4462-yoga',
        meditationMinutes: 7,
        masterId: 'mencius',
        dailyPractice:
          '今天主动兑现一件微小的诚实承诺（哪怕略微麻烦或吃点小亏），练 6 轮 4-4-6-2 调息并静坐 7 分钟，体会胸腔坦荡安稳之感。',
        reflectionPrompt: '当言行完全对齐内心标准时，我是否需要靠吹嘘或他人点赞才能感到踏实？',
      },
      {
        day: 7,
        key: 'mind-7d::7',
        title: '致良知收官：写下日用常行誓约',
        theme: '静坐与行动闭环',
        estimatedMinutes: 18,
        breathingPatternId: 'breath-4444-confucianism',
        meditationMinutes: 10,
        classicId: 'chuanxilu-core',
        masterId: 'wang-yangming',
        dailyPractice:
          '先做 6 轮 4-4-4-4 箱式稳心呼吸，再静坐 10 分钟整合本周经历；写下 1 条“遇事停三秒、听良知行事”的个人行动守则。',
        reflectionPrompt: '如果明天就遇到一场棘手考验，我希望自己第一时间启动哪一条心法？',
      },
    ],
  },
];

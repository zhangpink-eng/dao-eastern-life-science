import type { TraditionId } from '../types/cultivation';

export type NodeState = 'balanced' | 'strained' | 'imbalanced' | 'rescued';

export interface SandboxNode {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
  kind: 'body' | 'breath' | 'mind' | 'risk' | 'outcome';
}

export interface SandboxEdge {
  from: string;
  to: string;
  relation: string;
}

export interface SandboxTrap {
  id: string;
  title: string;
  shortDesc: string;
  affectedNodeIds: string[];
  symptomNote: string;
}

export interface SandboxRemedy {
  id: string;
  title: string;
  source: string;
  countersTrapIds: string[];
  restoresNodeIds: string[];
  mechanism: string;
  sideEffectOrBoundary: string;
  spokenTip: string;
}

export interface PracticeSandboxCase {
  id: string;
  title: string;
  traditionId: TraditionId | 'science';
  traditionLabel: string;
  summary: string;
  coreMistake: string;
  selfCheckQuestion: string;
  nodes: SandboxNode[];
  edges: SandboxEdge[];
  traps: SandboxTrap[];
  remedies: SandboxRemedy[];
  relatedClassicIds: string[];
}

export interface SandboxEvaluation {
  nodeStates: Record<string, NodeState>;
  activeImbalancedCount: number;
  activeStrainedCount: number;
  rescuedCount: number;
  healthScore: number; // 0..100
  activeWarnings: string[];
  activeTradeoffs: string[];
}

/**
 * 纯函数不动点级联求值器：
 * - 触发的雷区将直接目标节点标为 imbalanced；
 * - 沿有向边向下游传播一级或连续级联（若下游节点未被药方护持则转为 strained / imbalanced）；
 * - 施加的对治药方可抵消对应雷区并恢复相关节点为 rescued。
 */
export function evaluatePracticeSandbox(
  caseDef: PracticeSandboxCase,
  activeTrapIds: string[],
  appliedRemedyIds: string[],
): SandboxEvaluation {
  const states: Record<string, NodeState> = {};
  for (const n of caseDef.nodes) {
    states[n.id] = 'balanced';
  }

  const appliedRemedies = caseDef.remedies.filter((r) => appliedRemedyIds.includes(r.id));
  const counteredTrapSet = new Set<string>();
  const protectedNodeSet = new Set<string>();
  for (const r of appliedRemedies) {
    r.countersTrapIds.forEach((tid) => counteredTrapSet.add(tid));
    r.restoresNodeIds.forEach((nid) => protectedNodeSet.add(nid));
  }

  const uncounteredTraps = caseDef.traps.filter(
    (t) => activeTrapIds.includes(t.id) && !counteredTrapSet.has(t.id),
  );
  const counteredActiveTraps = caseDef.traps.filter(
    (t) => activeTrapIds.includes(t.id) && counteredTrapSet.has(t.id),
  );

  // 直接雷区打击
  for (const trap of uncounteredTraps) {
    for (const nid of trap.affectedNodeIds) {
      if (nid in states) states[nid] = 'imbalanced';
    }
  }

  // 有向边多米诺级联传播（不动点迭代）
  let changed = true;
  let guard = 0;
  while (changed && guard < 12) {
    changed = false;
    guard += 1;
    for (const edge of caseDef.edges) {
      const srcState = states[edge.from];
      const dstState = states[edge.to];
      if (!srcState || !dstState) continue;
      if (protectedNodeSet.has(edge.to)) continue;

      if (srcState === 'imbalanced' && dstState === 'balanced') {
        states[edge.to] = 'strained';
        changed = true;
      } else if (srcState === 'imbalanced' && dstState === 'strained') {
        // Check if outcome node receives multiple hit paths
        const badIncoming = caseDef.edges.filter(
          (e) =>
            e.to === edge.to &&
            (states[e.from] === 'imbalanced' || states[e.from] === 'strained'),
        ).length;
        if (badIncoming >= 2 || caseDef.nodes.find((n) => n.id === edge.to)?.kind === 'outcome') {
          states[edge.to] = 'imbalanced';
          changed = true;
        }
      } else if (srcState === 'strained' && dstState === 'balanced') {
        states[edge.to] = 'strained';
        changed = true;
      }
    }
  }

  // 被药方有效救回的节点标记为 rescued
  for (const trap of counteredActiveTraps) {
    for (const nid of trap.affectedNodeIds) {
      if (states[nid] === 'balanced') states[nid] = 'rescued';
    }
  }
  for (const nid of protectedNodeSet) {
    if (activeTrapIds.length > 0 && states[nid] !== 'imbalanced') {
      states[nid] = 'rescued';
    }
  }

  const values = Object.values(states);
  const activeImbalancedCount = values.filter((v) => v === 'imbalanced').length;
  const activeStrainedCount = values.filter((v) => v === 'strained').length;
  const rescuedCount = values.filter((v) => v === 'rescued').length;

  const penalty =
    (activeImbalancedCount * 24 + activeStrainedCount * 11) / Math.max(1, caseDef.nodes.length / 5);
  const healthScore = Math.max(5, Math.min(100, Math.round(100 - penalty)));

  return {
    nodeStates: states,
    activeImbalancedCount,
    activeStrainedCount,
    rescuedCount,
    healthScore,
    activeWarnings: uncounteredTraps.map((t) => `${t.title}：${t.symptomNote}`),
    activeTradeoffs: appliedRemedies.map((r) => `${r.title} · 边界提醒：${r.sideEffectOrBoundary}`),
  };
}

export const PRACTICE_SANDBOX_CASES: PracticeSandboxCase[] = [
  {
    id: 'trap-force-no-thought',
    title: '强行压念求「无念」',
    traditionId: 'buddhism',
    traditionLabel: '禅宗 · 神经科学',
    summary: '把“无念”误当成脑袋一片空白，用意志力死死封杀每个冒出的念头。',
    coreMistake: '白熊效应反弹：越压制，背外侧前额叶越疲劳，默认模式网络反而猛烈回弹。',
    selfCheckQuestion: '你坐下后，是像看云飘过一样松弛，还是像保安拦车一样紧张防备？',
    nodes: [
      { id: 'n1', label: '强行压制念头', role: '错误发力', x: 105, y: 180, kind: 'mind' },
      { id: 'n2', label: '监控器过载', role: '前额叶紧绷', x: 270, y: 95, kind: 'risk' },
      { id: 'n3', label: '白熊反弹', role: '掉举加剧', x: 270, y: 265, kind: 'risk' },
      { id: 'n4', label: '头胀与烦躁', role: '交感升温', x: 465, y: 120, kind: 'body' },
      { id: 'n5', label: '自责挫败感', role: '我执反扑', x: 465, y: 245, kind: 'mind' },
      { id: 'n6', label: '退失静修信心', role: '连锁后果', x: 645, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'n1', to: 'n2', relation: '过度控制' },
      { from: 'n1', to: 'n3', relation: '逆反反弹' },
      { from: 'n2', to: 'n4', relation: '耗竭' },
      { from: 'n3', to: 'n5', relation: '挫败' },
      { from: 'n4', to: 'n6', relation: '厌坐' },
      { from: 'n5', to: 'n6', relation: '放弃' },
    ],
    traps: [
      {
        id: 't-suppress',
        title: '死堵杂念',
        shortDesc: '刚冒出一点想法就用力掐断',
        affectedNodeIds: ['n1', 'n2'],
        symptomNote: '眉心发紧、注意力像拉满的弓弦，几分钟就疲惫不堪。',
      },
      {
        id: 't-judge',
        title: '给走神贴差评',
        shortDesc: '骂自己“怎么这么散乱，根本不是修行的料”',
        affectedNodeIds: ['n3', 'n5'],
        symptomNote: '二次情绪内耗叠加在原本中性的走神上，越修越懊恼。',
      },
    ],
    remedies: [
      {
        id: 'r-allow',
        title: '《坛经》“于念而不染”',
        source: '禅宗六祖慧能',
        countersTrapIds: ['t-suppress'],
        restoresNodeIds: ['n1', 'n2', 'n4'],
        mechanism: '把目标从“消灭念头”改为“认出它是念头”，让注意力像筛网而非铁墙，瞬间卸除监控过载。',
        sideEffectOrBoundary: '完全放任不做温柔回锚，可能滑入随念白日梦，需配合轻量呼吸锚点。',
        spokenTip: '念头来时不迎，去时不送，只要轻轻知道它在流动，你就已经在清醒的位置上。',
      },
      {
        id: 'r-kind-return',
        title: '慈心回锚（觉察即加分）',
        source: '现代正念减压 · 止观',
        countersTrapIds: ['t-judge'],
        restoresNodeIds: ['n3', 'n5', 'n6'],
        mechanism: '每当发现走神并轻柔拉回呼吸，恰恰是一次有效的神经可塑性训练，而非失败。',
        sideEffectOrBoundary: '若当日严重睡眠不足，应缩减静坐时长或改用经行/躺卧扫描。',
        spokenTip: '发现走神的那一秒，本身就是觉照的胜利，请微笑着把注意放回呼吸。',
      },
    ],
    relatedClassicIds: ['platform-sutra-huineng', 'zhuangzi-xinzhai-zuowang'],
  },
  {
    id: 'trap-qi-chasing',
    title: '执着追逐「气感与冲关」',
    traditionId: 'daoism',
    traditionLabel: '道家内丹 · 自主神经',
    summary: '静坐时把大量意念死死压在眉心或小腹，刻意催逼热流、酥麻感或“打通周天”。',
    coreMistake: '过度内感受聚焦（hyper-interoception）会放大血管搏动与局部肌肉充血，引发上浮头晕。',
    selfCheckQuestion: '你是在放松中“任其自然”，还是在用眼睛和眉头“使劲把气往上拽”？',
    nodes: [
      { id: 'q1', label: '死盯眉心/气感', role: '意守过紧', x: 105, y: 180, kind: 'mind' },
      { id: 'q2', label: '呼吸变浅发急', role: '代偿屏息', x: 275, y: 95, kind: 'breath' },
      { id: 'q3', label: '头部充血发胀', role: '气血上浮', x: 275, y: 265, kind: 'body' },
      { id: 'q4', label: '交感惊恐误判', role: '放大体感', x: 470, y: 120, kind: 'risk' },
      { id: 'q5', label: '胸闷心悸耳鸣', role: '失衡警报', x: 470, y: 245, kind: 'body' },
      { id: 'q6', label: '火候失调', role: '上实下虚', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'q1', to: 'q2', relation: '紧绷' },
      { from: 'q1', to: 'q3', relation: '上冲' },
      { from: 'q2', to: 'q4', relation: '缺氧感' },
      { from: 'q3', to: 'q5', relation: '压迫' },
      { from: 'q4', to: 'q6', relation: '失稳' },
      { from: 'q5', to: 'q6', relation: '偏差' },
    ],
    traps: [
      {
        id: 't-brow',
        title: '死守眉心求开眼',
        shortDesc: '长时间紧缩眼轮匝肌聚焦印堂',
        affectedNodeIds: ['q1', 'q3'],
        symptomNote: '眉骨酸胀、眼压升高、停坐后头晕脑沉。',
      },
      {
        id: 't-force-qi',
        title: '用力导引催周天',
        shortDesc: '主动用憋气和腹压推气上背',
        affectedNodeIds: ['q2', 'q5'],
        symptomNote: '心率加快、胸口发闷，夜间反而亢奋失眠。',
      },
    ],
    remedies: [
      {
        id: 'r-soft-focus',
        title: '《金华宗旨》“似守非守”',
        source: '道家回光心法',
        countersTrapIds: ['t-brow'],
        restoresNodeIds: ['q1', 'q3', 'q6'],
        mechanism: '把聚焦从“钉子般死盯”改为“月光般轻照”，并将注意轻放于脚底涌泉或下腹松软处。',
        sideEffectOrBoundary: '若出现持续眩晕或头痛，应立即停坐开眼、喝温水散步，必要时就医检查。',
        spokenTip: '用意如丝，若有若无，切忌死守一处催逼体感，先让脚底变暖、肩头变沉。',
      },
      {
        id: 'r-ground-walk',
        title: '散步收功 + 广角视野',
        source: '现代自主神经调节',
        countersTrapIds: ['t-force-qi'],
        restoresNodeIds: ['q2', 'q4', 'q5', 'q6'],
        mechanism: '抬眼远眺房间或远山（Panoramic Vision）配合慢步，可迅速把大脑从过度内缩拉回安全平衡态。',
        sideEffectOrBoundary: '有高血压、焦虑惊恐史者禁止刻意意守头顶或进行强力屏息法。',
        spokenTip: '先松开眉心，缓缓起身远眺窗外，让呼吸回归自然，身体自己知道如何平衡。',
      },
    ],
    relatedClassicIds: ['golden-flower', 'daodejing-core'],
  },
  {
    id: 'trap-wuwei-escapism',
    title: '误读「无为」为消极躺平',
    traditionId: 'daoism',
    traditionLabel: '道家 · 行为心理学',
    summary: '遇难题就用“顺其自然”逃避责任和行动，逐渐滑入拖延与无力感。',
    coreMistake: '混淆了“不妄为（顺势而精进）”与“不作为（习得性无助）”。',
    selfCheckQuestion: '你的“放下”带来了内在轻盈与清晰行动，还是沉重愧疚与逃避？',
    nodes: [
      { id: 'w1', label: '借口“顺其自然”', role: '认知偏差', x: 105, y: 180, kind: 'mind' },
      { id: 'w2', label: '推迟关键行动', role: '回避循环', x: 280, y: 105, kind: 'risk' },
      { id: 'w3', label: '现实反馈恶化', role: '事势阻塞', x: 280, y: 255, kind: 'risk' },
      { id: 'w4', label: '多巴胺萎缩', role: '动力下降', x: 470, y: 120, kind: 'body' },
      { id: 'w5', label: '虚无感蔓延', role: '意义感丧失', x: 470, y: 245, kind: 'mind' },
      { id: 'w6', label: '困于习得无助', role: '连锁失衡', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'w1', to: 'w2', relation: '拖延' },
      { from: 'w2', to: 'w3', relation: '积压' },
      { from: 'w2', to: 'w4', relation: '失能' },
      { from: 'w3', to: 'w5', relation: '挫败' },
      { from: 'w4', to: 'w6', relation: '涣散' },
      { from: 'w5', to: 'w6', relation: '躺平' },
    ],
    traps: [
      {
        id: 't-avoid',
        title: '用哲学术语美化拖延',
        shortDesc: '把害怕失败包装成“不争、无为”',
        affectedNodeIds: ['w1', 'w2'],
        symptomNote: '嘴上说着随缘，刷手机时心底却隐隐发慌。',
      },
      {
        id: 't-no-feedback',
        title: '拒绝微行动检验',
        shortDesc: '等待“彻底开悟/状态完美”才开始做事',
        affectedNodeIds: ['w3', 'w5'],
        symptomNote: '越等越沉重，与真实世界的顺畅感越来越远。',
      },
    ],
    remedies: [
      {
        id: 'r-small-dao',
        title: '《道德经》“图难于其易”',
        source: '道家顺势行动观',
        countersTrapIds: ['t-avoid'],
        restoresNodeIds: ['w1', 'w2', 'w4'],
        mechanism: '真无为是剔除焦虑内耗后，以最小阻力做最关键的那一步（5 分钟微启动）。',
        sideEffectOrBoundary: '不可借“积极行动”滑向过度内卷；做到今日分内一歩即可收心。',
        spokenTip: '无为不是什么都不做，而是不逆势蛮干；先做眼前最轻松的一小步，势就顺了。',
      },
      {
        id: 'r-wuwei-action',
        title: '庄子庖丁解牛 · 顺理游刃',
        source: '《庄子·养生主》',
        countersTrapIds: ['t-no-feedback'],
        restoresNodeIds: ['w3', 'w5', 'w6'],
        mechanism: '在真实任务中摸清纹理、拿到微小反馈，才是让心神回归“游刃有余”的正道。',
        sideEffectOrBoundary: '处于急性精力枯竭或重度抑郁期时，应优先保证休息与专业支持，勿强逼效率。',
        spokenTip: '先去碰触事物的真实纹理，在微小行动里体会那份省力而精准的顺畅。',
      },
    ],
    relatedClassicIds: ['daodejing-core', 'zhuangzi-xinzhai-zuowang'],
  },
  {
    id: 'trap-liangzhi-perfectionism',
    title: '把「致良知」练成道德内耗',
    traditionId: 'confucianism',
    traditionLabel: '心学 · 自我关怀',
    summary: '拿圣人标准时刻拷打自己的每一个微小情绪，把“慎独省察”变成羞耻反刍。',
    coreMistake: '混淆了“明亮清醒的觉察（良知）”与“严酷惩罚的法官（过度超我）”。',
    selfCheckQuestion: '每次内省之后，你的心里是多了温暖明朗，还是多了自我厌恶？',
    nodes: [
      { id: 'l1', label: '苛责每个私念', role: '超我暴政', x: 105, y: 180, kind: 'mind' },
      { id: 'l2', label: '情绪隐蔽压抑', role: '真情受阻', x: 275, y: 100, kind: 'body' },
      { id: 'l3', label: '道德完美主义', role: '耻感循环', x: 275, y: 260, kind: 'risk' },
      { id: 'l4', label: '对人隐性挑剔', role: '投射外溢', x: 470, y: 120, kind: 'mind' },
      { id: 'l5', label: '精气神内耗', role: '慢性疲惫', x: 470, y: 240, kind: 'body' },
      { id: 'l6', label: '假道学或崩溃', role: '知行断裂', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'l1', to: 'l2', relation: '压抑' },
      { from: 'l1', to: 'l3', relation: '自罚' },
      { from: 'l2', to: 'l4', relation: '投射' },
      { from: 'l3', to: 'l5', relation: '反刍' },
      { from: 'l4', to: 'l6', relation: '失和' },
      { from: 'l5', to: 'l6', relation: '枯竭' },
    ],
    traps: [
      {
        id: 't-superego',
        title: '把愤怒当罪恶',
        shortDesc: '一有嫉妒或烦躁就立即给自己判刑',
        affectedNodeIds: ['l1', 'l2'],
        symptomNote: '表面克制礼貌，胸胃却常年憋闷发胀。',
      },
      {
        id: 't-shame',
        title: '无限自我审判',
        shortDesc: '反复悔恨“我怎么还没修好，真是太差了”',
        affectedNodeIds: ['l3', 'l5'],
        symptomNote: '省察越久越沉重，连睡觉都在写检讨。',
      },
    ],
    remedies: [
      {
        id: 'r-mirror',
        title: '阳明“明镜照物，来去自由”',
        source: '《传习录》',
        countersTrapIds: ['t-superego'],
        restoresNodeIds: ['l1', 'l2', 'l4'],
        mechanism: '良知像明镜一样照见好恶而不怨恨好恶；承认此刻有情绪，反而能做出更厚道的选择。',
        sideEffectOrBoundary: '接纳情绪不等于纵容伤害他人的行为；情绪允许，边界与行动仍需负责。',
        spokenTip: '镜子照见丑陋并不讨厌自己，承认此刻的不完美，正是良知最清明的一刻。',
      },
      {
        id: 'r-compassion',
        title: '曾子“省而不悔”· 渐修厚积',
        source: '儒家仁学 × 自我关怀',
        countersTrapIds: ['t-shame'],
        restoresNodeIds: ['l3', 'l5', 'l6'],
        mechanism: '把“审判昨天的我”改成“照顾此刻的我并改进下一步”，保留生长的温润空间。',
        sideEffectOrBoundary: '若出现持续自我贬低影响日常功能，建议结合心理咨询疏解。',
        spokenTip: '真正的君子之学是温润而有力量的，改过靠的是光明与耐心，而不是鞭打自己。',
      },
    ],
    relatedClassicIds: ['chuanxilu-core', 'zhongyong-core'],
  },
  {
    id: 'trap-breath-holding',
    title: '调息盲目憋气求长',
    traditionId: 'yoga',
    traditionLabel: '瑜伽调息 · 呼吸生理',
    summary: '急于拉长呼吸秒数，在屏息阶段硬憋到胸口发紧、脖颈青筋隆起。',
    coreMistake: 'CO₂ 骤升触发脑干延髓化学感受器窒息警报，直接引爆交感神经反扑。',
    selfCheckQuestion: '你的下一口吸气是舒展自然，还是像浮出水面那样急促倒吸？',
    nodes: [
      { id: 'b1', label: '硬憋拉长秒数', role: '过度屏息', x: 105, y: 180, kind: 'breath' },
      { id: 'b2', label: 'CO₂ 急剧升高', role: '化学警报', x: 275, y: 100, kind: 'risk' },
      { id: 'b3', label: '肩颈咽喉锁紧', role: '代偿发力', x: 275, y: 260, kind: 'body' },
      { id: 'b4', label: '交感警报引爆', role: '心跳加速', x: 470, y: 120, kind: 'risk' },
      { id: 'b5', label: '下口猛烈倒吸', role: '节律崩盘', x: 470, y: 245, kind: 'breath' },
      { id: 'b6', label: '越调息越慌', role: '反向适得其反', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'b1', to: 'b2', relation: '蓄积' },
      { from: 'b1', to: 'b3', relation: '紧绷' },
      { from: 'b2', to: 'b4', relation: '窒息信号' },
      { from: 'b3', to: 'b5', relation: '抢气' },
      { from: 'b4', to: 'b6', relation: '心慌' },
      { from: 'b5', to: 'b6', relation: '失序' },
    ],
    traps: [
      {
        id: 't-ratio',
        title: '盲目套用高级屏息比例',
        shortDesc: '初学者直接挑战 8-32-16 之类长屏息',
        affectedNodeIds: ['b1', 'b2'],
        symptomNote: '脸红耳热、眼花、胸闷，放松变成缺氧冲刺。',
      },
      {
        id: 't-throat',
        title: '锁死喉头与肩胛硬扛',
        shortDesc: '靠夹紧声门与耸肩硬凑停顿时间',
        affectedNodeIds: ['b3', 'b5'],
        symptomNote: '越练越紧张，脖子发僵，呼吸声粗重。',
      },
    ],
    remedies: [
      {
        id: 'r-no-hold',
        title: '《瑜伽经》“细、匀、绵长无苦”',
        source: '帕坦伽利 · 呼吸安全线',
        countersTrapIds: ['t-ratio'],
        restoresNodeIds: ['b1', 'b2', 'b4'],
        mechanism: '黄金准则：随时去掉屏息，只要呼气比吸气略长且下一口无需倒吸，副交感就能稳定获益。',
        sideEffectOrBoundary: '孕妇、高血压、心肺疾病或眩晕发作期严格禁止长屏息练习。',
        spokenTip: '宁短勿憋，宁柔勿猛；只要下一口气是舒畅的，你的呼吸节律就是恰到好处的。',
      },
      {
        id: 'r-belly-soft',
        title: '自然微停 + 腹部松软回落',
        source: '现代呼吸康复学',
        countersTrapIds: ['t-throat'],
        restoresNodeIds: ['b3', 'b5', 'b6'],
        mechanism: '停顿只是气机自然的换向点，保持下颌微松、舌抵上腭，绝不锁喉硬憋。',
        sideEffectOrBoundary: '若出现指尖发麻、头晕，立刻停止节律控制，改为自然闭口鼻呼吸。',
        spokenTip: '把肩胛和喉咙像冰一样化开，调息是邀请身体休息，不是参加屏气比赛。',
      },
    ],
    relatedClassicIds: ['yoga-sutras-samadhi', 'huangdi-neijing-tianzhen'],
  },
  {
    id: 'trap-dullness-mistaken-calm',
    title: '误把「昏沉发呆」当定境',
    traditionId: 'buddhism',
    traditionLabel: '止观修心 · 觉醒科学',
    summary: '静坐时脑袋模糊、似睡非睡，还误以为自己“终于没有杂念、入定了”。',
    coreMistake: '混淆了“细昏沉（低觉醒 + 失明觉）”与“正定（高宁静 + 高清明）”。',
    selfCheckQuestion: '下坐之后，你的双眼和思维是清澈犀利，还是像刚午睡醒来一样发蒙？',
    nodes: [
      { id: 'd1', label: '低觉醒发呆', role: '细昏沉', x: 105, y: 180, kind: 'risk' },
      { id: 'd2', label: '感官模糊迟钝', role: '觉照流失', x: 275, y: 105, kind: 'mind' },
      { id: 'd3', label: '错认“入定境”', role: '认知误判', x: 275, y: 255, kind: 'risk' },
      { id: 'd4', label: '习惯性逃避清醒', role: '惯性依赖', x: 470, y: 120, kind: 'body' },
      { id: 'd5', label: '智慧洞察停滞', role: '空耗时间', x: 470, y: 240, kind: 'mind' },
      { id: 'd6', label: '愈坐愈木钝', role: '止观失衡', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'd1', to: 'd2', relation: '塌陷' },
      { from: 'd1', to: 'd3', relation: '错认' },
      { from: 'd2', to: 'd4', relation: '沉溺' },
      { from: 'd3', to: 'd5', relation: '停滞' },
      { from: 'd4', to: 'd6', relation: '迟滞' },
      { from: 'd5', to: 'd6', relation: '枯坐' },
    ],
    traps: [
      {
        id: 't-dark',
        title: '过度暗室厚被 + 饱腹就坐',
        shortDesc: '环境与代谢双双拉向睡眠模式',
        affectedNodeIds: ['d1', 'd2'],
        symptomNote: '五分钟后开始点头晃脑，思维断片如梦。',
      },
      {
        id: 't-enjoy-fog',
        title: '贪恋模糊的“舒服感”',
        shortDesc: '觉得什么都不想挺省心，放弃提起清明',
        affectedNodeIds: ['d3', 'd5'],
        symptomNote: '下坐后反应变慢，遇事依然瞬间炸毛。',
      },
    ],
    remedies: [
      {
        id: 'r-brighten',
        title: '微开双目 + 提振光亮',
        source: '天台小止观 · 治沉',
        countersTrapIds: ['t-dark'],
        restoresNodeIds: ['d1', 'd2', 'd4'],
        mechanism: '昏沉时轻轻半睁眼凝视前方地面两米处，配合略挺脊柱与温和光线，即时恢复前额叶觉醒。',
        sideEffectOrBoundary: '若是真正睡眠不足（昨夜少于 6 小时），请先好好睡一觉，不要硬撑打坐。',
        spokenTip: '静如深潭，明如秋月；若觉得昏沉，不妨微微开眼，先点亮那一盏清明的灯。',
      },
      {
        id: 'r-clarity-test',
        title: '经行交替 + 明晰觉察检验',
        source: '止观双运原则',
        countersTrapIds: ['t-enjoy-fog'],
        restoresNodeIds: ['d3', 'd5', 'd6'],
        mechanism: '站立缓慢经行 3 分钟，感受脚底与地面接触的锐利细节，把“死静”转化为“活定”。',
        sideEffectOrBoundary: '高强度焦虑期不宜过度刺激觉醒，微调至舒适清醒即可。',
        spokenTip: '真正的宁静不是迷糊发木，而是像清晨的湖面，既安静，又把万物照得清清楚楚。',
      },
    ],
    relatedClassicIds: ['qingjing-jing', 'diamond-sutra'],
  },
  {
    id: 'trap-dry-vipassana',
    title: '只观空不修慈悲（解离冷漠）',
    traditionId: 'buddhism',
    traditionLabel: '中观 · 创伤知情',
    summary: '把“无我/皆空”变成情感防护罩，遇事只抽离旁观，逐渐对己对人麻木疏离。',
    coreMistake: '用理性概念解离逃避脆弱情绪，失去身体共情与人际温热。',
    selfCheckQuestion: '你的修行让你更敢于温柔地连接生活，还是更想躲进高冷旁观席？',
    nodes: [
      { id: 'v1', label: '拿“皆空”当盾牌', role: '精神绕道', x: 105, y: 180, kind: 'mind' },
      { id: 'v2', label: '切断身体感受', role: '情感解离', x: 275, y: 105, kind: 'body' },
      { id: 'v3', label: '人际共情枯萎', role: '疏离高冷', x: 275, y: 255, kind: 'risk' },
      { id: 'v4', label: '隐性孤独感', role: '连接断裂', x: 470, y: 120, kind: 'mind' },
      { id: 'v5', label: '麻木无动力', role: '喜悦关闭', x: 470, y: 240, kind: 'body' },
      { id: 'v6', label: '堕入干枯解离', role: '悲智失衡', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'v1', to: 'v2', relation: '隔离' },
      { from: 'v1', to: 'v3', relation: '俯视' },
      { from: 'v2', to: 'v5', relation: '钝化' },
      { from: 'v3', to: 'v4', relation: '疏远' },
      { from: 'v4', to: 'v6', relation: '封闭' },
      { from: 'v5', to: 'v6', relation: '冷漠' },
    ],
    traps: [
      {
        id: 't-bypass',
        title: '用“一切都是幻觉”压过伤痛',
        shortDesc: '尚未温柔消化委屈就忙着“看空它”',
        affectedNodeIds: ['v1', 'v2'],
        symptomNote: '仿佛隔着毛玻璃看自己和他人，既不痛也感受不到暖意。',
      },
      {
        id: 't-detachment',
        title: '拒绝世俗温度与求助',
        shortDesc: '把关心他人或需要陪伴视为“执着”',
        affectedNodeIds: ['v3', 'v4'],
        symptomNote: '关系渐行渐远，内心深处却越来越空虚。',
      },
    ],
    remedies: [
      {
        id: 'r-metta',
        title: '悲智双运 · 慈心观暖身',
        source: '《心经》× 慈悲四无量心',
        countersTrapIds: ['t-bypass'],
        restoresNodeIds: ['v1', 'v2', 'v5'],
        mechanism: '空的反面不是冷，而是无限容受的温热。每次内观收尾前，加 2 分钟对自身与亲友的温柔祝福。',
        sideEffectOrBoundary: '若有严重创伤闪回或持续现实解离感，应暂停长时间内观并寻求专业心理治疗。',
        spokenTip: '空性从来不是把心冻成冰块，而是让心柔软到能拥抱所有真实的悲喜。',
      },
      {
        id: 'r-ground-human',
        title: '入世温度：一杯热茶与真实对话',
        source: '禅门日常 × 儒家仁心',
        countersTrapIds: ['t-detachment'],
        restoresNodeIds: ['v3', 'v4', 'v6'],
        mechanism: '回到具体可触的温暖连接中检验修行：能否认真听完朋友一句话，比独自坐三小时更见真章。',
        sideEffectOrBoundary: '陪伴他人同时保持健康界限，无需替他人扛下所有情绪。',
        spokenTip: '修行最终要落回热气腾腾的人间，从一句真诚的问候和一杯温茶开始。',
      },
    ],
    relatedClassicIds: ['heart-sutra', 'mencius-haoran'],
  },
  {
    id: 'trap-posture-rigidity',
    title: '静坐死挺僵硬求「端正」',
    traditionId: 'yoga',
    traditionLabel: '体式生理 · 筋膜力学',
    summary: '为追求“如钟如松”的完美坐姿，死死绷紧腰背与下颌，把禅修变成耐痛大赛。',
    coreMistake: '忽略了“稳固且舒适（Sthira & Sukha）”，慢性代偿疼痛反过来劫持所有注意力。',
    selfCheckQuestion: '你的后腰、肩膀和牙关，是否在不自觉地暗暗使劲？',
    nodes: [
      { id: 'p1', label: '腰背死挺绷紧', role: '姿势僵化', x: 105, y: 180, kind: 'body' },
      { id: 'p2', label: '筋膜缺血酸痛', role: '局部代偿', x: 275, y: 100, kind: 'body' },
      { id: 'p3', label: '下颌紧咬屏息', role: '连锁张力', x: 275, y: 260, kind: 'breath' },
      { id: 'p4', label: '痛觉抢占带宽', role: '注意涣散', x: 470, y: 120, kind: 'risk' },
      { id: 'p5', label: '膝腰劳损隐患', role: '结构受压', x: 470, y: 240, kind: 'risk' },
      { id: 'p6', label: '抵触畏惧静坐', role: '身体抗议', x: 650, y: 180, kind: 'outcome' },
    ],
    edges: [
      { from: 'p1', to: 'p2', relation: '劳损' },
      { from: 'p1', to: 'p3', relation: '传导' },
      { from: 'p2', to: 'p4', relation: '警报' },
      { from: 'p2', to: 'p5', relation: '积累' },
      { from: 'p3', to: 'p4', relation: '加压' },
      { from: 'p4', to: 'p6', relation: '排斥' },
      { from: 'p5', to: 'p6', relation: '中断' },
    ],
    traps: [
      {
        id: 't-no-cushion',
        title: '硬坐平地不垫臀',
        shortDesc: '髋屈不足仍强盘双腿，骨盆后倾压迫腰椎',
        affectedNodeIds: ['p1', 'p5'],
        symptomNote: '十分钟不到腰酸背塌，起身时膝盖咔响刺痛。',
      },
      {
        id: 't-jaw',
        title: '咬牙硬忍刺痛',
        shortDesc: '以为“越痛越消业”，忽略尖锐关节警报',
        affectedNodeIds: ['p2', 'p3'],
        symptomNote: '全身大汗发僵，情绪暴躁易怒。',
      },
    ],
    remedies: [
      {
        id: 'r-prop',
        title: '垫高臀部或换用靠椅',
        source: '《瑜伽经》稳固舒适原则',
        countersTrapIds: ['t-no-cushion'],
        restoresNodeIds: ['p1', 'p5', 'p6'],
        mechanism: '让膝盖低于髋部或直接坐于有支撑的椅子，骨盆自然前倾，脊柱凭骨骼堆叠即可省力立住。',
        sideEffectOrBoundary: '有腰椎间盘突出或半月板损伤史者，优先选用座椅或仰卧式练习。',
        spokenTip: '静坐不需要炫耀双盘，垫高几厘米臀部，或稳稳坐在椅子上，一样可以入定。',
      },
      {
        id: 'r-micro-adjust',
        title: '区分“酸麻”与“锐痛”· 温柔微调',
        source: '现代运动康复学',
        countersTrapIds: ['t-jaw'],
        restoresNodeIds: ['p2', 'p3', 'p4', 'p6'],
        mechanism: '遇见关节刺痛立刻轻柔换腿或松开下颌，在放松而非对抗中延展坐姿耐力。',
        sideEffectOrBoundary: '切忌在关节麻木失控时强行起身负重，须缓慢伸腿揉缓后再站立。',
        spokenTip: '松开牙关和眉头，把重量温柔交给坐垫；一旦出现刺痛，就带着觉察轻轻调整姿势。',
      },
    ],
    relatedClassicIds: ['yoga-sutras-samadhi', 'huangdi-neijing-tianzhen'],
  },
];

export const PRACTICE_SANDBOX_MAP: Record<string, PracticeSandboxCase> = Object.fromEntries(
  PRACTICE_SANDBOX_CASES.map((c) => [c.id, c]),
);

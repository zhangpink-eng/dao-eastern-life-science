import type { TraditionId } from '../types/cultivation';

export interface LineageEra {
  id: string;
  label: string;
  span: string;
  columnIndex: number;
}

export interface LineageNode {
  masterId: string;
  traditionId: TraditionId;
  eraIndex: number;
  slotInCell: number;
  shortRole: string;
}

export interface LineageEdge {
  id: string;
  fromMasterId: string;
  toMasterId: string;
  kind: 'direct' | 'synthesis' | 'dialogue';
  label: string;
  explanation: string;
}

export interface ConfluenceHub {
  id: string;
  title: string;
  period: string;
  traditions: TraditionId[];
  masterIds: string[];
  summary: string;
  lifeScienceLink: string;
}

export const LINEAGE_ERAS: LineageEra[] = [
  { id: 'axial', label: '轴心源头', span: '前6—前3世纪', columnIndex: 0 },
  { id: 'han-wei', label: '汉魏晋定型', span: '前2—5世纪', columnIndex: 1 },
  { id: 'sui-tang', label: '隋唐鼎盛', span: '6—10世纪', columnIndex: 2 },
  { id: 'song-ming', label: '宋明合流', span: '10—17世纪', columnIndex: 3 },
  { id: 'modern', label: '近代汇通', span: '19—20世纪', columnIndex: 4 },
];

export const LINEAGE_NODES: LineageNode[] = [
  // 佛门 6 位
  { masterId: 'shakyamuni', traditionId: 'buddhism', eraIndex: 0, slotInCell: 0, shortRole: '四圣谛与正念奠基' },
  { masterId: 'nagarjuna', traditionId: 'buddhism', eraIndex: 1, slotInCell: 0, shortRole: '中观缘起性空' },
  { masterId: 'vasubandhu', traditionId: 'buddhism', eraIndex: 1, slotInCell: 1, shortRole: '唯识八识架构' },
  { masterId: 'zhiyi', traditionId: 'buddhism', eraIndex: 2, slotInCell: 0, shortRole: '天台止观双运' },
  { masterId: 'huineng', traditionId: 'buddhism', eraIndex: 2, slotInCell: 1, shortRole: '禅宗南宗顿悟' },
  { masterId: 'atisha', traditionId: 'buddhism', eraIndex: 3, slotInCell: 0, shortRole: '菩提道次第修心' },

  // 道门 6 位
  { masterId: 'laozi', traditionId: 'daoism', eraIndex: 0, slotInCell: 0, shortRole: '致虚守静与无为' },
  { masterId: 'zhuangzi', traditionId: 'daoism', eraIndex: 0, slotInCell: 1, shortRole: '心斋坐忘与心流' },
  { masterId: 'huangdi-qibo', traditionId: 'daoism', eraIndex: 1, slotInCell: 0, shortRole: '医道节律与经络' },
  { masterId: 'gehong', traditionId: 'daoism', eraIndex: 1, slotInCell: 1, shortRole: '导引吐纳与护生' },
  { masterId: 'lv-dongbin', traditionId: 'daoism', eraIndex: 2, slotInCell: 0, shortRole: '钟吕内丹转折' },
  { masterId: 'zhang-boduan', traditionId: 'daoism', eraIndex: 3, slotInCell: 0, shortRole: '南宗性命双修' },

  // 儒门 6 位
  { masterId: 'confucius', traditionId: 'confucianism', eraIndex: 0, slotInCell: 0, shortRole: '仁礼合一与自省' },
  { masterId: 'mencius', traditionId: 'confucianism', eraIndex: 0, slotInCell: 1, shortRole: '浩然之气与四端' },
  { masterId: 'zengzi-zisi', traditionId: 'confucianism', eraIndex: 0, slotInCell: 2, shortRole: '大学慎独与中和' },
  { masterId: 'zhou-dunyi', traditionId: 'confucianism', eraIndex: 3, slotInCell: 0, shortRole: '太极主静立极' },
  { masterId: 'zhu-xi', traditionId: 'confucianism', eraIndex: 3, slotInCell: 1, shortRole: '格物穷理与居敬' },
  { masterId: 'wang-yangming', traditionId: 'confucianism', eraIndex: 3, slotInCell: 2, shortRole: '致良知事上磨炼' },

  // 瑜伽 6 位
  { masterId: 'patanjali', traditionId: 'yoga', eraIndex: 1, slotInCell: 0, shortRole: '八支瑜伽与调息' },
  { masterId: 'shankara', traditionId: 'yoga', eraIndex: 2, slotInCell: 0, shortRole: '不二论五鞘辨析' },
  { masterId: 'svatmarama', traditionId: 'yoga', eraIndex: 3, slotInCell: 0, shortRole: '哈他气脉与脉轮' },
  { masterId: 'ramana-maharshi', traditionId: 'yoga', eraIndex: 4, slotInCell: 0, shortRole: '真我参究我是谁' },
  { masterId: 'vivekananda', traditionId: 'yoga', eraIndex: 4, slotInCell: 1, shortRole: '王瑜伽科学对话' },
  { masterId: 'krishnamacharya', traditionId: 'yoga', eraIndex: 4, slotInCell: 2, shortRole: '现代呼吸治疗瑜伽' },
];

export const LINEAGE_EDGES: LineageEdge[] = [
  // 佛门内传承
  {
    id: 'b-shakya-naga',
    fromMasterId: 'shakyamuni',
    toMasterId: 'nagarjuna',
    kind: 'direct',
    label: '缘起推演',
    explanation: '龙树将佛陀的缘起与无我洞见推至严密的辩证高度，阐明“缘起即性空”。',
  },
  {
    id: 'b-shakya-vasu',
    fromMasterId: 'shakyamuni',
    toMasterId: 'vasubandhu',
    kind: 'direct',
    label: '心识精密化',
    explanation: '世亲继承阿含与阿毗达磨心理分析，扩充建构出八识与熏习模型。',
  },
  {
    id: 'b-naga-zhiyi',
    fromMasterId: 'nagarjuna',
    toMasterId: 'zhiyi',
    kind: 'direct',
    label: '三谛止观',
    explanation: '智顗承接中观空假中三谛，将其转化为可分步操演的天台止观修法。',
  },
  {
    id: 'b-naga-huineng',
    fromMasterId: 'nagarjuna',
    toMasterId: 'huineng',
    kind: 'direct',
    label: '般若直指',
    explanation: '惠能把般若空性与“无住”融进砍柴挑水，形成直指人心的南宗禅。',
  },
  {
    id: 'b-naga-atisha',
    fromMasterId: 'nagarjuna',
    toMasterId: 'atisha',
    kind: 'direct',
    label: '中观悲智',
    explanation: '阿底峡兼融那烂陀中观见地与菩提心修心法门，梳理出三士道次第。',
  },
  {
    id: 'b-vasu-atisha',
    fromMasterId: 'vasubandhu',
    toMasterId: 'atisha',
    kind: 'synthesis',
    label: '道次第整合',
    explanation: '阿底峡综合中观空性与唯识菩萨行次第，确立藏传噶当修心传统。',
  },

  // 道门内传承
  {
    id: 'd-laozi-zhuangzi',
    fromMasterId: 'laozi',
    toMasterId: 'zhuangzi',
    kind: 'direct',
    label: '虚静深化',
    explanation: '庄子将老子的“致虚守静”化作生动的心斋、坐忘与庖丁解牛心流体验。',
  },
  {
    id: 'd-laozi-neijing',
    fromMasterId: 'laozi',
    toMasterId: 'huangdi-qibo',
    kind: 'synthesis',
    label: '道医合流',
    explanation: '《黄帝内经》把道家阴阳消长与恬淡虚无落实进昼夜节律、经络与预防医学。',
  },
  {
    id: 'd-neijing-gehong',
    fromMasterId: 'huangdi-qibo',
    toMasterId: 'gehong',
    kind: 'direct',
    label: '导引护生',
    explanation: '葛洪承接医道养生，系统整理胎息吐纳、导引按摩与日常避邪护生技术。',
  },
  {
    id: 'd-zhuangzi-lv',
    fromMasterId: 'zhuangzi',
    toMasterId: 'lv-dongbin',
    kind: 'direct',
    label: '内丹转折',
    explanation: '吕洞宾借道家清静与精气神隐喻，推动炼丹从外炉砂汞转向体内性命修炼。',
  },
  {
    id: 'd-gehong-lv',
    fromMasterId: 'gehong',
    toMasterId: 'lv-dongbin',
    kind: 'synthesis',
    label: '外转内丹',
    explanation: '钟吕金丹派吸收早期养生与胎息经验，完成由外丹向内丹心身学的转向。',
  },
  {
    id: 'd-lv-zhang',
    fromMasterId: 'lv-dongbin',
    toMasterId: 'zhang-boduan',
    kind: 'direct',
    label: '性命双修',
    explanation: '张伯端《悟真篇》承钟吕内丹并提出“先命后性”的南宗修持路径。',
  },

  // 儒门内传承
  {
    id: 'c-conf-zengzi',
    fromMasterId: 'confucius',
    toMasterId: 'zengzi-zisi',
    kind: 'direct',
    label: '大学中庸',
    explanation: '曾子与子思提炼孔子之学，写出《大学》八条目与《中庸》慎独中和体系。',
  },
  {
    id: 'c-zengzi-mencius',
    fromMasterId: 'zengzi-zisi',
    toMasterId: 'mencius',
    kind: 'direct',
    label: '思孟传续',
    explanation: '孟子接续子思性命之学，展开四端性善、养浩然之气与求放心之道。',
  },
  {
    id: 'c-zengzi-zhou',
    fromMasterId: 'zengzi-zisi',
    toMasterId: 'zhou-dunyi',
    kind: 'synthesis',
    label: '诚体主静',
    explanation: '周敦颐以《中庸》之“诚”贯通宇宙论与道德修养，提出“主静立人极”。',
  },
  {
    id: 'c-zhou-zhu',
    fromMasterId: 'zhou-dunyi',
    toMasterId: 'zhu-xi',
    kind: 'direct',
    label: '理学集大成',
    explanation: '朱熹尊周敦颐为理学宗祖，熔铸格物穷理、主敬涵养与四书章句体系。',
  },
  {
    id: 'c-mencius-wang',
    fromMasterId: 'mencius',
    toMasterId: 'wang-yangming',
    kind: 'direct',
    label: '良知直承',
    explanation: '王阳明直溯孟子不虑而知之良心，发展出致良知与知行合一的心学高峰。',
  },
  {
    id: 'c-zhu-wang',
    fromMasterId: 'zhu-xi',
    toMasterId: 'wang-yangming',
    kind: 'dialogue',
    label: '格物之辨',
    explanation: '阳明由格竹反思朱熹外求之路，最终转向“心即理”与事上磨炼。',
  },

  // 瑜伽内传承
  {
    id: 'y-pat-shankara',
    fromMasterId: 'patanjali',
    toMasterId: 'shankara',
    kind: 'dialogue',
    label: '定慧互参',
    explanation: '商羯罗肯定八支瑜伽净化心意之功，同时以不二论智慧辨析直指觉知本体。',
  },
  {
    id: 'y-pat-svat',
    fromMasterId: 'patanjali',
    toMasterId: 'svatmarama',
    kind: 'direct',
    label: '身息扩展',
    explanation: '斯瓦特玛拉玛将《瑜伽经》中的体式与调息扩充为详尽的哈他身心技术体系。',
  },
  {
    id: 'y-shankara-ramana',
    fromMasterId: 'shankara',
    toMasterId: 'ramana-maharshi',
    kind: 'direct',
    label: '真我参究',
    explanation: '拉玛那·马哈希将不二论化为最极简的“我是谁”直接内观参究。',
  },
  {
    id: 'y-pat-vivek',
    fromMasterId: 'patanjali',
    toMasterId: 'vivekananda',
    kind: 'synthesis',
    label: '王瑜伽现代化',
    explanation: '辨喜以实验与理性语言重构帕坦伽利八支瑜伽，搭建东方内修与现代科学桥梁。',
  },
  {
    id: 'y-svat-krishna',
    fromMasterId: 'svatmarama',
    toMasterId: 'krishnamacharya',
    kind: 'direct',
    label: '呼吸疗愈复兴',
    explanation: '克里希那玛查雅承袭哈他经典，复归以呼吸为主导、因人施教的现代疗愈瑜伽。',
  },

  // 跨脉交融与对话边
  {
    id: 'x-shakya-pat',
    fromMasterId: 'shakyamuni',
    toMasterId: 'patanjali',
    kind: 'dialogue',
    label: '止观与八支互鉴',
    explanation: '佛陀正念奢摩他与古典瑜伽禅定三摩地在心意波动观察与呼吸锚定上高度共振。',
  },
  {
    id: 'x-zhuang-huineng',
    fromMasterId: 'zhuangzi',
    toMasterId: 'huineng',
    kind: 'synthesis',
    label: '道禅自然融通',
    explanation: '禅宗南宗吸收道家自然无为与自由洒脱的语境，成就最具本土气象的中国禅。',
  },
  {
    id: 'x-huineng-zhang',
    fromMasterId: 'huineng',
    toMasterId: 'zhang-boduan',
    kind: 'synthesis',
    label: '禅丹心性合流',
    explanation: '张伯端在《悟真篇》外篇详谈禅理，融通南宗禅明心见性与道教性命双修。',
  },
  {
    id: 'x-huineng-wang',
    fromMasterId: 'huineng',
    toMasterId: 'wang-yangming',
    kind: 'dialogue',
    label: '顿悟与良知',
    explanation: '王阳明心学吸纳禅门直指本心之锐利，却牢牢扎根于儒家日用伦常与事上担当。',
  },
  {
    id: 'x-naga-shankara',
    fromMasterId: 'nagarjuna',
    toMasterId: 'shankara',
    kind: 'dialogue',
    label: '空性与不二辨析',
    explanation: '中观破除固定自性与不二论破除有限幻相，皆以极高哲学精度解构窄化我执。',
  },
];

export const CONFLUENCE_HUBS: ConfluenceHub[] = [
  {
    id: 'axial-inner-turn',
    title: '轴心时代的内向转身',
    period: '前6—前3世纪',
    traditions: ['buddhism', 'daoism', 'confucianism'],
    masterIds: ['shakyamuni', 'laozi', 'zhuangzi', 'confucius', 'mencius'],
    summary:
      '东亚与南亚不约而同把目光从外在祭祀与神谕转向人心自身：佛陀解剖苦与执着，老庄回归自然与虚静，孔孟扎根仁恕与养气，立下两千年身心修养的源头坐标。',
    lifeScienceLink:
      '四大源流共同发现了人类核心困境——失控的叙事反刍、僵化的自我防御与慢性应激——并各自提出可验证的注意锚定与情绪调控原型。',
  },
  {
    id: 'classic-meditation-systems',
    title: '古典心智与体息系统化',
    period: '前2—6世纪',
    traditions: ['buddhism', 'daoism', 'yoga'],
    masterIds: ['nagarjuna', 'vasubandhu', 'patanjali', 'huangdi-qibo', 'zhiyi'],
    summary:
      '此阶段各脉告别零散格言，纷纷建构出精密的操作系统：唯识八识、天台止观五调、内经昼夜经络以及帕坦伽利八支瑜伽，把静修转化为分阶工程。',
    lifeScienceLink:
      '对应现代身心医学中的分层干预观：从昼夜节律、呼吸与肌肉张力等生理底盘（自下而上），逐步衔接元认知与认知重评（自上而下）。',
  },
  {
    id: 'dao-chan-synthesis',
    title: '唐宋禅道融合与性命双修',
    period: '7—11世纪',
    traditions: ['buddhism', 'daoism'],
    masterIds: ['huineng', 'lv-dongbin', 'zhang-boduan', 'atisha'],
    summary:
      '中国禅宗将印度般若嫁接在道家自然松弛的土壤上，催生出“平常心是道”；而内丹南宗又反吸收禅宗明心见性，确立“性（心神）命（生理）双修”的整合模型。',
    lifeScienceLink:
      '揭示单靠认知悟理或单靠身体锻炼各有局限：将心理洞察（性）与自主神经及代谢稳态（命）协同调校，才具备长期抗压韧性。',
  },
  {
    id: 'song-ming-three-teachings',
    title: '宋明三教合流与事上磨炼',
    period: '11—16世纪',
    traditions: ['confucianism', 'buddhism', 'daoism', 'yoga'],
    masterIds: ['zhou-dunyi', 'zhu-xi', 'wang-yangming', 'zhang-boduan', 'svatmarama'],
    summary:
      '北宋理学吸纳道家主静与禅宗内省，朱熹以居敬穷理筑牢根基，王阳明更将觉察直接拉回世事磨炼；同期南亚哈他瑜伽则系统沉淀出体式与气脉图谱。',
    lifeScienceLink:
      '证明最高效的神经可塑性训练不在真空密室，而在真实的工作冲突与日常微习惯（行动暴露＋冷静反馈）里反复强化前额叶调控。',
  },
  {
    id: 'modern-mind-science',
    title: '近代东方内修与生命科学对话',
    period: '19—20世纪至今',
    traditions: ['yoga', 'buddhism', 'daoism', 'confucianism'],
    masterIds: ['vivekananda', 'ramana-maharshi', 'krishnamacharya'],
    summary:
      '以辨喜、拉玛那·马哈希与克里希那玛查雅为先声，古老内修告别神秘门派壁垒，接受生理学、心理学与神经成像的实证检验，演变为全球共享的呼吸、正念与自我参究工具。',
    lifeScienceLink:
      'HRV 生物反馈、MBSR 正念减压、ACT 认知解离与昼夜节律医学正逐一验证古老心法的有效成分，并清晰剔除玄化误区与过时风险。',
  },
];

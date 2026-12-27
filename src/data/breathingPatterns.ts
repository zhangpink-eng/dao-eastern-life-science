import type { BreathingPattern } from '../types/cultivation';

export const BREATHING_PATTERNS: BreathingPattern[] = [
  {
    id: 'breath-478-science',
    name: '4-7-8 副交感安神呼吸',
    subtitle: '快速降噪与睡前神经刹车',
    traditionId: 'science',
    benefit: '迅速降低交感神经兴奋度，缩短入睡潜伏期，缓解急性焦虑、心悸与思绪反刍。',
    physiologyNote:
      '长屏气（7秒）温和提升血液二氧化碳分压、改善末梢氧合释放（波尔效应），随后8秒慢呼气持续拉长肺牵张感受器与迷走神经传入信号，引发呼吸性窦性心律不齐（RSA），直接下调心率与杏仁核警觉度。',
    phases: [
      {
        phase: 'inhale',
        label: '鼻吸',
        seconds: 4,
        cue: '闭口用鼻轻缓深吸，腹部随膈肌下沉自然鼓起，双肩放松不上耸。',
      },
      {
        phase: 'holdIn',
        label: '屏息',
        seconds: 7,
        cue: '温和闭气不憋闷，喉部保持敞开，体会胸腹安静承接气息的悬停感。',
      },
      {
        phase: 'exhale',
        label: '慢呼',
        seconds: 8,
        cue: '舌尖轻抵上齿龈后，经口细长均匀地吐气如吹细烛，直至余气柔和排空。',
      },
    ],
    recommendedRounds: 4,
  },
  {
    id: 'breath-4444-confucianism',
    name: '4-4-4-4 箱式稳心呼吸',
    subtitle: '定而后能静：中正平衡的心理锚点',
    traditionId: 'confucianism',
    benefit: '在高压决策、人际冲突或情绪失衡前迅速重建中正节律，稳定注意力与情绪基线。',
    physiologyNote:
      '吸、屏、呼、空四段等长（均4秒，每轮16秒，约3.75次/分）迫使呼吸从紊乱的浅快胸式切回规则节拍，协同提升心率变异性（HRV）与前额叶皮层对边缘系统的自上而下调控，减少冲动反应。',
    phases: [
      {
        phase: 'inhale',
        label: '鼻吸',
        seconds: 4,
        cue: '脊背端正不僵，吸气至丹田与下肋四面展开，念及“虚怀若谷”。',
      },
      {
        phase: 'holdIn',
        label: '含藏',
        seconds: 4,
        cue: '气满不盈，轻柔停住，安住当下中正之心，不急不躁。',
      },
      {
        phase: 'exhale',
        label: '缓呼',
        seconds: 4,
        cue: '匀速经鼻呼出，放下肩颈、下颌与眉心多余的用力。',
      },
      {
        phase: 'holdOut',
        label: '澄静',
        seconds: 4,
        cue: '空而不空，静守呼尽后的片刻留白，体会“止而后有定”的澄明。',
      },
    ],
    recommendedRounds: 6,
  },
  {
    id: 'breath-4262-buddhism',
    name: '安般念数息 4-2-6-2 缓呼法',
    subtitle: '佛家六妙门基础：由数息入随息与止',
    traditionId: 'buddhism',
    benefit: '收敛散乱心神（掉举），柔化昏沉，培养清晰而无评判的当下觉知（正念）。',
    physiologyNote:
      '呼气时长（6秒）为吸气（4秒）的1.5倍，形成轻度副交感主导的节律（每轮14秒，约4.3次/分），同时配合心念轻数“一至十”占用语言回路，显著降低默认模式网络（DMN）的自我叙事反刍。',
    phases: [
      {
        phase: 'inhale',
        label: '知入',
        seconds: 4,
        cue: '清楚觉知气息经鼻腔微凉而入，只是如实知道“正在吸气”。',
      },
      {
        phase: 'holdIn',
        label: '微住',
        seconds: 2,
        cue: '顺势轻停，不刻意锁喉，觉察吸气转为呼气的细微转折点。',
      },
      {
        phase: 'exhale',
        label: '知出',
        seconds: 6,
        cue: '轻柔绵长呼出，感受鼻端温热气息，呼尽时默数一个数字（1至10循环）。',
      },
      {
        phase: 'holdOut',
        label: '放下',
        seconds: 2,
        cue: '在空歇中放松一切抓握，念头飘过就只知其来去，温柔回到下一次吸气。',
      },
    ],
    recommendedRounds: 8,
  },
  {
    id: 'breath-5272-daoism',
    name: '道家胎息绵长腹式 5-2-7-2 调息',
    subtitle: '深长细匀、气归丹田的内养节律',
    traditionId: 'daoism',
    benefit: '深化膈肌运动幅度，缓解慢性肩颈紧张与消化紧绷，培养沉稳绵长的底层精力。',
    physiologyNote:
      '每轮16秒的长周期深缓腹式呼吸直接刺激膈神经与内脏迷走传入纤维，提升腹内压节律性波动，促进胃肠蠕动与淋巴回流；同时优化肺泡通气/血流比值，提高二氧化碳耐受度，令日常呼吸自然趋向绵柔安静。',
    phases: [
      {
        phase: 'inhale',
        label: '纳气',
        seconds: 5,
        cue: '鼻吸如抽丝，气息沉至脐下小腹（下丹田），腰腹四围随吸气自然微胀。',
      },
      {
        phase: 'holdIn',
        label: '蓄养',
        seconds: 2,
        cue: '意微守小腹温热处，勿用意过猛，如春风入谷、自然停蓄。',
      },
      {
        phase: 'exhale',
        label: '吐纳',
        seconds: 7,
        cue: '细匀绵长呼出，似有似无，体会胸口浊气与僵硬感随呼气缓缓下沉融化。',
      },
      {
        phase: 'holdOut',
        label: '归根',
        seconds: 2,
        cue: '静听呼尽后的虚寂，小腹松软安然，顺势让下一次吸气自己发生。',
      },
    ],
    recommendedRounds: 6,
  },
  {
    id: 'breath-4462-yoga',
    name: '瑜伽平衡调息 4-4-6-2（普拉那雅玛入门）',
    subtitle: '稳固坐姿中的生命能量调谐',
    traditionId: 'yoga',
    benefit: '兼顾警觉清醒与情绪安定，既消除焦躁浮气，又避免久坐引起的困倦发木。',
    physiologyNote:
      '吸气后适度止息（Antara Kumbhaka，4秒）激活交感与压力感受器平衡，延长的6秒呼气再启动迷走制动，构成“清醒而不亢奋、放松而不昏沉”的自主神经平衡态（接近HRV共振区间）。',
    phases: [
      {
        phase: 'inhale',
        label: 'Puraka 吸',
        seconds: 4,
        cue: '经鼻平缓吸入，感受气息由下腹、肋弓至锁骨依次轻盈充盈，脊柱微向上延展。',
      },
      {
        phase: 'holdIn',
        label: 'Kumbhaka 住',
        seconds: 4,
        cue: '面容与喉部完全松弛，安静停留在饱满而轻盈的气息里，觉察胸口空间。',
      },
      {
        phase: 'exhale',
        label: 'Rechaka 呼',
        seconds: 6,
        cue: '如细流般匀速经鼻呼出，由锁骨、肋弓至小腹柔和回落，可配极轻的喉部摩擦感。',
      },
      {
        phase: 'holdOut',
        label: 'Bahya 空',
        seconds: 2,
        cue: '短暂悬空不强憋，体会呼尽瞬间的澄明与安静，再自然开启下一轮。',
      },
    ],
    recommendedRounds: 8,
  },
];

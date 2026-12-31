/**
 * 经典 ↔ 实修 ↔ 雅集 ↔ 排雷沙盒 双向打通索引（覆盖全部 16 篇内置经典）
 */

export interface ClassicPracticeLink {
  classicId: string;
  title: string;
  insight: string;
  practice: {
    label: string;
    to: string;
    sessionId?: string;
    patternId?: string;
  };
  secondary: {
    label: string;
    to: string;
    sessionId?: string;
    patternId?: string;
  };
  sandboxCaseId?: string;
}

export const CLASSIC_PRACTICE_LINKS: ClassicPracticeLink[] = [
  {
    classicId: 'heart-sutra',
    title: '心经',
    insight: '照见五蕴皆空不是冷漠抽离，而是不给瞬息感受贴永久标签。',
    practice: {
      label: '安般念正念导引',
      to: '/practice?tab=guided&session=session-anapanasati',
      sessionId: 'session-anapanasati',
    },
    secondary: {
      label: '排雷：避免顽空解离',
      to: '/sandbox?case=trap-dry-vipassana',
    },
    sandboxCaseId: 'trap-dry-vipassana',
  },
  {
    classicId: 'daodejing-core',
    title: '道德经',
    insight: '致虚极、守静笃的核心是松开多余用力，顺势而为而非躺平。',
    practice: {
      label: '道家松静站桩导引',
      to: '/practice?tab=guided&session=session-dao-standing',
      sessionId: 'session-dao-standing',
    },
    secondary: {
      label: '排雷：无为≠消极躺平',
      to: '/sandbox?case=trap-wuwei-escapism',
    },
    sandboxCaseId: 'trap-wuwei-escapism',
  },
  {
    classicId: 'zhuangzi-xinzhai-zuowang',
    title: '庄子·心斋坐忘',
    insight: '以“气听”取代“耳听”，把过度监控的注意力交还给当下感受。',
    practice: {
      label: '道家绵长调息 5-2-7-2',
      to: '/practice?tab=breathing&pattern=breath-5272-daoism',
      patternId: 'breath-5272-daoism',
    },
    secondary: {
      label: '太极浑元桩跟练',
      to: '/resonance?tab=movement&move=move-taiji-standing',
    },
    sandboxCaseId: 'trap-force-no-thought',
  },
  {
    classicId: 'huangdi-neijing-tianzhen',
    title: '黄帝内经·上古天真论',
    insight: '精神内守、法于阴阳，把身心作息对齐昼夜子午与二十四节气。',
    practice: {
      label: '子午经络节律盘',
      to: '/practice?tab=rhythm',
    },
    secondary: {
      label: '当令节气养生罗盘',
      to: '/resonance?tab=solar',
    },
    sandboxCaseId: 'trap-breath-holding',
  },
  {
    classicId: 'daxue-chapter-one',
    title: '大学·经一章',
    insight: '定而后能静，静而后能安；先稳呼吸节律，再谈明辨事理。',
    practice: {
      label: '儒家箱式稳心息',
      to: '/practice?tab=breathing&pattern=breath-4444-confucianism',
      patternId: 'breath-4444-confucianism',
    },
    secondary: {
      label: '办公桌静心微导引',
      to: '/practice?tab=guided&session=session-desk-calm',
      sessionId: 'session-desk-calm',
    },
  },
  {
    classicId: 'chuanxilu-core',
    title: '传习录',
    insight: '知行合一不是苛刻审问自己，而是在起心动念处温柔纠偏。',
    practice: {
      label: '办公隙间致良知导引',
      to: '/practice?tab=guided&session=session-desk-calm',
      sessionId: 'session-desk-calm',
    },
    secondary: {
      label: '排雷：良知≠道德内耗',
      to: '/sandbox?case=trap-liangzhi-perfectionism',
    },
    sandboxCaseId: 'trap-liangzhi-perfectionism',
  },
  {
    classicId: 'platform-sutra-huineng',
    title: '六祖坛经',
    insight: '无念不是压死念头，而是“于念而不染”，让念头如水过竹篮。',
    practice: {
      label: '慈心安住观导引',
      to: '/practice?tab=guided&session=session-metta',
      sessionId: 'session-metta',
    },
    secondary: {
      label: '排雷：强压念头必反弹',
      to: '/sandbox?case=trap-force-no-thought',
    },
    sandboxCaseId: 'trap-force-no-thought',
  },
  {
    classicId: 'yoga-sutras-samadhi',
    title: '瑜伽经',
    insight: '瑜伽即止息心念波动；坐姿需稳固且舒适（Sthira & Sukha）。',
    practice: {
      label: '瑜伽平衡调息 4-4-6-2',
      to: '/practice?tab=breathing&pattern=breath-4462-yoga',
      patternId: 'breath-4462-yoga',
    },
    secondary: {
      label: '拜日式动功跟练',
      to: '/resonance?tab=movement&move=move-sun-salutation',
    },
    sandboxCaseId: 'trap-posture-rigidity',
  },
  {
    classicId: 'diamond-sutra',
    title: '金刚经',
    insight: '应无所住而生其心——不抓着过往评价，也不提前锁死结果。',
    practice: {
      label: '安般念观察念流',
      to: '/practice?tab=guided&session=session-anapanasati',
      sessionId: 'session-anapanasati',
    },
    secondary: {
      label: '公案机锋剧场',
      to: '/resonance?tab=koan',
    },
    sandboxCaseId: 'trap-dullness-mistaken-calm',
  },
  {
    classicId: 'dhammapada',
    title: '法句经',
    insight: '心为法本；先觉察身体紧绷，再把情绪火苗转化为清醒行动。',
    practice: {
      label: '全身扫描放松导引',
      to: '/practice?tab=guided&session=session-body-scan',
      sessionId: 'session-body-scan',
    },
    secondary: {
      label: '烦恼炼金术实验室',
      to: '/resonance?tab=alchemy',
    },
  },
  {
    classicId: 'qingjing-jing',
    title: '清静经',
    insight: '人心好静而欲牵之；先卸除感官过载，清静会自行显露。',
    practice: {
      label: '睡前关机内观导引',
      to: '/practice?tab=guided&session=session-sleep-shutdown',
      sessionId: 'session-sleep-shutdown',
    },
    secondary: {
      label: '排雷：误把昏沉当定境',
      to: '/sandbox?case=trap-dullness-mistaken-calm',
    },
    sandboxCaseId: 'trap-dullness-mistaken-calm',
  },
  {
    classicId: 'golden-flower',
    title: '太乙金华宗旨',
    insight: '回光守中贵在若有若无、似守非守，切忌死盯眉心催逼气感。',
    practice: {
      label: '道家松静站桩导引',
      to: '/practice?tab=guided&session=session-dao-standing',
      sessionId: 'session-dao-standing',
    },
    secondary: {
      label: '排雷：追逐气感易上火',
      to: '/sandbox?case=trap-qi-chasing',
    },
    sandboxCaseId: 'trap-qi-chasing',
  },
  {
    classicId: 'zhongyong-core',
    title: '中庸',
    insight: '喜怒哀乐发而皆中节，调音如古琴，不紧不松方得中和。',
    practice: {
      label: '五音疗疾实验室',
      to: '/resonance?tab=music',
    },
    secondary: {
      label: '儒家箱式稳心息',
      to: '/practice?tab=breathing&pattern=breath-4444-confucianism',
      patternId: 'breath-4444-confucianism',
    },
  },
  {
    classicId: 'mencius-haoran',
    title: '孟子·浩然之气',
    insight: '必有事焉而勿正，心勿忘，勿助长——日日集义而不急功催逼。',
    practice: {
      label: '双手托天理三焦',
      to: '/resonance?tab=movement&move=move-hold-sky',
    },
    secondary: {
      label: '排雷：勿助长与憋气警报',
      to: '/sandbox?case=trap-breath-holding',
    },
    sandboxCaseId: 'trap-breath-holding',
  },
  {
    classicId: 'bhagavad-gita',
    title: '薄伽梵歌',
    insight: '专注当下的行动而不执著果实，便是现代抗压的最佳心锚。',
    practice: {
      label: '左右开弓舒胸胁',
      to: '/resonance?tab=movement&move=move-draw-bow',
    },
    secondary: {
      label: '慈心与无住观导引',
      to: '/practice?tab=guided&session=session-metta',
      sessionId: 'session-metta',
    },
  },
  {
    classicId: 'upanishads-core',
    title: '奥义书',
    insight: '从食物鞘一路内照至极乐鞘，身心本是一体五层的回响器。',
    practice: {
      label: '全身扫描内观导引',
      to: '/practice?tab=guided&session=session-body-scan',
      sessionId: 'session-body-scan',
    },
    secondary: {
      label: '五层身心图谱博物馆',
      to: '/models?view=models&id=five-sheaths-synthesis',
    },
  },
];

export const CLASSIC_PRACTICE_LINK_MAP: Record<string, ClassicPracticeLink> = Object.fromEntries(
  CLASSIC_PRACTICE_LINKS.map((item) => [item.classicId, item]),
);

export function getClassicLinksForSession(sessionId: string): ClassicPracticeLink[] {
  return CLASSIC_PRACTICE_LINKS.filter((item) => item.practice.sessionId === sessionId);
}

export function getClassicLinksForSandbox(caseId: string): ClassicPracticeLink[] {
  return CLASSIC_PRACTICE_LINKS.filter((item) => item.sandboxCaseId === caseId);
}

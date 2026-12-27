export interface ShichenSlot {
  id: string;
  branch: string;
  timeRange: string;
  startHour: number;
  meridian: string;
  organ: string;
  element: '木' | '火' | '土' | '金' | '水';
  classicalNote: string;
  circadianScience: string;
  microPracticeTitle: string;
  microPracticeGuide: string;
  recommendedPatternId: string;
  avoidNote: string;
}

export const SHICHEN_SLOTS: ShichenSlot[] = [
  {
    id: 'zi',
    branch: '子时',
    timeRange: '23:00–01:00',
    startHour: 23,
    meridian: '足少阳胆经',
    organ: '胆',
    element: '木',
    classicalNote:
      '《黄帝内经》言“凡十一脏取决于胆”。子时一阳初生，是昼夜阴阳交接的潜藏枢机，宜卧寐养胆气，令微弱新阳不被耗散。',
    circadianScience:
      '褪黑素分泌攀升并进入高平台期，核心体温持续下降，大脑逐步切入慢波深睡眠阶段，细胞修复与成长激素脉冲分泌同步展开。',
    microPracticeTitle: '枕上数息归藏',
    microPracticeGuide:
      '熄灭蓝光光源后仰卧，双手轻叠小腹，进行 4 轮 4-7-8 缓呼呼吸，呼气时依次放松眉心、下颌与肩胛，随后顺势入睡不再复盘。',
    recommendedPatternId: 'breath-478-science',
    avoidNote: '忌熬夜盯屏、高刺激剧集与宵夜进食，以免交感神经重启压制褪黑素。',
  },
  {
    id: 'chou',
    branch: '丑时',
    timeRange: '01:00–03:00',
    startHour: 1,
    meridian: '足厥阴肝经',
    organ: '肝',
    element: '木',
    classicalNote:
      '“人卧则血归于肝。”丑时阴气渐敛而血归肝脏濡养休整，是疏泄情绪余火、沉淀气血的黄金时段，唯熟睡最合养肝之道。',
    circadianScience:
      '肝脏处于代谢解毒与糖原稳态重构的高峰，大脑胶质淋巴系统（glymphatic system）活跃度提升，加快清除日间积累的代谢废物。',
    microPracticeTitle: '夜醒无判回眠',
    microPracticeGuide:
      '若半夜自然转醒，切勿看手机查时间；保持闭目平卧，将注意轻放鼻端温凉感，做 4 至 6 轮安般念缓呼，不急躁便最易重新沉睡。',
    recommendedPatternId: 'breath-4262-buddhism',
    avoidNote: '忌饮酒睡前、带着怒气上床或夜醒后刷消息，均会干扰慢波与快速眼动周期。',
  },
  {
    id: 'yin',
    branch: '寅时',
    timeRange: '03:00–05:00',
    startHour: 3,
    meridian: '手太阴肺经',
    organ: '肺',
    element: '金',
    classicalNote:
      '寅时肺朝百脉，经气周流自肺经始，主宣发肃降与分配宗气，是气血由深藏转向准备出迎黎明的静谧序幕。',
    circadianScience:
      '核心体温接近昼夜最低谷，皮质醇分泌开始极其缓慢地爬坡预热，血压仍处低位；呼吸系统迷走张力偏高，对寒冷刺激较为敏感。',
    microPracticeTitle: '保暖静卧安息',
    microPracticeGuide:
      '此刻重在保持室内温润安静、避免踢被受凉；若早醒难眠，可轻抚胸肋感受平稳膈肌起伏，借道家绵长呼气维持副交感安宁。',
    recommendedPatternId: 'breath-5272-daoism',
    avoidNote: '忌迎风赤脚吹冷气或过早剧烈起坐，以防血压与呼吸道突发波动。',
  },
  {
    id: 'mao',
    branch: '卯时',
    timeRange: '05:00–07:00',
    startHour: 5,
    meridian: '手阳明大肠经',
    organ: '大肠',
    element: '金',
    classicalNote:
      '天门开而阳气升发，大肠经当令主传导糟粕、吐故纳新。古人强调晨起排浊与饮温水润肠，为一整天的清轻运转腾出空间。',
    circadianScience:
      '皮质醇觉醒反应（CAR）显著启动，肠胃结肠反射敏感度上升，促进晨间自然排便；视网膜接收晨间自然光可锚定下丘脑视交叉上核（SCN）生物钟。',
    microPracticeTitle: '晨光饮水与箱式醒神',
    microPracticeGuide:
      '起床后先饮一杯温水，移步窗前或户外接触 5 分钟柔和晨光，配合 4 至 6 轮 4-4-4-4 箱式呼吸延展脊柱，确立当日中正基线。',
    recommendedPatternId: 'breath-4444-confucianism',
    avoidNote: '忌空腹灌冰饮、醒后立刻躺床刷短视频耗散晨间清醒窗口。',
  },
  {
    id: 'chen',
    branch: '辰时',
    timeRange: '07:00–09:00',
    startHour: 7,
    meridian: '足阳明胃经',
    organ: '胃',
    element: '土',
    classicalNote:
      '辰时阳气充盛而胃经受纳水谷，中焦脾胃如同大地灶火，最喜温热适口之食，切忌匆忙草率或边吃边忧思。',
    circadianScience:
      '胰岛素敏感度与胃肠消化酶活性处于全天较高水平，进食优质蛋白、复合碳水与温热食物有利于稳定上午血糖曲线与前额叶专注力。',
    microPracticeTitle: '正念早餐三口觉察',
    microPracticeGuide:
      '放下手机端坐进食，前三口饭放慢咀嚼并觉察食物温度与香气；餐后 10 分钟微步散步，配合 3 分钟瑜伽平衡调息平复浮气。',
    recommendedPatternId: 'breath-4462-yoga',
    avoidNote: '忌长期跳过早餐、狼吞虎咽或配过冰甜饮刺激胃黏膜。',
  },
  {
    id: 'si',
    branch: '巳时',
    timeRange: '09:00–11:00',
    startHour: 9,
    meridian: '足太阴脾经',
    organ: '脾',
    element: '土',
    classicalNote:
      '脾主运化与升清，将水谷精微输布周身与大脑。巳时天地清阳渐盛，最宜承接需要深度思考、写作与严谨判断的核心要务。',
    circadianScience:
      '核心体温与警觉度稳步升至上午峰值，工作记忆与执行功能表现优良，是全天认知耗能效率较高的深度专注窗口。',
    microPracticeTitle: '深度工作前锚定呼吸',
    microPracticeGuide:
      '开启重要任务前关闭非必要弹窗，坐正做 4 轮箱式稳心呼吸收拢心志，先定单一核心目标，再专注推进 50 分钟。',
    recommendedPatternId: 'breath-4444-confucianism',
    avoidNote: '忌在黄金思考时段陷入碎片群聊、频繁切换多任务导致注意力碎裂。',
  },
  {
    id: 'wu',
    branch: '午时',
    timeRange: '11:00–13:00',
    startHour: 11,
    meridian: '手少阴心经',
    organ: '心',
    element: '火',
    classicalNote:
      '午时阳极而一阴初萌，心经主神明。古人讲究“午时小憩养心神”，哪怕闭目静坐一刻钟，也能让午前奔忙的心火重新沉淀。',
    circadianScience:
      '餐后血液重新分配至消化道，叠加昼夜节律固有的午后轻度低谷，短暂的 15 至 20 分钟小睡（NSDR 或浅睡）可迅速恢复警觉度而不诱发睡眠惰性。',
    microPracticeTitle: '十五分钟养心小憩',
    microPracticeGuide:
      '午餐七八分饱后稍事缓步，设好 20 分钟闹铃，半靠或平躺做 4 轮 4-2-6-2 缓呼息，允许意识如浮云般松开片刻。',
    recommendedPatternId: 'breath-4262-buddhism',
    avoidNote: '忌午睡超过 40 分钟进入深睡导致醒后昏沉，亦忌午餐后立刻猛喝浓咖啡硬扛。',
  },
  {
    id: 'wei',
    branch: '未时',
    timeRange: '13:00–15:00',
    startHour: 13,
    meridian: '手太阳小肠经',
    organ: '小肠',
    element: '火',
    classicalNote:
      '小肠主受盛化物、泌别清浊，将营养精微与糟粕清晰分流。相应于处事，未时最适合梳理信息、分类待办与落实协同沟通。',
    circadianScience:
      '午后消化吸收稳步推进，认知状态正从餐后微倦逐步回升；适度补充温水与轻度伸展有助于缓解久坐引起的脑血流迟缓。',
    microPracticeTitle: '脊柱唤醒与清浊梳理',
    microPracticeGuide:
      '起身转动肩颈与胸椎 2 分钟，饮温水一杯，以 6 轮瑜伽平衡调息兼顾清醒与安定，再用纸笔将下午任务删繁就简。',
    recommendedPatternId: 'breath-4462-yoga',
    avoidNote: '忌含糖饮料与重油下午茶诱发血糖过山车，加深三点后的困顿感。',
  },
  {
    id: 'shen',
    branch: '申时',
    timeRange: '15:00–17:00',
    startHour: 15,
    meridian: '足太阳膀胱经',
    organ: '膀胱',
    element: '水',
    classicalNote:
      '膀胱经循行脊背直至足外侧，为周身阳气最长之藩篱。申时气血流通畅旺、津液敷布，古人推崇此时诵读、练字与舒展腰背。',
    circadianScience:
      '核心体温与协调性升至下午高峰，心肺耐力、肌肉反应与创造性联想表现活跃，非常适合开展有氧运动、力量训练或头脑风暴。',
    microPracticeTitle: '舒展背脊与胎息换气',
    microPracticeGuide:
      '远离座椅快走或做温和背部伸展 15 分钟，结束后安静站立或端坐，做 4 轮道家 5-2-7-2 腹式呼吸令气血沉回下腹。',
    recommendedPatternId: 'breath-5272-daoism',
    avoidNote: '忌久坐憋尿与强忍口渴，亦忌在 16:00 之后摄入含咖啡因饮品干扰夜眠。',
  },
  {
    id: 'you',
    branch: '酉时',
    timeRange: '17:00–19:00',
    startHour: 17,
    meridian: '足少阴肾经',
    organ: '肾',
    element: '水',
    classicalNote:
      '肾藏精而主封藏，酉时日落西山，天地气机由浮散转入收藏。宜淡食收尾、卸下白日劳务与竞胜之心，令精神缓缓归根。',
    circadianScience:
      '日落光线色温变暖，人体开始准备向晚间合成褪黑素的模式过渡；清淡且较早的晚餐利于夜间核心体温正常回落及胃肠修复。',
    microPracticeTitle: '归根收工过渡礼',
    microPracticeGuide:
      '合上电脑写下明日首要一项任务，闭眼做 6 轮 5-2-7-2 绵长腹式呼吸，把白日分散在外的注意力温柔收回腰腹与双脚。',
    recommendedPatternId: 'breath-5272-daoism',
    avoidNote: '忌晚餐暴饮暴食、过咸重辣或带着工作争执进餐，加重肾与消化负荷。',
  },
  {
    id: 'xu',
    branch: '戌时',
    timeRange: '19:00–21:00',
    startHour: 19,
    meridian: '手厥阴心包经',
    organ: '心包',
    element: '火',
    classicalNote:
      '心包代心受邪、主欢愉与护卫神明。戌时宜与家人温润相处、散步闲谈或清读经典，不以焦灼辩论扰动心门。',
    circadianScience:
      '消化进入中后程，皮质醇水平显著回落，若保持低蓝光照明与柔和社交互动，副交感神经占优会自然提升催产素与放松感。',
    microPracticeTitle: '心包减噪与慢步觉察',
    microPracticeGuide:
      '晚饭后进行 15 至 20 分钟不刷手机的轻缓散步，感受足底落地节奏；归来后读 10 分钟经典短章，配 4 轮安般念缓呼安抚心神。',
    recommendedPatternId: 'breath-4262-buddhism',
    avoidNote: '忌深夜高强度竞技运动、争吵翻旧账或饮用浓茶酒精刺激心率。',
  },
  {
    id: 'hai',
    branch: '亥时',
    timeRange: '21:00–23:00',
    startHour: 21,
    meridian: '手少阳三焦经',
    organ: '三焦',
    element: '火',
    classicalNote:
      '三焦总领五脏六腑水道与气机，亥时百脉通调归于沉静。正如《道德经》所言“归根曰静，静曰复命”，此时宜温水沐足、准备安卧。',
    circadianScience:
      '褪黑素分泌在约 21:00 至 22:00 明显启动，温水泡脚或沐浴后散热可加速核心体温下降，是提示大脑开启睡眠程序的高效生理开关。',
    microPracticeTitle: '温足调灯睡前仪轨',
    microPracticeGuide:
      '调暗室内主灯并开启夜间暖屏，用 40℃ 左右温水泡脚 10 分钟后擦干，坐于床边完成 4 轮 4-7-8 副交感安神呼吸，将一天的思绪轻轻放下。',
    recommendedPatternId: 'breath-478-science',
    avoidNote: '忌强光照射、熬夜赶工或反复刷情绪激化的新闻信息，错过黄金入睡窗。',
  },
];

export function getShichenForHour(hour: number): ShichenSlot {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalized === 23 || normalized === 0) {
    return SHICHEN_SLOTS[0];
  }
  const index = Math.floor((normalized + 1) / 2);
  return SHICHEN_SLOTS[index] ?? SHICHEN_SLOTS[0];
}

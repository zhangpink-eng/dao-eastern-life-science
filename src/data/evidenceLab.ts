import type { TraditionId } from '../types/cultivation';

export type EvidenceTier =
  | 'rct-meta'
  | 'neuroimaging'
  | 'physiology'
  | 'classical-phenomenology';

export type EvidenceDomain =
  | 'breath-hrv'
  | 'mindfulness-dmn'
  | 'movement-taiji'
  | 'compassion-affect'
  | 'sleep-autonomic';

export interface EvidenceEntry {
  id: string;
  title: string;
  traditionId: TraditionId | 'science';
  domain: EvidenceDomain;
  tier: EvidenceTier;
  tierLabel: string;
  classicalSource: string;
  modernFinding: string;
  stillExploring: string;
  mythDebunk: string;
  practicalProtocol: string;
  representativeStudy: string;
}

export const EVIDENCE_DOMAINS: Array<{ id: EvidenceDomain; label: string }> = [
  { id: 'breath-hrv', label: '慢呼吸与 HRV 共振' },
  { id: 'mindfulness-dmn', label: '止观正念与脑网络' },
  { id: 'movement-taiji', label: '太极·八段锦与瑜伽体式' },
  { id: 'compassion-affect', label: '慈心禅与情绪调节' },
  { id: 'sleep-autonomic', label: '睡眠·自主神经与节律' },
];

export const EVIDENCE_TIERS: Array<{ id: EvidenceTier; label: string; badgeVar: string }> = [
  { id: 'rct-meta', label: '临床 RCT / 荟萃分析', badgeVar: '--accent-jade' },
  { id: 'neuroimaging', label: 'fMRI / EEG 神经影像', badgeVar: '--accent-indigo' },
  { id: 'physiology', label: '自主神经与生理测量', badgeVar: '--accent-amber' },
  { id: 'classical-phenomenology', label: '古典体证·科学探索中', badgeVar: '--accent-lotus' },
];

export const EVIDENCE_ENTRIES: EvidenceEntry[] = [
  // =========================================================================
  // 1. 慢呼吸与 HRV 共振 (breath-hrv) — 4 项
  // =========================================================================
  {
    id: 'ev-breath-hrvb-meta',
    title: '慢速节律呼吸与 HRV 生物反馈对焦虑及压力的临床效应',
    traditionId: 'science',
    domain: 'breath-hrv',
    tier: 'rct-meta',
    tierLabel: '临床 RCT / 荟萃分析',
    classicalSource:
      '道家与瑜伽均以“绵绵若存、细匀长缓”的调息为入门之基，强调呼气舒缓以收摄心神。',
    modernFinding:
      '多项随机对照试验的荟萃分析表明，结合约每分钟 6 次慢速呼吸的心率变异性（HRV）生物反馈训练，在缓解自我报告的压力、焦虑症状及抑郁倾向方面呈现出中等至显著的正向效应，并可作为高血压与哮喘等慢病的温和辅助手段。',
    stillExploring:
      '不同个体在居家无设备条件下单独练慢呼吸与配合实时 HRV 仪器的长期效应差异，以及停练后益处可维持多久，仍需更长周期的随访对照试验。',
    mythDebunk:
      '慢呼吸不是“降压神药”或替代处方药物的疗法；它改善的是自主神经调节弹性与应激恢复速度，并不能单独治愈器质性心血管疾病。',
    practicalProtocol:
      '每日 1 至 2 次，每次 10 分钟，采用吸气 4 秒、呼气 6 秒（约 6 次/分）的温和腹式呼吸，以轻松不憋气为度。',
    representativeStudy:
      'Lehrer, P. et al. (2020). Heart rate variability biofeedback improves emotional and physical health and performance: A systematic review and meta-analysis. Applied Psychophysiology and Biofeedback.',
  },
  {
    id: 'ev-breath-lc-arousal',
    title: '呼吸节律与脑干蓝斑核警觉回路的神经耦联',
    traditionId: 'science',
    domain: 'breath-hrv',
    tier: 'neuroimaging',
    tierLabel: 'fMRI / EEG 神经影像',
    classicalSource:
      '佛家《安般守意经》与道家调息论皆观察到：气息粗急则念头纷乱，气息沉细则觉知澄静。',
    modernFinding:
      '动物神经回路研究发现，脑干前包钦格复合体中控制呼吸节奏的神经元群直接投射至去甲肾上腺素中枢蓝斑核；人体瞳孔与注意力实验亦观察到，呼吸相位与蓝斑核警觉水平及注意专注稳定性存在同步节律耦联。',
    stillExploring:
      '哺乳动物光遗传学结论不能直接等同于人类主观“入定”体验；人类活体脑干微小核团的高精度动态 fMRI 证据仍处于快速积累阶段。',
    mythDebunk:
      '不能据此断言“呼吸决定一切意识状态”或刻意追求极度屏息；过度憋气反而可能诱发高碳酸血症惊恐反应与头晕。',
    practicalProtocol:
      '感到心神浮躁时，先做 3 至 5 轮轻缓鼻吸、长呼气（不强制屏息），把注意力稳稳落回鼻端气流的冷暖变化。',
    representativeStudy:
      'Yackle, K. et al. (2017), Science；Melnychuk, M. C. et al. (2018), Coupling of respiration and attention via the locus coeruleus, Psychophysiology.',
  },
  {
    id: 'ev-breath-rsa-resonance',
    title: '0.1Hz 心肺共振与呼吸性窦性心律不齐（RSA）',
    traditionId: 'daoism',
    domain: 'breath-hrv',
    tier: 'physiology',
    tierLabel: '自主神经与生理测量',
    classicalSource:
      '《庄子·大宗师》提出“真人之息以踵”，道家内功讲究调息深长绵密，使呼吸与心搏趋于安和。',
    modernFinding:
      '生理测量显示，当呼吸频率放缓至约每分钟 4.5 至 6.5 次（周期约 10 秒，即 0.1Hz）时，呼吸驱动的迷走神经活动与血压压力感受器反射（Baroreflex）产生同相共振，HRV 振幅与呼吸性窦性心律不齐（RSA）达到个体峰值。',
    stillExploring:
      '每个人精确的共振频率受肺活量、身高与自主神经基线影响，在 4.5 至 7 次/分之间略有差异；静息与轻运动时的最优呼吸比值也需进一步量化。',
    mythDebunk:
      '共振呼吸并不代表“呼吸越慢越好”。低于每分钟 4 次若伴随憋闷、胸压或头胀，反而会激活交感警觉并降低舒适度。',
    practicalProtocol:
      '端坐或仰卧，在 4-6、5-5 或 4.5-5.5 秒吸呼组合中挑选最省力的一档，连续练习 5 分钟，观察心口是否逐步松弛。',
    representativeStudy:
      'Lehrer, P. M. & Gevirtz, R. (2014). Heart rate variability biofeedback: how and why does it work? Frontiers in Psychology.',
  },
  {
    id: 'ev-breath-dantian-interoception',
    title: '意守丹田、腹部温热感与内感受觉知假说',
    traditionId: 'daoism',
    domain: 'breath-hrv',
    tier: 'classical-phenomenology',
    tierLabel: '古典体证·科学探索中',
    classicalSource:
      '道家丹法常以“意守下丹田”“似守非守”描绘小腹渐生暖意、周身沉静的主观内景体验。',
    modernFinding:
      '现代神经科学将个体对心跳、呼吸、内脏温热的觉察统称为内感受（Interoception），并证实前脑岛皮层是整合这些身体信号的核心枢纽；慢腹式呼吸伴随副交感兴奋与内脏微循环舒张，可使注意力更易捕捉腹部细微的温度与起伏。',
    stillExploring:
      '丹田温热感究竟有多少源自局部血流温度真实变化，有多少源自注意聚焦引起的体感增益与预期效应，目前缺乏高分辨率局部热成像与对照实验定论。',
    mythDebunk:
      '所谓“气聚丹田”并非腹部真的存在一颗发光发热的能量球；它是腹肌放松、膈肌下沉、内脏神经信号放大与专注觉察叠加后的身心体验。',
    practicalProtocol:
      '双手虚叠轻放脐下三指处，吸气时感受手掌自然随腹部微起，呼气时温和回落，不去硬逼发热或刻意用力鼓腹。',
    representativeStudy:
      'Craig, A. D. (2009). How do you feel — now? The anterior insula and human awareness. Nature Reviews Neuroscience.',
  },

  // =========================================================================
  // 2. 止观正念与脑网络 (mindfulness-dmn) — 4 项
  // =========================================================================
  {
    id: 'ev-mind-mbsr-meta',
    title: '正念减压（MBSR）对焦虑、抑郁与慢性痛的临床循证',
    traditionId: 'buddhism',
    domain: 'mindfulness-dmn',
    tier: 'rct-meta',
    tierLabel: '临床 RCT / 荟萃分析',
    classicalSource:
      '源自原始佛教《念处经》的身、受、心、法四念处观照法，经现代临床医学去宗教化后发展为 MBSR 与 MBCT 课程。',
    modernFinding:
      '权威医学综述纳入数十项随机对照试验后认为，为期 8 周的结构化正念课程在改善焦虑、抑郁症状与慢性疼痛困扰方面具有中等程度证据支持，其效果量与认知行为疗法等常见非药物心理干预大体可比。',
    stillExploring:
      '正念干预对失眠、物质依赖或注意力缺陷的差异化疗效，以及“冥想不良反应”（如少数人在高强度闭关中出现的解离或情绪反扑）的筛选机制仍需完善。',
    mythDebunk:
      '正念不是包治百病的万能药。面对重度抑郁发作、双相障碍或急性创伤，不应单靠冥想硬扛，而需在专业医师指导下结合临床治疗。',
    practicalProtocol:
      '每周固定 5 天，每天练习 10 至 20 分钟呼吸觉知或身体扫描；遇到强烈情绪时，先标注“焦虑来了”，不评判也不过度追问。',
    representativeStudy:
      'Goyal, M. et al. (2014). Meditation programs for psychological stress and well-being: a systematic review and meta-analysis. JAMA Internal Medicine.',
  },
  {
    id: 'ev-mind-dmn-fmri',
    title: '止观练习与默认模式网络（DMN）反刍活动下调',
    traditionId: 'buddhism',
    domain: 'mindfulness-dmn',
    tier: 'neuroimaging',
    tierLabel: 'fMRI / EEG 神经影像',
    classicalSource:
      '汉传天台《修习止观坐禅法要》讲求“系缘止心”，以觉察散乱妄念、断除自我叙事攀缘为核心功夫。',
    modernFinding:
      '功能磁共振（fMRI）对照研究显示，资深禅修者在执行专注呼吸、慈心禅或开放觉知时，默认模式网络（尤其是内侧前额叶与后扣带回皮层）的活动明显低于对照人群，且与负责认知控制的脑区呈现出更紧密的功能连接。',
    stillExploring:
      '多数脑影像研究仍属横断面比较，尚难以完全剥离“长期修习带来的大脑改变”与“天生更倾向静修人群的既有差异”；短周期新手纵向 fMRI 效应量相对温和。',
    mythDebunk:
      '正念不是“把大脑清空成零念头”。大脑持续产生想法是正常功能，止观练的是更快发现走神、并温和将注意力带回当下的切换能力。',
    practicalProtocol:
      '坐姿专注呼吸时，一旦察觉陷入回忆或担忧，在心里轻点“想”，随即放下叙事重回一呼一吸，每次拉回本身就是一次神经训练。',
    representativeStudy:
      'Brewer, J. A. et al. (2011). Meditation experience is associated with differences in default mode network activity and connectivity. PNAS.',
  },
  {
    id: 'ev-mind-attentional-blink',
    title: '密集止观训练对注意资源分配与 EEG 波形的调节',
    traditionId: 'buddhism',
    domain: 'mindfulness-dmn',
    tier: 'physiology',
    tierLabel: '自主神经与生理测量',
    classicalSource:
      '《瑜伽师地论》以“九住心”刻画注意由散乱渐趋清明、安住与调柔的逐级训练过程。',
    modernFinding:
      '采用脑电事件相关电位（P3b）测量的纵向实验发现，经过 3 个月密集内观禅修训练的受试者，在快速连续视觉任务中的“注意瞬脱”明显缩短，显示大脑对有限注意资源的分配更加经济、不再过度黏着于首个刺激。',
    stillExploring:
      '日常通勤族每天 10 至 15 分钟的碎片化正念练习，能否复现密集闭关级别的注意资源优化，目前相关生理指标证据仍较为有限。',
    mythDebunk:
      '提高专注度并不等于拥有“过目不忘”或超常感知能力；它反映的是降低无关思绪消耗后更稳健的工作记忆与觉察效率。',
    practicalProtocol:
      '工作切换间隙做 3 分钟“听觉锚定”：闭目只听环境中最细微的持续声音，一旦被念头抢走注意即刻轻柔回听。',
    representativeStudy:
      'Slagter, H. A. et al. (2007). Mental training affects distribution of limited brain resources. PLoS Biology.',
  },
  {
    id: 'ev-mind-nondual-phenomenology',
    title: '“能所双忘”“慎独观照”与非二元觉知的现象学探索',
    traditionId: 'confucianism',
    domain: 'mindfulness-dmn',
    tier: 'classical-phenomenology',
    tierLabel: '古典体证·科学探索中',
    classicalSource:
      '《中庸》倡导“慎独”反身自察，王阳明讲“良知常觉”，禅宗与密教亦有“能所双泯、如镜照物”的深层体证记载。',
    modernFinding:
      '近年认知神经科学提出“非二元觉知（Nondual Awareness）”研究框架，尝试通过第一人称现象学访谈与 fMRI 同步采样，考察资深修习者在消融“观察者与被观察对象”边界时，内外网络拮抗关系的变化模式。',
    stillExploring:
      '这类高度主观的状态很难用统一量表客观校准，样本量普遍极小（多为个案或十余人），距建立可重复的临床与脑科学标准仍相当遥远。',
    mythDebunk:
      '切忌将日常偶发的发呆、倦怠或情绪麻木误认为“证得空性”或“能所双忘”；古典传统均强调清醒明觉与伦理践履缺一不可。',
    practicalProtocol:
      '初学者宜先稳固呼吸与身体觉知；日常可在起心动念的瞬间反问一句“此刻是谁在生这念烦躁？”，体会退后半步的清明余地。',
    representativeStudy:
      'Josipovic, Z. (2014). Neural correlates of nondual awareness in meditation. Annals of the New York Academy of Sciences.',
  },

  // =========================================================================
  // 3. 太极·八段锦与瑜伽体式 (movement-taiji) — 4 项
  // =========================================================================
  {
    id: 'ev-move-taiji-falls',
    title: '太极拳对中老年人跌倒预防与平衡功能的临床验证',
    traditionId: 'daoism',
    domain: 'movement-taiji',
    tier: 'rct-meta',
    tierLabel: '临床 RCT / 荟萃分析',
    classicalSource:
      '太极拳经典强调“立身中正、虚实分明、松沉稳固”，将重心转移与呼吸节律融为慢速全身协调训练。',
    modernFinding:
      '大型随机对照试验与系统综述证实，规律练习太极拳能显著降低社区老年人（及部分平衡功能下降群体）的跌倒发生率，并在下肢肌力、单腿站立平衡及膝骨关节疼痛管理上表现出稳定且安全性较高的临床收益。',
    stillExploring:
      '不同太极流派（如杨氏、陈氏、简化 24 式）及与常规抗阻力量训练的剂量配比优化，仍需更多多中心头对头试验加以明确。',
    mythDebunk:
      '太极对下肢稳定与防跌倒有效，但不能替代高强度抗阻训练对重度肌少症与骨密度提升的针对性刺激，也非“打太极就能百病不生”。',
    practicalProtocol:
      '每周练习 3 次、每次 30 至 45 分钟，专注慢速重心转移与屈膝不超脚尖的稳定姿态；初学者可扶墙练习分脚与虚步。',
    representativeStudy:
      'Li, F. et al. (2018). Effectiveness of a therapeutic Tai Ji Quan intervention vs a multimodal exercise intervention to prevent falls among older adults. JAMA Internal Medicine.',
  },
  {
    id: 'ev-move-yoga-brain',
    title: '规律瑜伽身心练习与海马体及前额叶脑健康的关联',
    traditionId: 'yoga',
    domain: 'movement-taiji',
    tier: 'neuroimaging',
    tierLabel: 'fMRI / EEG 神经影像',
    classicalSource:
      '帕坦伽利《瑜伽经》以八支法统筹道德约束、体式（Asana）、调息（Pranayama）与静虑（Dhyana），强调身稳则心安。',
    modernFinding:
      '多项结构与功能神经影像研究的系统综述提示，长期瑜伽练习者在海马体、前额叶皮层、杏仁核及默认模式网络等与记忆、情绪调控相关的脑区，呈现出较积极的灰质体积与功能连接特征，且在工作记忆任务中表现更稳健。',
    stillExploring:
      '现有影像文献样本规模普遍偏小，且混杂了有氧运动、拉伸放松与冥想成分，尚无法精确拆分各单一支分对脑结构变化的独立贡献。',
    mythDebunk:
      '瑜伽的核心收益不在于挑战高难度折体或追求极端柔韧；过度拉伤腰椎与韧带不仅无益于养心，反而带来慢性运动损伤。',
    practicalProtocol:
      '将体式视作“动态观身”：每周 2 至 3 次温和序列，每处拉伸停留在 6 分张力区间，配合均匀鼻息而非憋气发力。',
    representativeStudy:
      'Gothe, N. P. et al. (2019). Yoga effects on brain health: A systematic review of the current literature. Brain Plasticity.',
  },
  {
    id: 'ev-move-baduanjin-bp',
    title: '八段锦导引对心肺耐力、血压及自主神经指标的影响',
    traditionId: 'daoism',
    domain: 'movement-taiji',
    tier: 'physiology',
    tierLabel: '自主神经与生理测量',
    classicalSource:
      '宋代《道枢》已载八段导引雏形，历代歌诀讲究“调理脾胃须单举、双手托天理三焦”，寓伸展吐纳于八式起落之中。',
    modernFinding:
      '针对中老年及久坐人群的生理指标荟萃研究发现，坚持 8 至 12 周以上八段锦锻炼，与收缩压/舒张压的温和下降、6 分钟步行距离提升以及静息心率变异性（HRV）轻度改善相关，且依从性普遍较高。',
    stillExploring:
      '关于八段锦各单式动作是否真能特异性“对应改善某一脏腑生化指标”，目前缺乏现代解剖生理层面的直接靶向证据。',
    mythDebunk:
      '“调理三焦”“摇头摆尾去心火”属传统功能意象表达，不宜机械解读为物理上疏通了某条管道或可直接替代降压药物治疗。',
    practicalProtocol:
      '每日晨起或午后练完一套完整八段锦（约 12 至 15 分钟），保持动作圆活连贯、吸起呼落，练至微暖微汗即止。',
    representativeStudy:
      'Zou, L. et al. (2017). Effects of Baduanjin mind-body exercise on health outcomes in older adults: A systematic review and meta-analysis. Evidence-Based Complementary and Alternative Medicine.',
  },
  {
    id: 'ev-move-qi-fascia',
    title: '站桩“气感、松沉”体验与本体感觉-筋膜力学假说',
    traditionId: 'daoism',
    domain: 'movement-taiji',
    tier: 'classical-phenomenology',
    tierLabel: '古典体证·科学探索中',
    classicalSource:
      '《黄帝内经》重视导引按跷，传统站桩拳论以“松而不懈、用意不用力、气血贯注指梢”描摹久立后的温热、酸麻与胀满感。',
    modernFinding:
      '现代生物力学与神经生理学提出假说：低强度等长收缩（微屈静桩）结合高度放松的全身张力重分配，会激活筋膜与肌梭内大量慢适应机械感受器，配合末梢血管舒张与专注觉察，从而产生清晰的温热、发胀与整体连通体感。',
    stillExploring:
      '“得气感”与经络循行、筋膜张力网络传导之间的精确映射关系尚未形成学界共识，仍需结合超声弹性成像与微循环监测深入验证。',
    mythDebunk:
      '麻热胀感既不是“神秘电流”也非打通了某种超自然通道；若膝关节刺痛或腿部剧烈麻木无力，说明力线不正或负荷过大，应立即收势。',
    practicalProtocol:
      '双脚与肩同宽，微屈膝而不超过脚尖，百会虚顶、沉肩坠肘、抱球虚腋；初学者每日 5 分钟起，重在全身多余紧绷的逐一卸除。',
    representativeStudy:
      'Langevin, H. M. (2006). Connective tissue: a body-wide signaling network? Medical Hypotheses.',
  },

  // =========================================================================
  // 4. 慈心禅与情绪调节 (compassion-affect) — 4 项
  // =========================================================================
  {
    id: 'ev-comp-metta-meta',
    title: '慈心禅（Metta）对积极情绪与压力反应的荟萃评估',
    traditionId: 'buddhism',
    domain: 'compassion-affect',
    tier: 'rct-meta',
    tierLabel: '临床 RCT / 荟萃分析',
    classicalSource:
      '巴利文《慈经》（Karaniya Metta Sutta）教导行者如母护独子般，由己及人培养无分别的善意祝愿。',
    modernFinding:
      '涵盖 22 项随机对照研究的荟萃分析表明，以慈心与善意祝愿为核心的冥想训练，相比等待名单对照组在改善抑郁情绪、增强正念水平、自我慈悲及日常积极情绪方面呈现出小至中等程度的正向效应。',
    stillExploring:
      '与主动对照组（如普通放松训练或运动课程）比较时，效应量差异有所收窄；慈心训练对严重社交焦虑或长期自责人群的最佳疗程尚待细化。',
    mythDebunk:
      '慈心禅不是强行压抑愤怒或“盲目讨好他人”。它是在认清自身边界的前提下，软化过度敌意与自我攻击，并不要求纵容伤害。',
    practicalProtocol:
      '每次 8 分钟，依次对自己、一位感恩的亲友、一位陌生人默念四句祝福：“愿你平安，愿你健康，愿你安详，愿你免于苦痛。”',
    representativeStudy:
      'Galante, J. et al. (2014). Effect of kindness-based meditation on health and well-being: A systematic review and meta-analysis. Journal of Consulting and Clinical Psychology.',
  },
  {
    id: 'ev-comp-empathy-fmri',
    title: '慈悲训练与“共情痛楚”在脑网络上的功能区分',
    traditionId: 'buddhism',
    domain: 'compassion-affect',
    tier: 'neuroimaging',
    tierLabel: 'fMRI / EEG 神经影像',
    classicalSource:
      '《大智度论》辨析凡夫“爱见大悲”易生忧恼，而有定慧根基的慈悲心则温和稳固、不致反噬自身。',
    modernFinding:
      '纵向 fMRI 训练研究发现，单纯感受他人痛苦的“共情痛楚”训练会显著激活与负性情绪和痛觉相关的前脑岛与前中扣带回，容易导致耗竭；随后的慈悲训练则激活内侧眶额皮层、腹侧纹状体等与亲和感及情绪韧性相关的奖赏回路。',
    stillExploring:
      '现实中照护者与助人工作者如何在极端高压下即时从“共情耗竭”切换至“慈悲在场”，仍需更多生态瞬时评估（EMA）与实战跟踪研究。',
    mythDebunk:
      '高敏感、容易陪别人一起崩溃并非更高等的慈悲；真正的善意既看得见他人困境，也能稳住自己的神经系统不致一起沉没。',
    practicalProtocol:
      '面对他人坏情绪而感到胸闷时，先呼一口长气稳住自己，默念“你的痛苦我看见了，愿你有力量安度”，把“替他受苦”改为“陪他稳住”。',
    representativeStudy:
      'Klimecki, O. M. et al. (2014). Differential pattern of functional brain plasticity after compassion and empathy training. Social Cognitive and Affective Neuroscience.',
  },
  {
    id: 'ev-comp-vagal-spiral',
    title: '善意联结、积极情绪与心脏迷走神经张力的正向螺旋',
    traditionId: 'confucianism',
    domain: 'compassion-affect',
    tier: 'physiology',
    tierLabel: '自主神经与生理测量',
    classicalSource:
      '儒家讲“仁者浑然与物同体”，张载《西铭》言“民胞物与”，把对他人的温情关切视为身心安和的根本滋养。',
    modernFinding:
      '为期数周的随机纵向实验测得，练习慈心禅带来的微幅积极情绪积累，通过提升主观社会联结感，间接推动了静息心脏迷走神经张力（以高频 HRV 指标衡量）的稳步上升，形成情绪与生理互相滋养的正向螺旋。',
    stillExploring:
      '个体依恋风格与原生家庭安全感如何调节这种社会联结-迷走神经通路，目前不同文化样本间的跨地域复现研究仍在推进。',
    mythDebunk:
      '“内心有爱”不会立刻改写基因或免疫指标；它是通过长期减少人际防卫、舒缓慢性应激激素负荷，渐进地改善生理恢复指标。',
    practicalProtocol:
      '每天留出 3 分钟，在安静中具体回忆一个曾对你释放善意的微小时刻（一次递水、一句安慰），细细体会胸口放松的感觉。',
    representativeStudy:
      'Kok, B. E. et al. (2013). How positive emotions build physical health: Perceived positive social connections account for the upward spiral between positive emotions and vagal tone. Psychological Science.',
  },
  {
    id: 'ev-comp-equanimity-phenomenology',
    title: '“舍心”“虚室生白”与情绪平稳度（Equanimity）',
    traditionId: 'daoism',
    domain: 'compassion-affect',
    tier: 'classical-phenomenology',
    tierLabel: '古典体证·科学探索中',
    classicalSource:
      '《庄子·人间世》言“虚室生白”，佛家以“舍”列为四无量心之终，儒家强调喜怒哀乐“未发之中”与“发而皆中节”。',
    modernFinding:
      '冥想研究界近年提出将“平等心/平稳度（Equanimity）”作为核心心理学构念——即面对愉悦、不适与中性刺激时，不急于抓握也不剧烈抗拒的开放态度，并开始探索其与情绪恢复斜率、自主神经灵活性的关联。',
    stillExploring:
      '目前仍缺乏公认的客观生物标志物来区分“健康的平稳心”与“情绪压抑或冷漠疏离”，相关测量高度依赖多维自陈问卷与行为实验配合。',
    mythDebunk:
      '平稳心绝非无情、冷血或躺平麻木。恰恰相反，它是在完整感受喜怒哀乐的同时，减少无谓的二次评判与内耗，保留行动的清醒空间。',
    practicalProtocol:
      '遇到小挫折时，停顿 6 秒不急着归咎或自责，在心里如实命名：“这是一件令人失望的事，但它不等于全部的我。”',
    representativeStudy:
      'Desbordes, G. et al. (2015). Moving beyond mindfulness: Defining equanimity as an outcome measure in meditation and contemplative research. Mindfulness.',
  },

  // =========================================================================
  // 5. 睡眠·自主神经与节律 (sleep-autonomic) — 4 项
  // =========================================================================
  {
    id: 'ev-sleep-mindfulness-rct',
    title: '正念冥想对成人睡眠质量改善的随机对照荟萃分析',
    traditionId: 'science',
    domain: 'sleep-autonomic',
    tier: 'rct-meta',
    tierLabel: '临床 RCT / 荟萃分析',
    classicalSource:
      '古人睡诀常言“先睡心，后睡眼”，强调睡前收摄外散念虑，令心神安静回归卧榻。',
    modernFinding:
      '汇总 18 项随机对照试验的系统综述表明，相比非特异性主动对照（如健康科普或睡眠卫生讲座），正念冥想干预能够显著改善成人的主观睡眠质量指标，减少睡前过度警觉与思绪反刍。',
    stillExploring:
      '与慢性失眠一线金标准疗法——失眠认知行为疗法（CBT-I）相比，单纯正念冥想对缩短入睡时间及提高客观多导睡眠图指标的效果通常较温和，两者联用策略仍在评估中。',
    mythDebunk:
      '睡前冥想的目标是“允许身体休息”，而不是“强迫自己 5 分钟内睡着”。带着考核心态做冥想，反而更容易激发清醒警觉。',
    practicalProtocol:
      '睡前 20 分钟调暗灯光远离屏幕，在床上做 7 至 10 分钟温和身体扫描或数息，告诉自己：“即使未立刻入睡，安静躺着也是深度休息。”',
    representativeStudy:
      'Rusch, H. L. et al. (2019). The effect of mindfulness meditation on sleep quality: a systematic review and meta-analysis of randomized controlled trials. Annals of the New York Academy of Sciences.',
  },
  {
    id: 'ev-sleep-yoga-nidra-eeg',
    title: '瑜伽休息术（Yoga Nidra）与深层放松的脑电特征',
    traditionId: 'yoga',
    domain: 'sleep-autonomic',
    tier: 'neuroimaging',
    tierLabel: 'fMRI / EEG 神经影像',
    classicalSource:
      '瑜伽传统以 Yoga Nidra 称“觉知之眠”，主张在仰卧不动、逐处扫视身体之时，保持温和清醒而令神经系统全面松解。',
    modernFinding:
      '早期 PET 影像研究观察到瑜伽休息术状态下纹状体多巴胺释放的变化；近年的多导睡眠图与脑电研究亦发现，初学者连续练习该音频引导数周后，主观睡眠质量改善，放松期呈现出更明显的 α 与 θ 波活动特征。',
    stillExploring:
      '“20 分钟瑜伽休息术等于 4 小时深度睡眠”的流行说法尚缺乏严谨的对照实验与代谢清除证据支持，不可简单按小时等量折算。',
    mythDebunk:
      '它不能长期替代夜间正常的 7 至 8 小时生物睡眠周期；它更适合作为午间神经降噪、缓解睡眠债务困扰与辅助入睡的恢复工具。',
    practicalProtocol:
      '午后或晚间仰卧，跟随温和音频逐部位放松脚趾、小腿、腹部、下颌与眉心；结束后先动动手指脚趾再缓缓侧身坐起。',
    representativeStudy:
      'Datta, K. et al. (2023), PLoS ONE；Kjaer, T. W. et al. (2002), Increased dopamine tone during meditation-induced change of consciousness, Cognitive Brain Research.',
  },
  {
    id: 'ev-sleep-paced-breathing-hrv',
    title: '睡前慢速调息对夜间副交感神经恢复与入睡潜伏期的效应',
    traditionId: 'daoism',
    domain: 'sleep-autonomic',
    tier: 'physiology',
    tierLabel: '自主神经与生理测量',
    classicalSource:
      '道家卧功《希夷睡法》与养生家均强调卧后须先“息气归根”，以细缓长呼卸去白日浮火与紧张。',
    modernFinding:
      '多项以睡眠多导图及心电监测开展的生理实验证实，睡前执行 15 至 20 分钟节奏慢呼吸（约每分钟 6 次，呼气略长于吸气），可显著提升睡前与入睡初期的迷走神经活性指标（HF-HRV / RMSSD），降低静息心率并缩短入睡潜伏期。',
    stillExploring:
      '对伴有重度睡眠呼吸暂停综合征（OSA）的人群，睡前慢呼吸不能替代气道评估与呼吸机治疗；最佳呼吸时长比在老年人群中的耐受度仍需细分。',
    mythDebunk:
      '4-7-8 呼吸并非人人皆宜。若长屏气 7 秒令你感到胸闷心跳加快，反而违背副交感降噪初衷，可直接改用无屏气的 4-6 慢呼法。',
    practicalProtocol:
      '关灯躺好后，采用轻柔鼻吸 4 秒、缓慢呼气 6 至 7 秒的节奏，连续 12 至 16 轮，不追求极度深吸，只把呼气放得松而细。',
    representativeStudy:
      'Tsai, H. J. et al. (2015). Efficacy of paced breathing for insomnia: Enhances vagal activity and improves sleep quality. Psychophysiology.',
  },
  {
    id: 'ev-sleep-ziwu-circadian',
    title: '“子午觉”养生传统与现代昼夜节律生物学对话',
    traditionId: 'daoism',
    domain: 'sleep-autonomic',
    tier: 'classical-phenomenology',
    tierLabel: '古典体证·科学探索中',
    classicalSource:
      '《黄帝内经·灵枢》描述卫气随昼夜运行于体表与五脏；后世医家与道家养生家据此形成“子时大睡、午时小憩”的子午觉习惯。',
    modernFinding:
      '现代分子昼夜节律研究（获 2017 年诺贝尔奖）证实，人体视交叉上核主时钟及肝脏、心脏等外周组织均受控于约 24 小时周期的基因转录振荡；顺应明暗节律规律就寝以及午间 15 至 25 分钟短休，确与代谢健康和午后警觉恢复高度吻合。',
    stillExploring:
      '古典“十二时辰每一脏腑严格独占两小时值班”的精准钟点映射，目前缺乏现代器官生理与药代动力学层面的严密实证，不宜教条化套用。',
    mythDebunk:
      '并非必须赶在“23:00 零秒准时睡着”，否则就会损伤肝胆。真正关键的是长期稳定的作息锚点、充足的总睡眠时长与早晨自然光照节律。',
    practicalProtocol:
      '尽量保持固定起床时间并在晨起后接触 10 至 20 分钟自然光；午后小憩控制在 15 至 25 分钟，避免过长打乱夜间深睡驱动。',
    representativeStudy:
      'Patke, A., Young, M. W., & Axelrod, S. (2020). Molecular mechanisms and physiological importance of circadian rhythms. Nature Reviews Molecular Cell Biology.',
  },
];

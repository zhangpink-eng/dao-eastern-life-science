// 五音雅乐、动功导引与禅意美学解码数据

export type FiveToneId = 'gong' | 'shang' | 'jue' | 'zhi' | 'yu';

export interface FiveToneInfo {
  id: FiveToneId;
  name: string;
  solfege: string;
  freqHz: number;
  element: '土' | '金' | '木' | '火' | '水';
  organ: string;
  emotionBalance: string;
  accentVar: string;
  classicalNote: string;
  acousticScience: string;
  listeningTip: string;
}

export interface ResonanceMelody {
  id: string;
  title: string;
  subtitle: string;
  toneFocus: FiveToneId;
  style: 'guqin' | 'chant' | 'bowl';
  mood: string;
  notes: Array<{ freq: number; duration: number; delay: number; gain?: number }>;
  annotation: string;
}

export interface MovementStep {
  step: number;
  title: string;
  breath: '吸气' | '呼气' | '自然呼吸' | '微屏';
  postureCue: string;
  focusPoint: string;
}

export interface MovementPractice {
  id: string;
  name: string;
  traditionLabel: string;
  traditionId: 'daoism' | 'yoga' | 'buddhism' | 'confucianism';
  subtitle: string;
  svgPoseKey:
    | 'hold-sky'
    | 'draw-bow'
    | 'separate-heaven'
    | 'shake-head'
    | 'taiji-standing'
    | 'sun-salutation';
  durationHint: string;
  meridianOrChakra: string;
  physiologyMechanism: string;
  caution: string;
  steps: MovementStep[];
}

export interface AestheticLayer {
  id: string;
  label: string;
  description: string;
  highlightKey: string;
}

export interface AestheticPiece {
  id: string;
  title: string;
  subtitle: string;
  category: '山水留白' | '枯山水' | '曼荼罗' | '禅诗观照';
  traditionId: 'buddhism' | 'daoism' | 'confucianism' | 'yoga';
  svgSceneKey: 'landscape-void' | 'karesansui' | 'mandala' | 'zen-poem';
  quote: string;
  quoteAuthor: string;
  overview: string;
  layers: AestheticLayer[];
  mindfulnessExercise: string;
}

export const FIVE_TONES: FiveToneInfo[] = [
  {
    id: 'gong',
    name: '宫',
    solfege: 'Do (C4)',
    freqHz: 261.63,
    element: '土',
    organ: '脾',
    emotionBalance: '安思定中，化解思虑过重与胃脘紧绷',
    accentVar: '--accent-amber',
    classicalNote:
      '《黄帝内经》谓脾在音为宫，其声厚重宽广、中正平和，如大地承物，统摄其余四音而归于安定。',
    acousticScience:
      '261.63Hz 及其低八度基频（130.81Hz）在胸腔与上腹部易形成温润共振感知，缓长包络可降低警觉网络唤起。',
    listeningTip: '轻合双目，把注意力落于脐上中脘，随长音感受腹部微微下沉。',
  },
  {
    id: 'shang',
    name: '商',
    solfege: 'Re (D4)',
    freqHz: 293.66,
    element: '金',
    organ: '肺',
    emotionBalance: '清肃收敛，疏解悲郁胸闷与浅短呼吸',
    accentVar: '--accent-lotus',
    classicalNote:
      '《礼记·乐记》称商音铿锵清越，配秋金之气与肺经，主肃降收敛，助人截断杂散、归于清明。',
    acousticScience:
      '293.66Hz 的泛音明晰度适中，配合延长呼气节奏听音，可辅助胸廓放松并提升呼吸性窦性心律不齐振幅。',
    listeningTip: '每听一记商音，顺势把呼气拉长至吸气的一点五倍，感受双肩自然垂落。',
  },
  {
    id: 'jue',
    name: '角',
    solfege: 'Mi (E4)',
    freqHz: 329.63,
    element: '木',
    organ: '肝',
    emotionBalance: '疏泄条达，柔化烦躁郁怒与胁肋僵紧',
    accentVar: '--accent-jade',
    classicalNote:
      '角音如春木破土，生发舒展，应东方木德与肝胆疏泄之性；音色清朗不燥，最宜晨间与郁滞之时聆听。',
    acousticScience:
      '329.63Hz 在大三度音程中带有开放愉悦感，听觉皮层对其反应偏向放松舒展，可缓解交感神经紧绷。',
    listeningTip: '聆听时意守两胁与眉心，微张下颌，像看春风拂过竹叶般不加抗拒。',
  },
  {
    id: 'zhi',
    name: '徵',
    solfege: 'Sol (G4)',
    freqHz: 392.0,
    element: '火',
    organ: '心',
    emotionBalance: '温通宣畅，振奋倦怠冷漠而不致亢奋',
    accentVar: '--accent-cinnabar',
    classicalNote:
      '徵音通夏火与心脉，古称“徵为事”，明亮欣畅而有节度；适度聆听可提振精神，过躁时则宜辅以羽音制约。',
    acousticScience:
      '392.00Hz 与宫音构成纯五度（3:2），在物理声学上谐波重叠度极高，大脑易于产生稳定且温暖的唤醒度提升。',
    listeningTip: '微提胸骨中段，保持嘴角轻柔放松，体会音符在胸前展开而不冲上头顶。',
  },
  {
    id: 'yu',
    name: '羽',
    solfege: 'La (A4)',
    freqHz: 440.0,
    element: '水',
    organ: '肾',
    emotionBalance: '润下澄明，抚平惊恐虚浮与夜间难眠',
    accentVar: '--accent-indigo',
    classicalNote:
      '羽音如冬水归藏，清柔澄澈，配北方肾水之精；古人夜坐常鼓羽调，使浮火下降、神归其舍。',
    acousticScience:
      '440.00Hz 的柔和正弦与衰减泛音搭配慢节奏休止，能减少听觉意外刺激，有助于睡前默认模式网络逐步降噪。',
    listeningTip: '适合夜间熄灯前聆听，想象声音像细雨沉入深潭，注意力自然落回后腰与脚底。',
  },
];

export const RESONANCE_MELODIES: ResonanceMelody[] = [
  {
    id: 'melody-guqin-five-tone',
    title: '古琴五音调',
    subtitle: '中正平淡，散按相济',
    toneFocus: 'jue',
    style: 'guqin',
    mood: '疏朗澄净',
    notes: [
      { freq: 130.81, duration: 3.4, delay: 0.0, gain: 0.16 },
      { freq: 261.63, duration: 2.2, delay: 0.2, gain: 0.18 },
      { freq: 293.66, duration: 1.8, delay: 1.9, gain: 0.16 },
      { freq: 329.63, duration: 2.8, delay: 3.2, gain: 0.2 },
      { freq: 392.0, duration: 2.1, delay: 5.2, gain: 0.17 },
      { freq: 329.63, duration: 2.0, delay: 6.7, gain: 0.15 },
      { freq: 293.66, duration: 2.4, delay: 8.1, gain: 0.14 },
      { freq: 196.0, duration: 3.2, delay: 9.8, gain: 0.15 },
      { freq: 261.63, duration: 3.6, delay: 10.6, gain: 0.18 },
    ],
    annotation:
      '取法五音正声，自宫入角，上行至徵，再逐级归宫。句间刻意保留余韵衰减，模仿古琴“指已离弦而韵未尽”的留白听感。',
  },
  {
    id: 'melody-chant-resonance',
    title: '梵呗共鸣',
    subtitle: '长吟低频，胸腔同振',
    toneFocus: 'zhi',
    style: 'chant',
    mood: '庄严定心',
    notes: [
      { freq: 130.81, duration: 4.5, delay: 0.0, gain: 0.2 },
      { freq: 196.0, duration: 4.2, delay: 0.35, gain: 0.16 },
      { freq: 261.63, duration: 3.6, delay: 0.8, gain: 0.1 },
      { freq: 146.83, duration: 3.8, delay: 4.2, gain: 0.18 },
      { freq: 220.0, duration: 3.6, delay: 4.5, gain: 0.14 },
      { freq: 130.81, duration: 5.0, delay: 7.8, gain: 0.22 },
      { freq: 196.0, duration: 4.8, delay: 8.1, gain: 0.16 },
      { freq: 392.0, duration: 4.2, delay: 8.6, gain: 0.08 },
    ],
    annotation:
      '模拟早晚课颂的持续低音与纯五度泛音叠置。建议配合低沉的鼻腔轻哼（蜂鸣呼吸），感受振动沿胸骨向全身扩散。',
  },
  {
    id: 'melody-yu-clearing',
    title: '清心羽调',
    subtitle: '如水归渊，润燥安神',
    toneFocus: 'yu',
    style: 'guqin',
    mood: '静谧入夜',
    notes: [
      { freq: 220.0, duration: 3.6, delay: 0.0, gain: 0.16 },
      { freq: 440.0, duration: 2.6, delay: 0.3, gain: 0.15 },
      { freq: 392.0, duration: 2.4, delay: 2.3, gain: 0.14 },
      { freq: 329.63, duration: 2.8, delay: 4.1, gain: 0.15 },
      { freq: 293.66, duration: 2.6, delay: 6.2, gain: 0.13 },
      { freq: 220.0, duration: 4.0, delay: 8.0, gain: 0.17 },
      { freq: 329.63, duration: 3.2, delay: 9.2, gain: 0.11 },
      { freq: 440.0, duration: 3.8, delay: 11.4, gain: 0.14 },
    ],
    annotation:
      '以羽音为主轴，下行旋律模拟水归深壑。适合晚间读经或静坐前播放，帮助白天浮躁的注意力沉降回身体。',
  },
  {
    id: 'melody-gong-spleen',
    title: '安脾宫调',
    subtitle: '磬音圆融，稳居中土',
    toneFocus: 'gong',
    style: 'bowl',
    mood: '温厚踏实',
    notes: [
      { freq: 130.81, duration: 4.8, delay: 0.0, gain: 0.2 },
      { freq: 261.63, duration: 4.2, delay: 0.05, gain: 0.15 },
      { freq: 329.63, duration: 3.6, delay: 3.0, gain: 0.12 },
      { freq: 261.63, duration: 4.4, delay: 4.6, gain: 0.16 },
      { freq: 196.0, duration: 4.6, delay: 7.4, gain: 0.17 },
      { freq: 293.66, duration: 3.2, delay: 8.6, gain: 0.1 },
      { freq: 130.81, duration: 5.2, delay: 10.6, gain: 0.2 },
      { freq: 261.63, duration: 4.8, delay: 10.65, gain: 0.15 },
    ],
    annotation:
      '以颂钵般长余韵的宫音反复落槌，辅以极轻的商、角、徵点缀。思虑打转或饭后久坐心慌时聆听，尤助收摄定中。',
  },
];

export const MOVEMENT_PRACTICES: MovementPractice[] = [
  {
    id: 'move-hold-sky',
    name: '双手托天理三焦',
    traditionLabel: '道家导引 · 八段锦第一式',
    traditionId: 'daoism',
    subtitle: '纵展脊柱与三焦气机，唤醒晨间生发之气',
    svgPoseKey: 'hold-sky',
    durationHint: '3–5 分钟（6–8 次循环）',
    meridianOrChakra: '手少阳三焦经、任督二脉',
    physiologyMechanism:
      '双臂上举联动胸椎伸展与膈肌牵拉，扩大肺活量并放松久坐短缩的前链筋膜，改善上半身静脉回流。',
    caution: '高血压或肩袖不适者可降低上举高度，不必强行踮脚，保持颈肩松沉勿耸肩。',
    steps: [
      {
        step: 1,
        title: '自然松立',
        breath: '自然呼吸',
        postureCue: '两脚与肩同宽，微屈膝松胯，双手十指轻交叉于小腹前，掌心朝上。',
        focusPoint: '脚底涌泉均匀承重，百会轻轻上领。',
      },
      {
        step: 2,
        title: '捧托上行',
        breath: '吸气',
        postureCue: '缓缓吸气，双手沿身体中线上托至胸前，外翻掌心向上继续推举过顶，肘微留弧度。',
        focusPoint: '感受胸腹节节拉开，呼吸沉入肋弓两侧。',
      },
      {
        step: 3,
        title: '微停撑天',
        breath: '微屏',
        postureCue: '掌心如托千钧轻撑，脚跟视情况微提，脊柱上下对拉 1–2 秒，目视前上方。',
        focusPoint: '体察头顶与脚跟之间的中正张力，而不憋红脸颊。',
      },
      {
        step: 4,
        title: '分落归元',
        breath: '呼气',
        postureCue: '脚跟先稳落，双手从体侧划大圆缓缓下落至腹前，松肩垂肘，呼净浊气。',
        focusPoint: '随呼气把注意力收回小腹丹田。',
      },
    ],
  },
  {
    id: 'move-draw-bow',
    name: '左右开弓似射雕',
    traditionLabel: '道家导引 · 八段锦第二式',
    traditionId: 'daoism',
    subtitle: '展胸理肺、疏利肝胆，释放郁积的胸胁紧绷',
    svgPoseKey: 'draw-bow',
    durationHint: '3–5 分钟（左右各 4–6 次）',
    meridianOrChakra: '手太阴肺经、足少阳胆经',
    physiologyMechanism:
      '马步沉胯与扩胸拉弓动作协同激活背阔肌与菱形肌，拮抗含胸圆肩体态，同时加深胸廓横向扩张。',
    caution: '膝盖有旧伤者改为高马步，确保膝尖方向与脚尖一致，切忌内扣。',
    steps: [
      {
        step: 1,
        title: '沉步搭腕',
        breath: '吸气',
        postureCue: '左脚横开一步成平稳马步，双手交叉于胸前，左臂在外，目视正前。',
        focusPoint: '尾闾微沉，胸腔宽舒不挺肚。',
      },
      {
        step: 2,
        title: '拉弓开胸',
        breath: '吸气',
        postureCue: '左手八字掌向左缓缓推出，右手握虚拳向右水平拉开如拉满弓，头向左转凝视指尖。',
        focusPoint: '体会两肩胛骨微收、腋下与胸大肌打开。',
      },
      {
        step: 3,
        title: '凝神定势',
        breath: '微屏',
        postureCue: '左右对拉保持 2 秒，眼神如远眺山脊，既专注又柔和不怒目。',
        focusPoint: '觉察胸中一口郁气被横向舒展。',
      },
      {
        step: 4,
        title: '收势换边',
        breath: '呼气',
        postureCue: '重心缓缓回正，双手化弧收回腹前并脚站立，随后换右开弓。',
        focusPoint: '呼气时把指尖残余紧绷尽数放下。',
      },
    ],
  },
  {
    id: 'move-separate-heaven',
    name: '调理脾胃须单举',
    traditionLabel: '道家导引 · 八段锦第三式',
    traditionId: 'daoism',
    subtitle: '上下对拉按摩中焦脾胃，改善久坐胀满与倦意',
    svgPoseKey: 'separate-heaven',
    durationHint: '3–4 分钟（左右各 4–6 次）',
    meridianOrChakra: '足太阴脾经、足阳明胃经',
    physiologyMechanism:
      '一臂上举一臂下按的不对称牵伸，可温和拉伸腹直肌、腰方肌与腹壁深层筋膜，促进肠胃蠕动与淋巴回流。',
    caution: '饱餐后一小时内宜减缓幅度或静坐替代；腰椎间盘急性期避免过度侧弯。',
    steps: [
      {
        step: 1,
        title: '松立蓄势',
        breath: '自然呼吸',
        postureCue: '两脚开立与肩同宽，双手自然捧于小腹前，肩松颌收。',
        focusPoint: '觉察胃脘区域是松软还是微微发硬。',
      },
      {
        step: 2,
        title: '上撑下按',
        breath: '吸气',
        postureCue: '左掌沿中线上托翻掌朝天，右掌同步向下按压于胯旁，掌根发微力。',
        focusPoint: '感受左右侧躯干与腹壁被柔和地上下拉开。',
      },
      {
        step: 3,
        title: '停驻中焦',
        breath: '微屏',
        postureCue: '顶峰停留 1–2 秒，头颈保持正中，不随手臂歪斜。',
        focusPoint: '把觉察轻柔停在脐上中脘的温热扩张感上。',
      },
      {
        step: 4,
        title: '落掌易手',
        breath: '呼气',
        postureCue: '左掌从体侧缓缓下落，右掌放松回腹前，呼气归中，再行右上左下。',
        focusPoint: '每一次落掌，体会脾胃区域随之松沉。',
      },
    ],
  },
  {
    id: 'move-shake-head',
    name: '摇头摆尾去心火',
    traditionLabel: '道家导引 · 八段锦第五式',
    traditionId: 'daoism',
    subtitle: '以腰胯为轴引火归元，疏解心烦亢奋与浅眠',
    svgPoseKey: 'shake-head',
    durationHint: '4–5 分钟（左右各 4–6 次）',
    meridianOrChakra: '手少阴心经、足少阴肾经',
    physiologyMechanism:
      '宽距下蹲配合躯干水平画弧摆动，刺激髋关节周围本体感受器并加速下肢血流分配，配合慢呼气有助于交感神经退火。',
    caution: '眩晕症患者放慢头部转动速度或仅做躯干平摆；避免腰部塌陷代偿。',
    steps: [
      {
        step: 1,
        title: '宽步扶膝',
        breath: '呼气',
        postureCue: '大马步下蹲，双手轻按大腿前侧近膝处，脊背伸直微前倾。',
        focusPoint: '双足稳稳抓地，感受大腿与臀部承托重心。',
      },
      {
        step: 2,
        title: '左倾俯转',
        breath: '呼气',
        postureCue: '上身先向右移，再低平俯身划弧摆向左方，头部随脊柱顺势轻摆而不急甩。',
        focusPoint: '意念如清凉之水从心口缓缓流向后腰肾府。',
      },
      {
        step: 3,
        title: '摆尾回正',
        breath: '吸气',
        postureCue: '臀部轻轻向右微摆牵引尾闾，上身从左侧缓缓直起回到正中。',
        focusPoint: '留意脊柱从尾骨到颈椎的柔韧连贯。',
      },
      {
        step: 4,
        title: '反方向循',
        breath: '呼气',
        postureCue: '依同样绵长节奏转向右侧摆动，结束后收步松腿，轻吐一口浊气。',
        focusPoint: '觉察头面是否降温、心胸是否开朗平稳。',
      },
    ],
  },
  {
    id: 'move-taiji-standing',
    name: '无极混元桩',
    traditionLabel: '儒道兼通 · 静立涵养桩',
    traditionId: 'confucianism',
    subtitle: '以松静中正之姿立定脚跟，在静止中训练定力与呼吸深度',
    svgPoseKey: 'taiji-standing',
    durationHint: '5–15 分钟（循序渐进）',
    meridianOrChakra: '任督中轴、足底涌泉与下丹田',
    physiologyMechanism:
      '等长微屈站立激活深层姿势肌群与前庭本体反馈，迫使表浅多余肌张力逐步卸除，稳定心率变异性并培育沉静清醒的警觉。',
    caution: '站立中若出现膝痛或明显头晕，立即起立缓步走动；忌僵硬咬牙或强求“气感”。',
    steps: [
      {
        step: 1,
        title: '脚下生根',
        breath: '自然呼吸',
        postureCue: '两脚平行与肩同宽，足趾轻抓地而不扣紧，重心落在前脚掌与足跟之间偏前处。',
        focusPoint: '想象足底如老树根须稳稳扎入温润泥土。',
      },
      {
        step: 2,
        title: '悬顶松胯',
        breath: '自然呼吸',
        postureCue: '百会轻轻向上虚领，下颌微收，尾闾自然垂落如坐高凳边缘，膝盖微屈不过脚尖。',
        focusPoint: '逐段扫描肩、肘、腰、膝，每觉察一处紧绷便随呼气松一分。',
      },
      {
        step: 3,
        title: '环抱如球',
        breath: '吸气',
        postureCue: '双手如环抱轻盈纸球置于胸腹之间，腋下留有虚空，十指自然微张微曲。',
        focusPoint: '不必用力撑臂，感受指尖微暖或掌心对向的细腻觉知。',
      },
      {
        step: 4,
        title: '静中收功',
        breath: '呼气',
        postureCue: '收功时先慢吸一气，双手顺势下按至腹前，揉搓双手轻抚面部与膝部，缓缓迈步。',
        focusPoint: '把这份中正安稳带回接下来的行走与工作。',
      },
    ],
  },
  {
    id: 'move-sun-salutation',
    name: '拜日式流导引',
    traditionLabel: '瑜伽传统 · 温和身息串连',
    traditionId: 'yoga',
    subtitle: '以呼吸牵引体式流动，唤醒脊柱弹性与全人专注',
    svgPoseKey: 'sun-salutation',
    durationHint: '5–8 分钟（3–5 轮温和循环）',
    meridianOrChakra: '中脉（Sushumna）、太阳神经丛（Manipura）',
    physiologyMechanism:
      '屈伸交替的节律性流动可提升关节滑液分泌、激活核心稳定性，并以“一息一动”将离散注意力锚定于动觉通道。',
    caution: '腰椎或手腕敏感者在前屈与下犬环节加大屈膝幅度，跳过大幅度后弯。',
    steps: [
      {
        step: 1,
        title: '山式合十',
        breath: '呼气',
        postureCue: '双足并拢或略开立稳，双手于胸前轻合，肩胛下沉，颈后舒展。',
        focusPoint: '定下此轮练习的意图：跟随呼吸，而非追求幅度。',
      },
      {
        step: 2,
        title: '展臂上举',
        breath: '吸气',
        postureCue: '随吸气双臂划弧举过头顶，胸骨轻柔提向天空，保持腰腹微收护腰。',
        focusPoint: '体验胸腔向前后左右三维打开。',
      },
      {
        step: 3,
        title: '屈膝前屈',
        breath: '呼气',
        postureCue: '从髋部折叠缓缓前屈，膝盖可柔和微屈，头颈完全放松垂向地面。',
        focusPoint: '像把肩颈背上的重担沿头顶滑落地面。',
      },
      {
        step: 4,
        title: '起立还元',
        breath: '吸气',
        postureCue: '踩稳双脚，借核心与臀腿力量逐节滚起脊柱，吸气展臂，呼气合十回胸前。',
        focusPoint: '静立一息，聆听心跳与呼吸自然平复。',
      },
    ],
  },
];

export const AESTHETIC_PIECES: AestheticPiece[] = [
  {
    id: 'art-landscape-void',
    title: '寒江留白',
    subtitle: '宋画山水中的“虚实相生”',
    category: '山水留白',
    traditionId: 'daoism',
    svgSceneKey: 'landscape-void',
    quote: '致虚极，守静笃。万物并作，吾以观复。',
    quoteAuthor: '老子 · 《道德经》第十六章',
    overview:
      '中国水墨山水从不急于填满画纸。一角山石、一叶孤舟之外，大面积未着笔墨的宣纸不是“没画完”，而是风、水、雾气与观者心境得以自由呼吸的容器。',
    layers: [
      {
        id: 'void-sky',
        label: '无墨之境（留白）',
        description:
          '大面积宣纸原色承托烟云江水，映照道家“无用之用”与“大象无形”。在心理体验上，空白减少了视觉信息过载，邀你放下追逐填满的焦虑。',
        highlightKey: 'sky',
      },
      {
        id: 'distant-peak',
        label: '淡墨远山（意象）',
        description:
          '寥寥数笔淡墨勾出层峦远影，不描一叶一石而气象万千。观照念头亦复如是：看清大致起伏，却不必钻进每一个琐碎细节纠缠。',
        highlightKey: 'mountain',
      },
      {
        id: 'lone-boat',
        label: '孤舟锚点（定处）',
        description:
          '浩渺烟波中唯有一叶轻舟作为视觉重心，如同浩繁思绪里的一口呼吸。它极小、极轻，却足以令整幅心境安然落定。',
        highlightKey: 'boat',
      },
    ],
    mindfulnessExercise:
      '凝视留白处 30 秒，把眼睛放柔而非死盯一点；体会当画面“什么也没有”时，你的大脑是否反而听见了更细微的安静。',
  },
  {
    id: 'art-karesansui',
    title: '一沙一界',
    subtitle: '枯山水庭园的“以简观空”',
    category: '枯山水',
    traditionId: 'buddhism',
    svgSceneKey: 'karesansui',
    quote: '应无所住，而生其心。',
    quoteAuthor: '《金刚经》',
    overview:
      '枯山水抽离了真实流动的溪水与繁花，仅凭耙理的白砂波纹与几块顽石，便折射出沧海岛屿与无常流转。这是将禅宗“去执”美学推向极致的视觉公案。',
    layers: [
      {
        id: 'sand-ripples',
        label: '砂纹涟漪（念流）',
        description:
          '平行而略带曲折的砂纹象征永不歇止的时间与念流，一旦遇石便自然绕行。情绪本如水纹，对抗只会搅浑它，绕行与观照自成节律。',
        highlightKey: 'ripples',
      },
      {
        id: 'zen-stones',
        label: '沉石磐坐（定锚）',
        description:
          '数块未加雕琢的苍石嵌入白砂，不对称却彼此呼应。它们如同内观时稳固的觉知本身：念波层层拍打，觉知如石不动。',
        highlightKey: 'stones',
      },
      {
        id: 'garden-edge',
        label: '庭框界限（止处）',
        description:
          '低矮木缘将有限沙庭与无穷虚空切分出来，提醒我们：专注不必逃离世界，在方寸书桌与日常一角即可立定道场。',
        highlightKey: 'border',
      },
    ],
    mindfulnessExercise:
      '用指尖在桌面缓缓划出三道平行线，吸气时划左半段，呼气时划右半段；想象每一次呼吸都在替纷乱的心绪重新耙平砂面。',
  },
  {
    id: 'art-mandala',
    title: '莲华轮坛',
    subtitle: '几何曼荼罗的“由外归中”',
    category: '曼荼罗',
    traditionId: 'yoga',
    svgSceneKey: 'mandala',
    quote: '制感向内，心意如无风之灯，湛然不摇。',
    quoteAuthor: '帕坦伽利 · 《瑜伽经》意涵',
    overview:
      '曼荼罗意为“坛城”或“圆满之圆”。从繁复的外围几何花瓣层层向圆心收拢，它在视觉心理学上扮演着天然的注意漏斗，帮助散逸的感官迅速归中。',
    layers: [
      {
        id: 'outer-petals',
        label: '外圈莲瓣（万象）',
        description:
          '向外展开的对称瓣叶象征纷繁的感官世界与日常角色。一切外境皆有秩序，不必厌弃，只需先从外缘缓缓看清全貌。',
        highlightKey: 'petals',
      },
      {
        id: 'mid-geometry',
        label: '中层星环（调和）',
        description:
          '圆与方的交叠对应心识从奔放走向节制。正如同调息法与戒律，在动静、松紧与理性直觉之间架起稳固桥梁。',
        highlightKey: 'rings',
      },
      {
        id: 'bindu-center',
        label: '中心明点（觉源）',
        description:
          '最核心的一点称为明点（Bindu），它是所有几何生长的起点，也是收摄尽处。当视线安驻于此，内在噪音往往不驱自散。',
        highlightKey: 'center',
      },
    ],
    mindfulnessExercise:
      '沿曼荼罗外圈顺时针轻扫一周（吸气），再将视线缓缓收向中心明点（呼气），重复 5 次，感受散漫注意力如落叶归根。',
  },
  {
    id: 'art-zen-poem',
    title: '月印澄波',
    subtitle: '禅诗书卷中的“当体即照”',
    category: '禅诗观照',
    traditionId: 'confucianism',
    svgSceneKey: 'zen-poem',
    quote: '千山鸟飞绝，万径人踪灭。孤舟蓑笠翁，独钓寒江雪。',
    quoteAuthor: '柳宗元 · 《江雪》（禅儒交融清韵）',
    overview:
      '东方诗歌与书法最妙处，在于不把道理说尽，而是以声韵、停顿与字间留白，让观者在默读一瞬骤然照见自己的当下心境——所谓“言有尽而意无穷”。',
    layers: [
      {
        id: 'ink-circle',
        label: '一笔圆相（当下）',
        description:
          '微缺而饱满的墨圆既象征圆满自足，也容纳不完美的真实。它提醒我们，修心并非磨平棱角变成雕像，而是在流动中保持整全。',
        highlightKey: 'enso',
      },
      {
        id: 'vertical-verse',
        label: '直行诗韵（节律）',
        description:
          '竖排短句自带呼吸停顿，每一行末的空落都邀请你暂停评判，让字句从脑海概念滑落为胸腔里的共鸣画面。',
        highlightKey: 'verse',
      },
      {
        id: 'red-seal',
        label: '一方朱印（笃行）',
        description:
          '满纸淡墨之间唯有一方朱砂印记提气定神，呼应儒家“诚意正心”的落点：静观不是空谈，最终要落在一句诚实的话与一件稳妥的事上。',
        highlightKey: 'seal',
      },
    ],
    mindfulnessExercise:
      '挑一句最触动你的古诗，放慢到平时三分之一的语速默念两遍，并在每五个字后留出一次完整的自然呼吸。',
  },
];

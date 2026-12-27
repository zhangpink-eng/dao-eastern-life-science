import type { TraditionId } from '../types/cultivation';

export interface GuidedSegment {
  id: string;
  title: string;
  durationSeconds: number;
  cueType: 'bowl' | 'wooden-fish' | 'breath-in' | 'breath-out' | 'none';
  /** 16–32 字禅意大字字幕 */
  subtitle: string;
  /** 45–95 字温和引导口令 */
  spokenScript: string;
  breathHint?: string;
}

export interface GuidedSession {
  id: string;
  title: string;
  subtitle: string;
  traditionId: TraditionId | 'science';
  accentVar: string;
  totalMinutes: number;
  /** 严格命中 soundEngine.ts 中 SOUNDSCAPE_PRESETS 的真实 id */
  recommendedSoundscape: string;
  goal: string;
  physiologyNote: string;
  segments: GuidedSegment[];
}

export const GUIDED_SESSIONS: GuidedSession[] = [
  // 1. 10 分钟全身扫描放松 Body Scan (science / --accent-indigo) — 600s
  {
    id: 'session-body-scan',
    title: '全身扫描放松 Body Scan',
    subtitle: '逐层卸除肌张力，重连身体内在觉察',
    traditionId: 'science',
    accentVar: '--accent-indigo',
    totalMinutes: 10,
    recommendedSoundscape: 'deep-alpha',
    goal: '释放肩颈、下颌、胸腹与四肢的隐性紧绷，帮助过载的大脑从思绪反刍切回躯体感知。',
    physiologyNote:
      '依序引导注意力扫过外周感受器并伴随温和长呼气，可提升前脑岛内感受整合效率，降低交感肌张力与应激基线。',
    segments: [
      {
        id: 'bs-01',
        title: '安顿落位',
        durationSeconds: 60,
        cueType: 'bowl',
        subtitle: '把重量交给支撑物，此刻不必急着赶路。',
        spokenScript:
          '选择舒适的仰卧或端坐姿势，轻合双眼。感受地面或座椅稳稳托住你的身体，先不做任何调整，只是允许这一刻安静开始，把白天的匆忙留在门外。',
        breathHint: '自然呼吸，不刻意深吸',
      },
      {
        id: 'bs-02',
        title: '足底与双腿',
        durationSeconds: 90,
        cueType: 'breath-out',
        subtitle: '觉察脚趾与小腿的微凉温热，随呼气松开。',
        spokenScript:
          '把注意力柔和移到双脚脚底与十根脚趾，留心袜子、空气或被褥的触感。顺着脚踝向上扫描小腿、膝盖与大腿，不必评价酸胀或麻木，每次呼气时允许双腿略微沉重一分。',
        breathHint: '呼气时轻想“松开”',
      },
      {
        id: 'bs-03',
        title: '骨盆与腰背',
        durationSeconds: 90,
        cueType: 'none',
        subtitle: '让下背顺着床面自然延展，卸去支撑负担。',
        spokenScript:
          '将觉察带到臀部与骨盆，感受左右两侧承重是否均匀。再沿着腰椎缓缓上移至整个背部，留意哪些肌肉仍像白日般微微绷紧，伴随下一次缓呼，让它们安心沉落下来。',
        breathHint: '吸 4 秒 · 呼 6 秒',
      },
      {
        id: 'bs-04',
        title: '胸腹起伏',
        durationSeconds: 90,
        cueType: 'breath-in',
        subtitle: '不急不催，静看腹部如潮水般一起一伏。',
        spokenScript:
          '轻轻感受腹部随呼吸产生的微幅鼓起与回落，再将视野扩大至整个胸腔与肋骨两侧。这里常常承载着焦急与克制，此刻只需温和陪伴每一次起伏，不必刻意改变呼吸深浅。',
        breathHint: '腹部柔和微起微落',
      },
      {
        id: 'bs-05',
        title: '双肩与手臂',
        durationSeconds: 90,
        cueType: 'breath-out',
        subtitle: '放下耸起的双肩，让掌心温暖而柔软地张开。',
        spokenScript:
          '觉察双手手指与掌心的细微跳动，顺着手腕、前臂与肘部回到肩头。多数人不知不觉将压力扛在双肩上，随缓缓呼气，让肩膀远离耳根，顺势向两侧轻柔垂落放松。',
        breathHint: '呼气时沉肩坠肘',
      },
      {
        id: 'bs-06',
        title: '颈项与眉目',
        durationSeconds: 105,
        cueType: 'none',
        subtitle: '松开紧咬的牙关与皱眉，还面容一片舒展。',
        spokenScript:
          '将光束般的注意力轻拂过喉咙与颈侧，接着来到下颌、嘴唇与脸颊，允许上下牙齿微微分开。再扫过眼眶、太阳穴与眉心，像被温水轻轻抚平一样，让整张脸恢复柔和松弛。',
        breathHint: '舌尖轻放，牙关微松',
      },
      {
        id: 'bs-07',
        title: '整体觉知与收功',
        durationSeconds: 75,
        cueType: 'bowl',
        subtitle: '从头顶至脚尖合为一体，带着清明慢慢归来。',
        spokenScript:
          '此刻将注意力放宽，感受整具身体作为一个温热而安静的整体共同呼吸。停留数息，感谢自己留出这十分钟照料身心。听到钵声余韵后，先轻动指尖，再缓缓睁开眼睛。',
        breathHint: '深吸缓呼，轻启双眼',
      },
    ],
  },

  // 2. 8 分钟安般念观呼吸 (buddhism / --accent-amber) — 480s
  {
    id: 'session-anapanasati',
    title: '安般念观呼吸',
    subtitle: '由数息入随息，于出入间培养清明定力',
    traditionId: 'buddhism',
    accentVar: '--accent-amber',
    totalMinutes: 8,
    recommendedSoundscape: 'rainy-night',
    goal: '收敛浮躁散乱的心念，练习在念头生灭之间迅速认出走神、温和带回鼻端锚点。',
    physiologyNote:
      '轻柔数息与鼻端微觉占用工作记忆与语言反刍回路，配合拉长呼气可同步降低默认模式网络过度活跃与心率警觉。',
    segments: [
      {
        id: 'an-01',
        title: '端身起观',
        durationSeconds: 45,
        cueType: 'bowl',
        subtitle: '脊背自然挺直而不僵硬，放下对结果的要求。',
        spokenScript:
          '安稳落座，双肩放松，下颌微收，目光柔和低垂或轻闭双眼。安般念不求神秘境界，只是清醒而温柔地知道：我正在吸气，我正在呼气。带着好奇与耐心开启这段静坐。',
        breathHint: '端正中正，柔和自然',
      },
      {
        id: 'an-02',
        title: '寻息于鼻',
        durationSeconds: 60,
        cueType: 'breath-in',
        subtitle: '把心轻轻放在人中与鼻孔边缘，辨认微凉微暖。',
        spokenScript:
          '不去追逐远处声音，也不去刻意拉长呼吸。只需将注意像羽毛般停在鼻端与上唇交界处，细细感受吸气拂过时那一丝清凉，以及呼气散出时那一缕温和的暖意。',
        breathHint: '只观察鼻端进出触感',
      },
      {
        id: 'an-03',
        title: '轻数一至十',
        durationSeconds: 90,
        cueType: 'wooden-fish',
        subtitle: '每呼尽一息轻数一数，从一到十循环往复。',
        spokenScript:
          '现在加入轻柔的数息：吸气时不数，在每次呼气尾声心里默念“一”，下一轮呼尽念“二”，直到“十”再回到“一”。若中途数乱或忘了数到几，微笑一下，直接从“一”温和重来。',
        breathHint: '呼尽默数，乱则归零',
      },
      {
        id: 'an-04',
        title: '识破走神',
        durationSeconds: 75,
        cueType: 'wooden-fish',
        subtitle: '认出走神的瞬间不是失败，而是正念生起处。',
        spokenScript:
          '念头总会自动跳出计划、回忆或评价。不必责怪自己心浮气躁；一旦发现离开了呼吸，只需在心底轻贴一个标签“想”，然后干脆利落地把注意重新带回这一口清凉的鼻息。',
        breathHint: '轻标“想”，随即归息',
      },
      {
        id: 'an-05',
        title: '舍数随息',
        durationSeconds: 90,
        cueType: 'breath-out',
        subtitle: '放下数字的扶手，纯粹跟随气息的长度与起落。',
        spokenScript:
          '如果心神已稍稍安定，不妨松开数数，让呼吸自己流动。长息时清楚它长，短息时清楚它短，体会呼吸之间天然存在的短暂空白，宛如夜空中安静闪灭的微风。',
        breathHint: '不数不控，如实随息',
      },
      {
        id: 'an-06',
        title: '息心安住',
        durationSeconds: 75,
        cueType: 'none',
        subtitle: '身愈静，息愈细，知觉依然澄明而清醒。',
        spokenScript:
          '此时或许会觉察呼吸变得更轻、更细，甚至难以察觉。不必用力去吸深气，只需安静守候在鼻端，保持清醒而柔软的觉知；若有些微昏沉，便略微挺直脊背。',
        breathHint: '清明轻柔，守而不抓',
      },
      {
        id: 'an-07',
        title: '出定回向',
        durationSeconds: 45,
        cueType: 'bowl',
        subtitle: '带着这份定静走入日常，每一步皆是修行。',
        spokenScript:
          '慢慢放开对鼻端的聚焦，听见周围的环境声音，感受座椅与双脚的接触。愿这份安静与清醒陪伴接下来的工作与交谈。随钵声渐渐散去，轻柔睁眼。',
        breathHint: '两轮自然深呼吸',
      },
    ],
  },

  // 3. 10 分钟道家松静站桩导引 (daoism / --accent-jade) — 600s
  {
    id: 'session-dao-standing',
    title: '道家松静站桩导引',
    subtitle: '立身中正，沉肩坠肘，体悟松而不懈的整体感',
    traditionId: 'daoism',
    accentVar: '--accent-jade',
    totalMinutes: 10,
    recommendedSoundscape: 'pine-stream',
    goal: '重建久坐后紊乱的体态力线，通过低强度静桩唤醒下肢稳固感与全身松静协调。',
    physiologyNote:
      '微屈静桩形成温和等长收缩并激活肌梭与筋膜本体感受器，配合沉稳腹式呼吸，兼顾微循环改善与神经系统镇定。',
    segments: [
      {
        id: 'ds-01',
        title: '开步立身',
        durationSeconds: 60,
        cueType: 'bowl',
        subtitle: '双脚平行与肩同宽，十趾轻抓地而不僵硬。',
        spokenScript:
          '站立于平实地面，双脚分开与肩同宽，脚尖朝前略微内扣。膝盖轻轻微屈，留意不要超过脚尖；重心稳稳落在双脚脚掌前三分之一与脚跟之间，如大树悄然扎根。',
        breathHint: '重心居中，均匀自然',
      },
      {
        id: 'ds-02',
        title: '虚领顶劲',
        durationSeconds: 75,
        cueType: 'breath-in',
        subtitle: '头顶似有丝线轻提，下颌微收，尾闾自然垂落。',
        spokenScript:
          '想象头顶百会穴有一根极细的丝线轻轻向上牵引，颈椎自然拉直而非僵挺。同时让尾椎骨像钟摆一样柔和下垂，令整个脊柱上下对拔拉长，给胸腹留出舒展空间。',
        breathHint: '吸气微提，呼气下沉',
      },
      {
        id: 'ds-03',
        title: '抬手抱球',
        durationSeconds: 90,
        cueType: 'none',
        subtitle: '沉肩坠肘，腋下虚空，怀中宛若轻抱一团温云。',
        spokenScript:
          '双手缓缓抬至胸前，与胸口齐平或略低。双肩彻底放下，手肘微低于腕部并向外微撑，十指自然分开相对，如怀抱一个轻盈的大纸球——用力太猛会压扁它，太松则会滑落。',
        breathHint: '肩井松开，呼吸沉稳',
      },
      {
        id: 'ds-04',
        title: '逐节放松',
        durationSeconds: 105,
        cueType: 'breath-out',
        subtitle: '从眉梢到脚底再扫一遍，把多余的力气还给大地。',
        spokenScript:
          '保持外形不动，在心里自上而下做一次松解：眉心松开、牙关松开、喉咙松开、胸口含蓄微松、胯部圆润松沉。感受哪里还憋着一股劲，便借着缓缓呼气让它流向脚底。',
        breathHint: '呼气似雨露下沉脚底',
      },
      {
        id: 'ds-05',
        title: '听息守丹',
        durationSeconds: 105,
        cueType: 'none',
        subtitle: '似守非守归小腹，让气息自己深长而温厚。',
        spokenScript:
          '将注意轻放在脐下三指的小腹深处，像远望一盏安静的灯火般似守非守。此时双臂也许渐感微酸，双腿微微发热，请用柔和的呼吸安住当下，不去对抗也不过度勉强。',
        breathHint: '鼻吸柔和，腹呼绵长',
      },
      {
        id: 'ds-06',
        title: '整体浑圆',
        durationSeconds: 90,
        cueType: 'wooden-fish',
        subtitle: '外静而内不僵，体会前后左右皆有一份轻盈支撑。',
        spokenScript:
          '试着在心里轻轻感受：背脊似轻靠温厚老树，双臂微撑如抱柔和气流，双腿似扎入湿润松土。若膝盖感到刺痛，可略微站高一分，时刻记住：松静舒适高于一切形式。',
        breathHint: '保持呼吸圆活不断',
      },
      {
        id: 'ds-07',
        title: '引气归元收势',
        durationSeconds: 75,
        cueType: 'bowl',
        subtitle: '缓落双手叠按小腹，搓热掌心轻抚面庞与腰背。',
        spokenScript:
          '双臂顺着呼气缓缓放下，掌心交叠轻贴脐下小腹，静静停留三到五息，让周身余温收敛沉淀。随后双手相搓温热，轻拂脸颊与双耳，慢慢迈步松开双腿。',
        breathHint: '三息归元，缓慢迈步',
      },
    ],
  },

  // 4. 10 分钟慈心禅情绪柔化 (buddhism / --accent-lotus) — 600s
  {
    id: 'session-metta',
    title: '慈心禅情绪柔化',
    subtitle: '由己及人播撒善意，软化苛责与情绪硬结',
    traditionId: 'buddhism',
    accentVar: '--accent-lotus',
    totalMinutes: 10,
    recommendedSoundscape: 'rainy-night',
    goal: '缓解过度自责、人际紧绷与慢性情绪耗竭，培养兼具边界感与温暖感的慈悲韧性。',
    physiologyNote:
      '主动唤起善意与安全联结意象可激活内侧眶额皮层与腹侧纹状体等亲和回路，并温和提升静息心脏迷走神经张力（HRV）。',
    segments: [
      {
        id: 'mt-01',
        title: '安坐柔心',
        durationSeconds: 60,
        cueType: 'bowl',
        subtitle: '先让胸口松一分，无需强求立刻涌出热烈感情。',
        spokenScript:
          '端坐或倚靠舒适之处，可将一只手轻放在胸口感受微弱的温热与起伏。慈心不是演戏或勉强开心，它只是一粒小小的善意种子，此刻只需如实照料它就好。',
        breathHint: '温和鼻吸，柔和长呼',
      },
      {
        id: 'mt-02',
        title: '先祝福自己',
        durationSeconds: 105,
        cueType: 'breath-out',
        subtitle: '把第一份不附带条件的温柔，留给辛苦已久的自己。',
        spokenScript:
          '在心里清晰地唤出自己的名字，或只是默念“愿我”：愿我平安，愿我远离无谓的伤害；愿我健康，拥有稳健的精力；愿我自在安详，愿我能温柔接纳不完美的自己。',
        breathHint: '随呼气送出每句祝愿',
      },
      {
        id: 'mt-03',
        title: '念及感恩之人',
        durationSeconds: 90,
        cueType: 'none',
        subtitle: '想起曾对你释放善意的人，让温暖在心中自然流动。',
        spokenScript:
          '在脑海浮现一位你发自内心感激或喜欢的人——可以是长辈、挚友，甚至一只陪伴过你的动物。想象对方站在光影里，轻声祝福：愿你平安，愿你健康，愿你心怀喜悦，愿你安然无忧。',
        breathHint: '感受胸口轻盈的回响',
      },
      {
        id: 'mt-04',
        title: '祝福平常陌路',
        durationSeconds: 90,
        cueType: 'wooden-fish',
        subtitle: '把善意延展给擦肩而过的陌生人，彼此皆求安稳。',
        spokenScript:
          '现在想起一位你平常擦肩而过、却不太了解的人，比如店员、快递员或邻座乘客。他和我们一样渴望被善待，一样偶尔疲惫。默默送出一份祝愿：愿你平安，愿你健康，愿你少些奔波焦灼。',
        breathHint: '心怀平等，轻柔祝福',
      },
      {
        id: 'mt-05',
        title: '触碰微难关系',
        durationSeconds: 90,
        cueType: 'breath-out',
        subtitle: '不必强行原谅伤害，只是愿彼此少些紧绷与怨怼。',
        spokenScript:
          '如果今天有精力，不妨想起一位令你略感烦恼的人，不必挑最深的创伤。我们祝福的不是错误行为，而是希望减低彼此心头的戾气：愿你也平安，愿你我都能逐步放下多余的焦躁。',
        breathHint: '若觉紧绷，先回祝福自己',
      },
      {
        id: 'mt-06',
        title: '无量光遍洒',
        durationSeconds: 90,
        cueType: 'none',
        subtitle: '将这份温润善意化作微光，安静覆及所在之处。',
        spokenScript:
          '放宽心胸，把祝愿扩大到整个房间、整座城市，直到远处无数素不相识的生命。愿众生远离恐惧与苛责，愿每个疲惫的灵魂在今晚都能得到一隅安稳与歇息。',
        breathHint: '胸怀开阔，气息平和',
      },
      {
        id: 'mt-07',
        title: '留存余温收功',
        durationSeconds: 75,
        cueType: 'bowl',
        subtitle: '带着这分清醒而柔软的力量，善待待会儿遇到的世界。',
        spokenScript:
          '再次将注意收回到胸前，觉察此刻面部与肩颈是否比十分钟前柔和了许多。把这份不卑不亢、温和有界的善意带入接下来的生活。随颂钵余韵，慢慢睁开双眼。',
        breathHint: '轻柔深吸，安心睁眼',
      },
    ],
  },

  // 5. 7 分钟睡前副交感神经关机 (daoism / --accent-jade) — 420s
  {
    id: 'session-sleep-shutdown',
    title: '睡前副交感神经关机',
    subtitle: '先睡心后睡眼，于绵长呼气间安心卸下白日',
    traditionId: 'daoism',
    accentVar: '--accent-jade',
    totalMinutes: 7,
    recommendedSoundscape: 'rainy-night',
    goal: '下调睡前交感兴奋与心率，放下“必须马上睡着”的焦急，顺势滑入深沉休养。',
    physiologyNote:
      '呼气显著长于吸气（4-6/4-7 无憋闷节奏）持续刺激迷走神经传入纤维，降低核心警觉与静息心率，助力缩短入睡潜伏期。',
    segments: [
      {
        id: 'ss-01',
        title: '关灯安枕',
        durationSeconds: 45,
        cueType: 'bowl',
        subtitle: '今日之事已然落幕，此刻只负责安静躺好。',
        spokenScript:
          '仰卧或微右侧卧于枕上，手机扣置一旁。不需要强迫自己几分钟内入睡，只需在心里轻轻交代一句：“白天的任务全部交班了，哪怕只是安静躺着，身体也已经在自我修复。”',
        breathHint: '合眼安枕，自然呼气',
      },
      {
        id: 'ss-02',
        title: '4-6 缓呼降速',
        durationSeconds: 90,
        cueType: 'breath-out',
        subtitle: '轻吸四拍，松呼六拍，像细雨顺着屋檐缓缓滴落。',
        spokenScript:
          '用鼻子轻缓吸气约四秒，不必吸得太满；再缓缓呼气约六秒，仿佛把白日的纷扰顺着气息丝丝吐净。不刻意憋气，如果六秒太长就改为舒适的五秒，始终以安稳省力为准。',
        breathHint: '鼻吸 4 秒 · 缓呼 6 秒',
      },
      {
        id: 'ss-03',
        title: '松解面与肩',
        durationSeconds: 75,
        cueType: 'none',
        subtitle: '松开舌根与额头，让后脑深深沉入柔软枕心。',
        spokenScript:
          '舌头轻轻落回口腔底部，上下牙齿微微留出缝隙，不再咬紧。眉心向两侧舒展开来，眼皮温暖而沉重，后脑勺与双肩顺着每一次呼气再往枕头与床垫里多沉下一点。',
        breathHint: '呼气时加重沉坠感',
      },
      {
        id: 'ss-04',
        title: '沉息归涌泉',
        durationSeconds: 90,
        cueType: 'breath-out',
        subtitle: '引散乱浮念下行足心，让头脑清凉而双足温软。',
        spokenScript:
          '呼气时在心里想象一股柔和的暖意从胸口流过腹部、大腿、小腿，最终轻轻落在双脚脚心涌泉穴。每呼出一口气，白日萦绕在头顶的念头便仿佛少掉一缕，渐趋清凉安静。',
        breathHint: '吸气归腹，呼气落足',
      },
      {
        id: 'ss-05',
        title: '留白听雨',
        durationSeconds: 75,
        cueType: 'none',
        subtitle: '放弃数呼吸，任由声景与呼吸融为一片温柔夜色。',
        spokenScript:
          '现在连呼吸的节拍也可以彻底放下，交给身体自己去运行。若有念头飘过，不必抓住也不必驱赶，就像看见窗外掠过的一朵云，让它慢慢消失在柔和的夜雨声里。',
        breathHint: '彻底松手，自在安眠',
      },
      {
        id: 'ss-06',
        title: '静谧入眠',
        durationSeconds: 45,
        cueType: 'none',
        subtitle: '无催促，无告别铃声，愿你安然歇息至天明。',
        spokenScript:
          '此刻不再有需要你回应的引导，也不会响起打扰的钵声。就让身躯安心交给这一张床、这一段夜色与平静的呼吸，好好休息，祝你晚安。',
        breathHint: '自然绵细，随息入眠',
      },
    ],
  },

  // 6. 5 分钟办公桌微定静与诚意归中 (confucianism / --accent-cinnabar) — 300s
  {
    id: 'session-desk-calm',
    title: '办公桌微定静与诚意归中',
    subtitle: '止而后有定，五分钟重置中正专注的决断力',
    traditionId: 'confucianism',
    accentVar: '--accent-cinnabar',
    totalMinutes: 5,
    recommendedSoundscape: 'pine-stream',
    goal: '在会议间隙、决策前或情绪将起未起之时快速收束注意力，重建冷静中正的工作节奏。',
    physiologyNote:
      '4-4-4-4 箱式呼吸把浅快胸式呼吸切回规律低频节拍，协同提升 HRV 与前额叶对情绪边缘系统的自上而下调控。',
    segments: [
      {
        id: 'dc-01',
        title: '离屏正坐',
        durationSeconds: 35,
        cueType: 'bowl',
        subtitle: '双手离开键盘，双脚踏实踩地，先止住惯性忙碌。',
        spokenScript:
          '把目光从屏幕移开，双手轻轻搁在大腿或桌面边缘。背部稍稍离开椅背，自然挺直不僵硬，双脚平踏地面。古人云“知止而后有定”，先给自己五分钟稳稳停住。',
        breathHint: '离屏闭目，脊背端正',
      },
      {
        id: 'dc-02',
        title: '箱式稳息',
        durationSeconds: 80,
        cueType: 'wooden-fish',
        subtitle: '吸四停四呼四空四，借等长节拍收束浮躁心绪。',
        spokenScript:
          '现在开始温和的箱式呼吸：鼻吸四秒至下肋展开，轻柔停住四秒；匀速呼气四秒卸除肩颈紧绷，呼尽后静守留白四秒。四拍匀称，如同把摇晃的水杯稳稳放在桌案上。',
        breathHint: '吸 4 · 含 4 · 呼 4 · 静 4',
      },
      {
        id: 'dc-03',
        title: '松肩定神',
        durationSeconds: 50,
        cueType: 'breath-out',
        subtitle: '觉察无谓的焦急与执着，卸下眉宇与拳头的暗劲。',
        spokenScript:
          '回想刚刚令你皱眉的任务或消息，检查自己的手掌是否悄悄攥紧、喉咙是否发干。不必急于在此时找出答案，只是借着呼气松掉多余的用力，让心恢复澄明平实。',
        breathHint: '呼气放开下颌与双肩',
      },
      {
        id: 'dc-04',
        title: '省察诚意',
        durationSeconds: 55,
        cueType: 'none',
        subtitle: '不欺己心，在纷繁杂务中辨清真正重要的一件事。',
        spokenScript:
          '安静反问自己：“接下来这一个小时里，哪一件事最值得我全神贯注去做？”去掉外界的催促与焦虑杂音，只认准眼前这一件实事，如诚意正心般清清楚楚定下焦点。',
        breathHint: '呼吸平缓，念头收拢',
      },
      {
        id: 'dc-05',
        title: '未发之中',
        durationSeconds: 45,
        cueType: 'breath-in',
        subtitle: '不躁不馁，以不偏不倚的平正心迎接下一场对话。',
        spokenScript:
          '再做两轮舒缓的深吸与慢呼，感受胸口如湖面般波澜渐平。事情依然有轻重缓急，但你可以选择不慌不忙地处理。安住在这份沉稳清醒的中正状态里片刻。',
        breathHint: '鼻吸充盈，缓呼落定',
      },
      {
        id: 'dc-06',
        title: '归位开明',
        durationSeconds: 35,
        cueType: 'bowl',
        subtitle: '带着清醒界限与稳健步伐，重返当下这一件事。',
        spokenScript:
          '轻动一下肩膀和手腕，听清钵声缓缓消散，慢慢睁开眼睛先环顾远处景物两秒再看回屏幕。从容着手你刚才选定的那一件要事，祝你专心而笃定。',
        breathHint: '远眺两秒，从容开始',
      },
    ],
  },
];

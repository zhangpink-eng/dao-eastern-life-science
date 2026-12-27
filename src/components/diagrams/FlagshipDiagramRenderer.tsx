import React from 'react';
import type { FlagshipModelId, TraditionId } from '../../types/cultivation';
import { EightConsciousnessesDiagram } from './EightConsciousnessesDiagram';
import { MicrocosmicOrbitDiagram } from './MicrocosmicOrbitDiagram';
import { WangYangmingMindDiagram } from './WangYangmingMindDiagram';
import { EightLimbsChakrasDiagram } from './EightLimbsChakrasDiagram';
import { FiveSheathsSynthesisDiagram } from './FiveSheathsSynthesisDiagram';
import { NeuroCultivationDiagram } from './NeuroCultivationDiagram';

export interface FlagshipModelMeta {
  id: FlagshipModelId;
  title: string;
  shortTitle: string;
  subtitle: string;
  traditionId: TraditionId | 'science';
  accentVar: string;
  description: string;
}

export const FLAGSHIP_MODEL_META: Record<FlagshipModelId, FlagshipModelMeta> = {
  'eight-consciousnesses': {
    id: 'eight-consciousnesses',
    title: '佛家八识缘起与转识成智',
    shortTitle: '八识转智',
    subtitle: '唯识学心识结构 × 脑科学认知分层',
    traditionId: 'buddhism',
    accentVar: '--accent-amber',
    description: '剖析前五识感官接收、第六意识思维叙事、第七末那我执与第八阿赖耶藏识的动态熏习与转依之道。',
  },
  'microcosmic-orbit': {
    id: 'microcosmic-orbit',
    title: '任督二脉小周天与内丹四阶',
    shortTitle: '小周天图',
    subtitle: '督升任降关窍流转 × 自主神经平衡',
    traditionId: 'daoism',
    accentVar: '--accent-jade',
    description: '沿下丹田、尾闾、夹脊、玉枕、泥丸、鹊桥与中丹田动态导览，解析传统内丹防偏要诀与现代解剖映射。',
  },
  'wang-yangming-mind': {
    id: 'wang-yangming-mind',
    title: '大学八条目与致良知循环',
    shortTitle: '致良知环',
    subtitle: '止定静安虑得 × 事上磨炼',
    traditionId: 'confucianism',
    accentVar: '--accent-cinnabar',
    description: '展示儒家如何把内在静定功夫（内圣）与家庭社会实践（外王）贯通为一，实现知行合一。',
  },
  'eight-limbs-chakras': {
    id: 'eight-limbs-chakras',
    title: '瑜伽八支阶梯与三脉七轮',
    shortTitle: '三脉七轮',
    subtitle: '帕坦伽利八支修法 × 神经丛映射',
    traditionId: 'yoga',
    accentVar: '--accent-lotus',
    description: '将传统左/右/中脉与七大轮位对接自主神经丛、迷走神经与内感受觉知，还原去神秘化的瑜伽科学。',
  },
  'five-sheaths-synthesis': {
    id: 'five-sheaths-synthesis',
    title: '五层身心统合对照图',
    shortTitle: '五层统合',
    subtitle: '瑜伽五鞘 × 佛五蕴 × 道精气神 × 儒身心意知物',
    traditionId: 'science',
    accentVar: '--accent-indigo',
    description: '在一张同心圆图谱中横向比较四大东方传统如何描述同一套人类身心层次。',
  },
  'neuro-cultivation': {
    id: 'neuro-cultivation',
    title: '呼吸—迷走神经—前额叶互证链',
    shortTitle: '神经互证',
    subtitle: '现代生命科学可验证生理闭环',
    traditionId: 'science',
    accentVar: '--accent-indigo',
    description: '追踪慢长呼气如何自下而上激活迷走神经、提升 HRV、降温杏仁核、静默 DMN 并重启清明前额叶。',
  },
};

export const FLAGSHIP_MODEL_LIST: FlagshipModelMeta[] = Object.values(FLAGSHIP_MODEL_META);

export const FlagshipDiagramRenderer: React.FC<{ modelId: FlagshipModelId }> = ({ modelId }) => {
  switch (modelId) {
    case 'eight-consciousnesses':
      return <EightConsciousnessesDiagram />;
    case 'microcosmic-orbit':
      return <MicrocosmicOrbitDiagram />;
    case 'wang-yangming-mind':
      return <WangYangmingMindDiagram />;
    case 'eight-limbs-chakras':
      return <EightLimbsChakrasDiagram />;
    case 'five-sheaths-synthesis':
      return <FiveSheathsSynthesisDiagram />;
    case 'neuro-cultivation':
      return <NeuroCultivationDiagram />;
    default:
      return null;
  }
};

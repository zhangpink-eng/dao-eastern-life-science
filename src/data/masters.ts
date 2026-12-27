import type { Master } from '../types/cultivation';
import { BUDDHISM_MASTERS } from './masters/buddhism';
import { DAOISM_MASTERS } from './masters/daoism';
import { CONFUCIANISM_MASTERS } from './masters/confucianism';
import { YOGA_MASTERS } from './masters/yoga';

export const MASTERS: Master[] = [
  ...BUDDHISM_MASTERS,
  ...DAOISM_MASTERS,
  ...CONFUCIANISM_MASTERS,
  ...YOGA_MASTERS,
];

export const MASTER_MAP: Record<string, Master> = MASTERS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, Master>,
);

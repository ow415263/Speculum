export const SHOW_MODE = true;

export const XP_ACTIONS = {
  VISIT_BOOTH:    50,
  RATE_PROJECT:   25,
  TAKE_PHOTO:     30,
  SHARE_CONTACT:  40,
  ADD_FRIEND:     20,
} as const;

export type XPAction = keyof typeof XP_ACTIONS;

export interface XPTier {
  name: string;
  min: number;
  max: number;
  artifact: string | null;
  color: string;
  description: string;
}

export const TIERS: XPTier[] = [
  {
    name: 'Lurker',
    min: 0,
    max: 99,
    artifact: null,
    color: '#6b7280',
    description: 'Explore the show floor',
  },
  {
    name: 'Insider',
    min: 100,
    max: 299,
    artifact: 'Phone Case Allowlist',
    color: '#FF6B35',
    description: 'You\'re on the limited edition phone case list',
  },
  {
    name: 'Flux',
    min: 300,
    max: 599,
    artifact: 'Monster Figurine Allowlist',
    color: '#BB86FC',
    description: 'You\'re on the monster figurine drop list',
  },
  {
    name: 'Speculum',
    min: 600,
    max: Infinity,
    artifact: 'Exclusive Drops',
    color: '#ff5b5b',
    description: 'Full access — exclusive Speculum drops',
  },
];

export function getTierForXP(xp: number): XPTier {
  return TIERS.find((t) => xp >= t.min && xp <= t.max) ?? TIERS[0];
}

export function getNextTier(xp: number): XPTier | null {
  const currentIndex = TIERS.findIndex((t) => xp >= t.min && xp <= t.max);
  return TIERS[currentIndex + 1] ?? null;
}

export function getProgressToNextTier(xp: number): number {
  const current = getTierForXP(xp);
  const next = getNextTier(xp);
  if (!next) return 1;
  const range = next.min - current.min;
  const progress = xp - current.min;
  return Math.min(progress / range, 1);
}

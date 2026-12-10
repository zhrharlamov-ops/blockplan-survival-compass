/** Total XP points needed to reach `level` from 0 (Minecraft Java Edition 1.8+). */
export function totalXpForLevel(level: number): number {
  const L = Math.max(0, Math.floor(level));
  if (L <= 16) return L * L + 6 * L;
  if (L <= 31) return Math.round(2.5 * L * L - 40.5 * L + 360);
  return Math.round(4.5 * L * L - 162.5 * L + 2220);
}

/** XP points to go from `level` to `level + 1`. */
export function xpToNextLevel(level: number): number {
  const L = Math.max(0, Math.floor(level));
  if (L <= 15) return 2 * L + 7;
  if (L <= 30) return 5 * L - 38;
  return 9 * L - 158;
}

export function xpBetween(from: number, to: number): number {
  return Math.max(0, totalXpForLevel(to) - totalXpForLevel(from));
}

/** Anvil prior-work penalty in levels after `uses` previous anvil operations: 2^n − 1. */
export function priorWorkPenalty(uses: number): number {
  const n = Math.max(0, Math.floor(uses));
  return 2 ** n - 1;
}

/** Enchanting table slot: requires `required` level, removes `slot` (1–3) levels. Returns XP points spent. */
export function enchantXpSpent(currentLevel: number, slot: 1 | 2 | 3): number {
  return xpBetween(Math.max(0, currentLevel - slot), currentLevel);
}

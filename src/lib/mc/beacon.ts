export const BEACON_LEVELS = [
  { level: 1, side: 3, range: 20, powers: "Скорость или Спешка" },
  { level: 2, side: 5, range: 30, powers: "+ Сопротивление и Прыгучесть" },
  { level: 3, side: 7, range: 40, powers: "+ Сила" },
  { level: 4, side: 9, range: 50, powers: "+ Регенерация или усиление основного эффекта до II" },
] as const;

/** Blocks in the pyramid for a given level (1–4). Level 0 or less = 0. */
export function beaconBlocks(level: number): number {
  let total = 0;
  for (const l of BEACON_LEVELS) if (l.level <= level) total += l.side * l.side;
  return total;
}

export function beaconLayers(level: number): { layer: number; side: number; blocks: number }[] {
  return BEACON_LEVELS.filter((l) => l.level <= level).map((l) => ({ layer: l.level, side: l.side, blocks: l.side * l.side }));
}

/** Ingots (or gems) needed: each mineral block = 9 items. */
export function beaconIngots(level: number, alreadyHaveBlocks = 0): number {
  return Math.max(0, beaconBlocks(level) - alreadyHaveBlocks) * 9;
}

/** Parse user input into a safe non-negative integer clamped to [min, max]. */
export function toInt(value: string | number, min = 0, max = 1_000_000): number {
  const n = typeof value === "number" ? value : Number(String(value).replace(",", ".").trim());
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

export function fmt(n: number): string {
  return new Intl.NumberFormat("ru-RU").format(n);
}

/** Split an item count into full stacks and a remainder. */
export function stacks(count: number, stackSize = 64): { stacks: number; rest: number } {
  if (stackSize <= 0) return { stacks: 0, rest: count };
  return { stacks: Math.floor(count / stackSize), rest: count % stackSize };
}

export function stacksLabel(count: number, stackSize = 64): string {
  if (stackSize === 1) return `${fmt(count)} шт.`;
  const s = stacks(count, stackSize);
  if (s.stacks === 0) return `${fmt(s.rest)} шт.`;
  return s.rest ? `${fmt(s.stacks)} ст. + ${fmt(s.rest)}` : `${fmt(s.stacks)} ст.`;
}

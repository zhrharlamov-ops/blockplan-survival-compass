export const CONTAINERS = [
  { id: "chest", name: "Сундук", slots: 27 },
  { id: "double", name: "Двойной сундук", slots: 54 },
  { id: "shulker", name: "Шалкер", slots: 27 },
  { id: "barrel", name: "Бочка", slots: 27 },
  { id: "hopper", name: "Воронка", slots: 5 },
  { id: "dispenser", name: "Раздатчик", slots: 9 },
  { id: "inventory", name: "Инвентарь игрока", slots: 36 },
] as const;

export interface StorageResult {
  slots: number;
  fullStacks: number;
  rest: number;
  containers: { id: string; name: string; count: number; perContainer: number }[];
  shulkersInDouble: number;
}

export function storageFor(items: number, stackSize: number): StorageResult {
  const n = Math.max(0, Math.floor(items));
  const s = [1, 16, 64].includes(stackSize) ? stackSize : 64;
  const slots = Math.ceil(n / s);
  const perShulker = 27 * s;
  return {
    slots,
    fullStacks: Math.floor(n / s),
    rest: n % s,
    containers: CONTAINERS.map((c) => ({ id: c.id, name: c.name, perContainer: c.slots * s, count: Math.ceil(slots / c.slots) })),
    shulkersInDouble: Math.ceil(Math.ceil(n / perShulker) / 54),
  };
}

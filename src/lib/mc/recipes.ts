export type ItemId = string;

export interface Item { id: ItemId; name: string; stack: number }
export interface Recipe {
  output: ItemId;
  count: number; // items produced per craft / smelt
  inputs: Record<ItemId, number>;
  method: "craft" | "smelt" | "stonecutter";
}

export const ITEMS: Record<ItemId, Item> = {
  oak_log: { id: "oak_log", name: "Бревно", stack: 64 },
  planks: { id: "planks", name: "Доски", stack: 64 },
  stick: { id: "stick", name: "Палка", stack: 64 },
  coal: { id: "coal", name: "Уголь", stack: 64 },
  torch: { id: "torch", name: "Факел", stack: 64 },
  chest: { id: "chest", name: "Сундук", stack: 64 },
  cobblestone: { id: "cobblestone", name: "Булыжник", stack: 64 },
  stone: { id: "stone", name: "Камень", stack: 64 },
  smooth_stone: { id: "smooth_stone", name: "Гладкий камень", stack: 64 },
  stone_bricks: { id: "stone_bricks", name: "Каменные кирпичи", stack: 64 },
  stone_brick_stairs: { id: "stone_brick_stairs", name: "Ступени из каменных кирпичей", stack: 64 },
  stone_brick_slab: { id: "stone_brick_slab", name: "Плита из каменных кирпичей", stack: 64 },
  stone_brick_wall: { id: "stone_brick_wall", name: "Ограда из каменных кирпичей", stack: 64 },
  sand: { id: "sand", name: "Песок", stack: 64 },
  gravel: { id: "gravel", name: "Гравий", stack: 64 },
  glass: { id: "glass", name: "Стекло", stack: 64 },
  glass_pane: { id: "glass_pane", name: "Стеклянная панель", stack: 64 },
  clay_ball: { id: "clay_ball", name: "Комок глины", stack: 64 },
  brick: { id: "brick", name: "Кирпич (предмет)", stack: 64 },
  bricks: { id: "bricks", name: "Кирпичный блок", stack: 64 },
  andesite: { id: "andesite", name: "Андезит", stack: 64 },
  polished_andesite: { id: "polished_andesite", name: "Полированный андезит", stack: 64 },
  dye: { id: "dye", name: "Краситель", stack: 64 },
  concrete_powder: { id: "concrete_powder", name: "Сухой бетон", stack: 64 },
  sugar_cane: { id: "sugar_cane", name: "Сахарный тростник", stack: 64 },
  paper: { id: "paper", name: "Бумага", stack: 64 },
  leather: { id: "leather", name: "Кожа", stack: 64 },
  book: { id: "book", name: "Книга", stack: 64 },
  bookshelf: { id: "bookshelf", name: "Книжная полка", stack: 64 },
  oak_stairs: { id: "oak_stairs", name: "Дубовые ступени", stack: 64 },
  oak_slab: { id: "oak_slab", name: "Дубовая плита", stack: 64 },
};

export const RECIPES: Record<ItemId, Recipe> = {
  planks: { output: "planks", count: 4, inputs: { oak_log: 1 }, method: "craft" },
  stick: { output: "stick", count: 4, inputs: { planks: 2 }, method: "craft" },
  torch: { output: "torch", count: 4, inputs: { coal: 1, stick: 1 }, method: "craft" },
  chest: { output: "chest", count: 1, inputs: { planks: 8 }, method: "craft" },
  stone: { output: "stone", count: 1, inputs: { cobblestone: 1 }, method: "smelt" },
  smooth_stone: { output: "smooth_stone", count: 1, inputs: { stone: 1 }, method: "smelt" },
  stone_bricks: { output: "stone_bricks", count: 4, inputs: { stone: 4 }, method: "craft" },
  stone_brick_stairs: { output: "stone_brick_stairs", count: 4, inputs: { stone_bricks: 6 }, method: "craft" },
  stone_brick_slab: { output: "stone_brick_slab", count: 6, inputs: { stone_bricks: 3 }, method: "craft" },
  stone_brick_wall: { output: "stone_brick_wall", count: 6, inputs: { stone_bricks: 6 }, method: "craft" },
  glass: { output: "glass", count: 1, inputs: { sand: 1 }, method: "smelt" },
  glass_pane: { output: "glass_pane", count: 16, inputs: { glass: 6 }, method: "craft" },
  brick: { output: "brick", count: 1, inputs: { clay_ball: 1 }, method: "smelt" },
  bricks: { output: "bricks", count: 1, inputs: { brick: 4 }, method: "craft" },
  polished_andesite: { output: "polished_andesite", count: 4, inputs: { andesite: 4 }, method: "craft" },
  concrete_powder: { output: "concrete_powder", count: 8, inputs: { sand: 4, gravel: 4, dye: 1 }, method: "craft" },
  paper: { output: "paper", count: 3, inputs: { sugar_cane: 3 }, method: "craft" },
  book: { output: "book", count: 1, inputs: { paper: 3, leather: 1 }, method: "craft" },
  bookshelf: { output: "bookshelf", count: 1, inputs: { planks: 6, book: 3 }, method: "craft" },
  oak_stairs: { output: "oak_stairs", count: 4, inputs: { planks: 6 }, method: "craft" },
  oak_slab: { output: "oak_slab", count: 6, inputs: { planks: 3 }, method: "craft" },
};

/** Items a player can target in the calculator (anything with a recipe). */
export const TARGETS: ItemId[] = Object.keys(RECIPES);

export interface Breakdown {
  raw: Record<ItemId, number>;
  steps: { item: ItemId; crafts: number; produced: number; method: Recipe["method"] }[];
  smelts: number;
  surplus: Record<ItemId, number>;
}

/**
 * Expand target quantities down to raw materials. Crafts round up, leftovers are
 * reused for later needs of the same item (stored as surplus).
 */
export function breakdown(targets: Record<ItemId, number>): Breakdown {
  const raw: Record<ItemId, number> = {};
  const surplus: Record<ItemId, number> = {};
  const stepMap = new Map<ItemId, { crafts: number; produced: number; method: Recipe["method"] }>();
  let smelts = 0;

  const need = (item: ItemId, qty: number, depth: number) => {
    if (qty <= 0 || depth > 20) return;
    const recipe = RECIPES[item];
    if (!recipe) { raw[item] = (raw[item] ?? 0) + qty; return; }
    const have = surplus[item] ?? 0;
    const useFromSurplus = Math.min(have, qty);
    surplus[item] = have - useFromSurplus;
    const remaining = qty - useFromSurplus;
    if (remaining <= 0) return;
    const crafts = Math.ceil(remaining / recipe.count);
    const produced = crafts * recipe.count;
    surplus[item] = (surplus[item] ?? 0) + produced - remaining;
    const prev = stepMap.get(item) ?? { crafts: 0, produced: 0, method: recipe.method };
    stepMap.set(item, { crafts: prev.crafts + crafts, produced: prev.produced + produced, method: recipe.method });
    if (recipe.method === "smelt") smelts += crafts;
    for (const [input, n] of Object.entries(recipe.inputs)) need(input, n * crafts, depth + 1);
  };

  for (const [item, qty] of Object.entries(targets)) need(item, Math.max(0, Math.floor(qty)), 0);
  for (const k of Object.keys(surplus)) if (!surplus[k]) delete surplus[k];
  const steps = [...stepMap.entries()].map(([item, s]) => ({ item, ...s }));
  return { raw, steps, smelts, surplus };
}

/** One coal / charcoal smelts 8 items. */
export function coalForSmelts(smelts: number): number {
  return Math.ceil(Math.max(0, smelts) / 8);
}

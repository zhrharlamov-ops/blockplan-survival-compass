export type ItemId = string;
export type ItemCategory = "wood" | "stone" | "glass" | "nether" | "ocean" | "wool" | "light" | "rail" | "redstone" | "utility" | "raw";
export type CraftMethod = "craft" | "smelt" | "stonecutter" | "water";

export interface Item { id: ItemId; name: string; stack: number; category: ItemCategory }
export interface RecipeVariant { count: number; inputs: Record<ItemId, number> }
export interface Recipe extends RecipeVariant {
  output: ItemId;
  method: Exclude<CraftMethod, "stonecutter">;
  stonecutter?: RecipeVariant;
}

export const ITEM_CATEGORIES: Record<ItemCategory, string> = {
  wood: "Древесина", stone: "Камень и минералы", glass: "Песок, стекло и глина",
  nether: "Незер и кварц", ocean: "Призмарин", wool: "Шерсть и бетон",
  light: "Освещение", rail: "Рельсы и транспорт", redstone: "Редстоун",
  utility: "Инструменты и хранение", raw: "Исходные материалы",
};

const items: Record<ItemId, Item> = {};
const recipes: Record<ItemId, Recipe> = {};

function item(id: ItemId, name: string, category: ItemCategory, stack = 64) {
  items[id] = { id, name, category, stack };
}
function recipe(output: ItemId, count: number, inputs: Record<ItemId, number>, method: Recipe["method"] = "craft", stonecutter?: RecipeVariant) {
  recipes[output] = { output, count, inputs, method, ...(stonecutter ? { stonecutter } : {}) };
}
function shapedFamily(base: ItemId, prefix: string, names: { stairs: string; slab: string; wall?: string }, category: ItemCategory) {
  const stairs = `${prefix}_stairs`, slab = `${prefix}_slab`;
  item(stairs, names.stairs, category); item(slab, names.slab, category);
  recipe(stairs, 4, { [base]: 6 }, "craft", { count: 1, inputs: { [base]: 1 } });
  recipe(slab, 6, { [base]: 3 }, "craft", { count: 2, inputs: { [base]: 1 } });
  if (names.wall) {
    const wall = `${prefix}_wall`;
    item(wall, names.wall, category);
    recipe(wall, 6, { [base]: 6 }, "craft", { count: 1, inputs: { [base]: 1 } });
  }
}

// Raw materials. Anything without a recipe is treated as something to gather.
[
  ["oak_log", "Дубовое бревно"], ["coal", "Уголь"], ["cobblestone", "Булыжник"],
  ["sand", "Песок"], ["gravel", "Гравий"], ["clay_ball", "Комок глины"],
  ["andesite", "Андезит"], ["diorite", "Диорит"], ["granite", "Гранит"],
  ["dye", "Краситель (любой подходящий)"], ["sugar_cane", "Сахарный тростник"],
  ["leather", "Кожа"], ["iron_ingot", "Железный слиток"], ["gold_ingot", "Золотой слиток"],
  ["redstone", "Красная пыль"], ["nether_quartz", "Незер-кварц"], ["netherrack", "Незеррак"],
  ["nether_wart", "Адский нарост"], ["soul_soil", "Почва душ"], ["string", "Нить"],
  ["slimeball", "Сгусток слизи"], ["glowstone", "Светокамень"], ["wheat", "Пшеница"],
  ["vine", "Лианы"], ["prismarine_shard", "Осколок призмарина"],
  ["prismarine_crystal", "Кристалл призмарина"], ["black_dye", "Чёрный краситель"],
].forEach(([id, name]) => item(id!, name!, "raw"));
item("stick", "Палка", "utility");
recipe("stick", 4, { planks: 2 });

// Oak keeps the original `planks` id so saved examples and existing links remain valid.
item("planks", "Дубовые доски", "wood");
recipe("planks", 4, { oak_log: 1 });
item("oak_stairs", "Дубовые ступени", "wood");
item("oak_slab", "Дубовая плита", "wood");
recipe("oak_stairs", 4, { planks: 6 });
recipe("oak_slab", 6, { planks: 3 });

const woods = [
  { id: "oak", name: "Дубовые", log: "oak_log", logName: "Дубовое бревно", planks: "planks", existing: true },
  { id: "spruce", name: "Еловые", logName: "Еловое бревно" },
  { id: "birch", name: "Берёзовые", logName: "Берёзовое бревно" },
  { id: "jungle", name: "Тропические", logName: "Бревно тропического дерева" },
  { id: "acacia", name: "Акациевые", logName: "Бревно акации" },
  { id: "dark_oak", name: "Из тёмного дуба", logName: "Бревно тёмного дуба" },
  { id: "mangrove", name: "Мангровые", logName: "Мангровое бревно" },
  { id: "cherry", name: "Вишнёвые", logName: "Вишнёвое бревно" },
  { id: "bamboo", name: "Бамбуковые", logName: "Блок бамбука", bamboo: true },
  { id: "crimson", name: "Багровые", logName: "Багровый стебель" },
  { id: "warped", name: "Искажённые", logName: "Искажённый стебель" },
] as const;

for (const wood of woods) {
  const log = "log" in wood ? wood.log : `${wood.id}_log`;
  const planks = "planks" in wood ? wood.planks : `${wood.id}_planks`;
  if (!items[log]) item(log, wood.logName, "raw");
  if (!items[planks]) {
    item(planks, `${wood.name} доски`, "wood");
    recipe(planks, "bamboo" in wood && wood.bamboo ? 2 : 4, { [log]: 1 });
  }
  const names: Record<string, string> = {
    stairs: `${wood.name} ступени`, slab: `${wood.name.replace(/ые$/, "ая")} плита`,
    fence: `${wood.name} забор`, fence_gate: `${wood.name} калитка`, door: `${wood.name} дверь`,
    trapdoor: `${wood.name} люк`, sign: `${wood.name} табличка`,
  };
  for (const part of ["stairs", "slab", "fence", "fence_gate", "door", "trapdoor", "sign"] as const) {
    const id = `${wood.id}_${part}`;
    if (!items[id]) item(id, names[id.replace(`${wood.id}_`, "")] ?? names[part]!, "wood", part === "sign" ? 16 : 64);
  }
  if (!recipes[`${wood.id}_stairs`]) recipe(`${wood.id}_stairs`, 4, { [planks]: 6 });
  if (!recipes[`${wood.id}_slab`]) recipe(`${wood.id}_slab`, 6, { [planks]: 3 });
  recipe(`${wood.id}_fence`, 3, { [planks]: 4, stick: 2 });
  recipe(`${wood.id}_fence_gate`, 1, { [planks]: 2, stick: 4 });
  recipe(`${wood.id}_door`, 3, { [planks]: 6 });
  recipe(`${wood.id}_trapdoor`, 2, { [planks]: 6 });
  recipe(`${wood.id}_sign`, 3, { [planks]: 6, stick: 1 });
}

// Stone and common mineral families.
item("stone", "Камень", "stone"); recipe("stone", 1, { cobblestone: 1 }, "smelt");
item("smooth_stone", "Гладкий камень", "stone"); recipe("smooth_stone", 1, { stone: 1 }, "smelt");
item("stone_bricks", "Каменные кирпичи", "stone"); recipe("stone_bricks", 4, { stone: 4 }, "craft", { count: 1, inputs: { stone: 1 } });
item("cracked_stone_bricks", "Потрескавшиеся каменные кирпичи", "stone"); recipe("cracked_stone_bricks", 1, { stone_bricks: 1 }, "smelt");
item("mossy_cobblestone", "Замшелый булыжник", "stone"); recipe("mossy_cobblestone", 1, { cobblestone: 1, vine: 1 });
item("mossy_stone_bricks", "Замшелые каменные кирпичи", "stone"); recipe("mossy_stone_bricks", 1, { stone_bricks: 1, vine: 1 });
item("chiseled_stone_bricks", "Резные каменные кирпичи", "stone"); recipe("chiseled_stone_bricks", 1, { stone_brick_slab: 2 }, "craft", { count: 1, inputs: { stone_bricks: 1 } });
shapedFamily("cobblestone", "cobblestone", { stairs: "Ступени из булыжника", slab: "Плита из булыжника", wall: "Ограда из булыжника" }, "stone");
shapedFamily("stone", "stone", { stairs: "Каменные ступени", slab: "Каменная плита" }, "stone");
shapedFamily("stone_bricks", "stone_brick", { stairs: "Ступени из каменных кирпичей", slab: "Плита из каменных кирпичей", wall: "Ограда из каменных кирпичей" }, "stone");
shapedFamily("mossy_cobblestone", "mossy_cobblestone", { stairs: "Ступени из замшелого булыжника", slab: "Плита из замшелого булыжника", wall: "Ограда из замшелого булыжника" }, "stone");
shapedFamily("mossy_stone_bricks", "mossy_stone_brick", { stairs: "Ступени из замшелых каменных кирпичей", slab: "Плита из замшелых каменных кирпичей", wall: "Ограда из замшелых каменных кирпичей" }, "stone");
item("smooth_stone_slab", "Плита из гладкого камня", "stone"); recipe("smooth_stone_slab", 6, { smooth_stone: 3 }, "craft", { count: 2, inputs: { smooth_stone: 1 } });

for (const [id, name, inputs, count] of [
  ["diorite", "Диорит", { cobblestone: 2, nether_quartz: 2 }, 2],
  ["granite", "Гранит", { diorite: 1, nether_quartz: 1 }, 1],
  ["andesite", "Андезит", { diorite: 1, cobblestone: 1 }, 2],
] as const) {
  if (!recipes[id]) recipe(id, count, inputs);
  item(id, name, "stone");
  const polished = `polished_${id}`;
  item(polished, `Полированный ${name.toLowerCase()}`, "stone");
  recipe(polished, 4, { [id]: 4 }, "craft", { count: 1, inputs: { [id]: 1 } });
  shapedFamily(id, id, { stairs: `${name} — ступени`, slab: `${name} — плита`, wall: `${name} — ограда` }, "stone");
  shapedFamily(polished, polished, { stairs: `Полированный ${name.toLowerCase()} — ступени`, slab: `Полированный ${name.toLowerCase()} — плита` }, "stone");
}

// Sand, glass, clay, terracotta and concrete.
item("glass", "Стекло", "glass"); recipe("glass", 1, { sand: 1 }, "smelt");
item("glass_pane", "Стеклянная панель", "glass"); recipe("glass_pane", 16, { glass: 6 });
item("sandstone", "Песчаник", "stone"); recipe("sandstone", 1, { sand: 4 });
item("smooth_sandstone", "Гладкий песчаник", "stone"); recipe("smooth_sandstone", 1, { sandstone: 1 }, "smelt");
item("cut_sandstone", "Резной песчаник", "stone"); recipe("cut_sandstone", 4, { sandstone: 4 }, "craft", { count: 1, inputs: { sandstone: 1 } });
item("chiseled_sandstone", "Резной песчаник с орнаментом", "stone"); recipe("chiseled_sandstone", 1, { sandstone_slab: 2 }, "craft", { count: 1, inputs: { sandstone: 1 } });
shapedFamily("sandstone", "sandstone", { stairs: "Ступени из песчаника", slab: "Плита из песчаника", wall: "Ограда из песчаника" }, "stone");
shapedFamily("smooth_sandstone", "smooth_sandstone", { stairs: "Ступени из гладкого песчаника", slab: "Плита из гладкого песчаника" }, "stone");
shapedFamily("cut_sandstone", "cut_sandstone", { stairs: "Ступени из резного песчаника", slab: "Плита из резного песчаника" }, "stone");
item("clay", "Блок глины", "glass"); recipe("clay", 1, { clay_ball: 4 });
item("brick", "Кирпич (предмет)", "glass"); recipe("brick", 1, { clay_ball: 1 }, "smelt");
item("bricks", "Кирпичный блок", "stone"); recipe("bricks", 1, { brick: 4 });
shapedFamily("bricks", "brick", { stairs: "Кирпичные ступени", slab: "Кирпичная плита", wall: "Кирпичная ограда" }, "stone");
item("terracotta", "Терракота", "glass"); recipe("terracotta", 1, { clay: 1 }, "smelt");
item("concrete_powder", "Сухой бетон", "wool"); recipe("concrete_powder", 8, { sand: 4, gravel: 4, dye: 1 });
item("concrete", "Бетон", "wool"); recipe("concrete", 1, { concrete_powder: 1 }, "water");

// Nether quartz and nether bricks.
item("quartz_block", "Кварцевый блок", "nether"); recipe("quartz_block", 1, { nether_quartz: 4 });
item("quartz_bricks", "Кварцевые кирпичи", "nether"); recipe("quartz_bricks", 4, { quartz_block: 4 }, "craft", { count: 1, inputs: { quartz_block: 1 } });
item("smooth_quartz", "Гладкий кварц", "nether"); recipe("smooth_quartz", 1, { quartz_block: 1 }, "smelt");
item("quartz_pillar", "Кварцевая колонна", "nether"); recipe("quartz_pillar", 2, { quartz_block: 2 }, "craft", { count: 1, inputs: { quartz_block: 1 } });
item("chiseled_quartz_block", "Резной кварцевый блок", "nether"); recipe("chiseled_quartz_block", 1, { quartz_slab: 2 }, "craft", { count: 1, inputs: { quartz_block: 1 } });
shapedFamily("quartz_block", "quartz", { stairs: "Кварцевые ступени", slab: "Кварцевая плита" }, "nether");
shapedFamily("smooth_quartz", "smooth_quartz", { stairs: "Ступени из гладкого кварца", slab: "Плита из гладкого кварца" }, "nether");
item("nether_brick", "Незерский кирпич (предмет)", "nether"); recipe("nether_brick", 1, { netherrack: 1 }, "smelt");
item("nether_bricks", "Незерские кирпичи", "nether"); recipe("nether_bricks", 1, { nether_brick: 4 });
item("cracked_nether_bricks", "Потрескавшиеся незерские кирпичи", "nether"); recipe("cracked_nether_bricks", 1, { nether_bricks: 1 }, "smelt");
item("red_nether_bricks", "Красные незерские кирпичи", "nether"); recipe("red_nether_bricks", 1, { nether_wart: 2, nether_brick: 2 });
item("chiseled_nether_bricks", "Резные незерские кирпичи", "nether"); recipe("chiseled_nether_bricks", 1, { nether_brick_slab: 2 }, "craft", { count: 1, inputs: { nether_bricks: 1 } });
item("nether_brick_fence", "Ограда из незерских кирпичей", "nether"); recipe("nether_brick_fence", 6, { nether_bricks: 6 });
shapedFamily("nether_bricks", "nether_brick", { stairs: "Ступени из незерских кирпичей", slab: "Плита из незерских кирпичей", wall: "Ограда из незерских кирпичей" }, "nether");
shapedFamily("red_nether_bricks", "red_nether_brick", { stairs: "Ступени из красных незерских кирпичей", slab: "Плита из красных незерских кирпичей", wall: "Ограда из красных незерских кирпичей" }, "nether");

// Ocean monuments.
item("prismarine", "Призмарин", "ocean"); recipe("prismarine", 1, { prismarine_shard: 4 });
item("prismarine_bricks", "Призмариновые кирпичи", "ocean"); recipe("prismarine_bricks", 1, { prismarine_shard: 9 });
item("dark_prismarine", "Тёмный призмарин", "ocean"); recipe("dark_prismarine", 1, { prismarine_shard: 8, black_dye: 1 });
item("sea_lantern", "Морской фонарь", "light"); recipe("sea_lantern", 1, { prismarine_shard: 4, prismarine_crystal: 5 });
shapedFamily("prismarine", "prismarine", { stairs: "Призмариновые ступени", slab: "Призмариновая плита", wall: "Призмариновая ограда" }, "ocean");
shapedFamily("prismarine_bricks", "prismarine_brick", { stairs: "Ступени из призмариновых кирпичей", slab: "Плита из призмариновых кирпичей" }, "ocean");
shapedFamily("dark_prismarine", "dark_prismarine", { stairs: "Ступени из тёмного призмарина", slab: "Плита из тёмного призмарина" }, "ocean");

// Wool, lighting, storage and basic mechanisms.
item("white_wool", "Белая шерсть", "wool"); recipe("white_wool", 1, { string: 4 });
item("white_carpet", "Белый ковёр", "wool"); recipe("white_carpet", 3, { white_wool: 2 });
item("white_bed", "Белая кровать", "utility", 1); recipe("white_bed", 1, { white_wool: 3, planks: 3 });
item("torch", "Факел", "light"); recipe("torch", 4, { coal: 1, stick: 1 });
item("soul_torch", "Факел душ", "light"); recipe("soul_torch", 4, { coal: 1, stick: 1, soul_soil: 1 });
item("iron_nugget", "Железный самородок", "raw"); recipe("iron_nugget", 9, { iron_ingot: 1 });
item("lantern", "Фонарь", "light"); recipe("lantern", 1, { torch: 1, iron_nugget: 8 });
item("soul_lantern", "Фонарь душ", "light"); recipe("soul_lantern", 1, { soul_torch: 1, iron_nugget: 8 });
item("redstone_lamp", "Редстоун-лампа", "light"); recipe("redstone_lamp", 1, { redstone: 4, glowstone: 1 });
item("ladder", "Лестница", "utility"); recipe("ladder", 3, { stick: 7 });
item("chest", "Сундук", "utility"); recipe("chest", 1, { planks: 8 });
item("crafting_table", "Верстак", "utility"); recipe("crafting_table", 1, { planks: 4 });
item("furnace", "Печь", "utility"); recipe("furnace", 1, { cobblestone: 8 });
item("stonecutter", "Камнерез", "utility"); recipe("stonecutter", 1, { stone: 3, iron_ingot: 1 });
item("bookshelf", "Книжная полка", "utility"); recipe("bookshelf", 1, { planks: 6, book: 3 });
item("paper", "Бумага", "utility"); recipe("paper", 3, { sugar_cane: 3 });
item("book", "Книга", "utility"); recipe("book", 1, { paper: 3, leather: 1 });
item("iron_bars", "Железные прутья", "utility"); recipe("iron_bars", 16, { iron_ingot: 6 });
item("iron_block", "Железный блок", "utility"); recipe("iron_block", 1, { iron_ingot: 9 });
item("anvil", "Наковальня", "utility", 1); recipe("anvil", 1, { iron_block: 3, iron_ingot: 4 });
item("bucket", "Ведро", "utility", 16); recipe("bucket", 1, { iron_ingot: 3 });
item("minecart", "Вагонетка", "rail", 1); recipe("minecart", 1, { iron_ingot: 5 });
item("rail", "Рельсы", "rail"); recipe("rail", 16, { iron_ingot: 6, stick: 1 });
item("powered_rail", "Энергорельсы", "rail"); recipe("powered_rail", 6, { gold_ingot: 6, stick: 1, redstone: 1 });
item("detector_rail", "Нажимные рельсы", "rail"); recipe("detector_rail", 6, { iron_ingot: 6, stone_pressure_plate: 1, redstone: 1 });
item("activator_rail", "Активирующие рельсы", "rail"); recipe("activator_rail", 6, { iron_ingot: 6, stick: 2, redstone_torch: 1 });
item("redstone_torch", "Редстоун-факел", "redstone"); recipe("redstone_torch", 1, { redstone: 1, stick: 1 });
item("lever", "Рычаг", "redstone"); recipe("lever", 1, { stick: 1, cobblestone: 1 });
item("stone_pressure_plate", "Каменная нажимная плита", "redstone"); recipe("stone_pressure_plate", 1, { stone: 2 });
item("stone_button", "Каменная кнопка", "redstone", 64); recipe("stone_button", 1, { stone: 1 });
item("repeater", "Редстоун-повторитель", "redstone"); recipe("repeater", 1, { redstone_torch: 2, redstone: 1, stone: 3 });
item("comparator", "Редстоун-компаратор", "redstone"); recipe("comparator", 1, { redstone_torch: 3, nether_quartz: 1, stone: 3 });
item("piston", "Поршень", "redstone"); recipe("piston", 1, { planks: 3, cobblestone: 4, iron_ingot: 1, redstone: 1 });
item("sticky_piston", "Липкий поршень", "redstone"); recipe("sticky_piston", 1, { piston: 1, slimeball: 1 });
item("observer", "Наблюдатель", "redstone"); recipe("observer", 1, { cobblestone: 6, redstone: 2, nether_quartz: 1 });
item("hopper", "Воронка", "redstone"); recipe("hopper", 1, { iron_ingot: 5, chest: 1 });
item("dropper", "Выбрасыватель", "redstone"); recipe("dropper", 1, { cobblestone: 7, redstone: 1 });
item("bow", "Лук", "utility", 1); recipe("bow", 1, { stick: 3, string: 3 });
item("dispenser", "Раздатчик", "redstone"); recipe("dispenser", 1, { cobblestone: 7, bow: 1, redstone: 1 });
item("note_block", "Нотный блок", "redstone"); recipe("note_block", 1, { planks: 8, redstone: 1 });
item("hay_bale", "Сноп сена", "utility"); recipe("hay_bale", 1, { wheat: 9 });
item("target", "Мишень", "redstone"); recipe("target", 1, { redstone: 4, hay_bale: 2 });

export const ITEMS: Record<ItemId, Item> = items;
export const RECIPES: Record<ItemId, Recipe> = recipes;
export const TARGETS: ItemId[] = Object.keys(RECIPES).sort((a, b) => (ITEMS[a]?.name ?? a).localeCompare(ITEMS[b]?.name ?? b, "ru"));

export interface Breakdown {
  raw: Record<ItemId, number>;
  steps: { item: ItemId; crafts: number; produced: number; method: CraftMethod }[];
  smelts: number;
  surplus: Record<ItemId, number>;
}

function selectedRecipe(recipe: Recipe, useStonecutter: boolean): RecipeVariant & { method: CraftMethod } {
  if (useStonecutter && recipe.stonecutter) return { ...recipe.stonecutter, method: "stonecutter" };
  return { count: recipe.count, inputs: recipe.inputs, method: recipe.method };
}

/** Expand targets to raw materials, reusing every rounded-up leftover exactly once. */
export function breakdown(targets: Record<ItemId, number>, options: { stonecutter?: boolean } = {}): Breakdown {
  const raw: Record<ItemId, number> = {};
  const surplus: Record<ItemId, number> = {};
  const stepMap = new Map<ItemId, { crafts: number; produced: number; method: CraftMethod }>();
  let smelts = 0;

  const need = (id: ItemId, quantity: number, depth: number) => {
    if (quantity <= 0 || depth > 30) return;
    const base = RECIPES[id];
    if (!base) { raw[id] = (raw[id] ?? 0) + quantity; return; }
    const recipe = selectedRecipe(base, options.stonecutter === true);
    const have = surplus[id] ?? 0;
    const used = Math.min(have, quantity);
    surplus[id] = have - used;
    const remaining = quantity - used;
    if (remaining <= 0) return;
    const crafts = Math.ceil(remaining / recipe.count);
    const produced = crafts * recipe.count;
    surplus[id] = (surplus[id] ?? 0) + produced - remaining;
    const prev = stepMap.get(id) ?? { crafts: 0, produced: 0, method: recipe.method };
    stepMap.set(id, { crafts: prev.crafts + crafts, produced: prev.produced + produced, method: recipe.method });
    if (recipe.method === "smelt") smelts += crafts;
    for (const [input, amount] of Object.entries(recipe.inputs)) need(input, amount * crafts, depth + 1);
  };

  for (const [id, quantity] of Object.entries(targets)) {
    if (Number.isFinite(quantity)) need(id, Math.max(0, Math.floor(quantity)), 0);
  }
  for (const id of Object.keys(surplus)) if ((surplus[id] ?? 0) <= 0) delete surplus[id];
  return { raw, steps: [...stepMap.entries()].map(([itemId, step]) => ({ item: itemId, ...step })), smelts, surplus };
}

/** One coal or charcoal smelts eight items in a furnace. */
export function coalForSmelts(smelts: number): number {
  return Math.ceil(Math.max(0, smelts) / 8);
}

export type Modifier = "none" | "extended" | "strong";
export type Form = "drink" | "splash" | "lingering";

export interface Potion {
  id: string;
  name: string;
  /** Chain from awkward potion (or water bottle when base is "water"). */
  base: "awkward" | "water";
  steps: string[]; // ingredient names added after the base
  extended: boolean;
  strong: boolean;
  note?: string;
}

export const POTIONS: Potion[] = [
  { id: "swiftness", name: "Зелье стремительности", base: "awkward", steps: ["Сахар"], extended: true, strong: true },
  { id: "strength", name: "Зелье силы", base: "awkward", steps: ["Огненный порошок"], extended: true, strong: true },
  { id: "healing", name: "Зелье исцеления", base: "awkward", steps: ["Сверкающий ломтик арбуза"], extended: false, strong: true },
  { id: "fire_resistance", name: "Зелье огнестойкости", base: "awkward", steps: ["Сгусток магмы"], extended: true, strong: false },
  { id: "night_vision", name: "Зелье ночного зрения", base: "awkward", steps: ["Золотая морковь"], extended: true, strong: false },
  { id: "water_breathing", name: "Зелье подводного дыхания", base: "awkward", steps: ["Иглобрюх"], extended: true, strong: false },
  { id: "regeneration", name: "Зелье регенерации", base: "awkward", steps: ["Слеза гаста"], extended: true, strong: true },
  { id: "leaping", name: "Зелье прыгучести", base: "awkward", steps: ["Кроличья лапка"], extended: true, strong: true },
  { id: "slow_falling", name: "Зелье плавного падения", base: "awkward", steps: ["Мембрана фантома"], extended: true, strong: false },
  { id: "poison", name: "Зелье отравления", base: "awkward", steps: ["Паучий глаз"], extended: true, strong: true },
  { id: "invisibility", name: "Зелье невидимости", base: "awkward", steps: ["Золотая морковь", "Приготовленный паучий глаз"], extended: true, strong: false, note: "Сначала варится ночное зрение, затем добавляется приготовленный паучий глаз." },
  { id: "harming", name: "Зелье урона", base: "awkward", steps: ["Сверкающий ломтик арбуза", "Приготовленный паучий глаз"], extended: false, strong: true, note: "Можно также получить из зелья отравления." },
  { id: "slowness", name: "Зелье замедления", base: "awkward", steps: ["Сахар", "Приготовленный паучий глаз"], extended: true, strong: true, note: "Усиленная версия в Java — Замедление IV." },
  { id: "weakness", name: "Зелье слабости", base: "water", steps: ["Приготовленный паучий глаз"], extended: true, strong: false, note: "Единственное базовое зелье без адского нароста: глаз добавляется прямо в бутылку воды." },
  { id: "turtle_master", name: "Зелье черепашьей мощи", base: "awkward", steps: ["Черепаший панцирь"], extended: true, strong: true },
];

export const BATCH = 3; // bottles per brewing stand run
export const FUEL_PER_POWDER = 20; // brewing operations per blaze powder

export interface BrewPlan {
  valid: boolean;
  error?: string;
  bottles: number;
  batches: number;
  chain: string[];
  ingredients: Record<string, number>;
  operations: number;
  blazePowderFuel: number;
}

export function planBrew(potionId: string, modifier: Modifier, form: Form, bottlesWanted: number): BrewPlan {
  const p = POTIONS.find((x) => x.id === potionId);
  const empty: BrewPlan = { valid: false, bottles: 0, batches: 0, chain: [], ingredients: {}, operations: 0, blazePowderFuel: 0 };
  if (!p) return { ...empty, error: "Неизвестное зелье." };
  if (modifier === "extended" && !p.extended) return { ...empty, error: "У этого зелья нет продлённой версии (красная пыль не подействует)." };
  if (modifier === "strong" && !p.strong) return { ...empty, error: "У этого зелья нет усиленной версии II (светокаменная пыль не подействует)." };
  const bottles = Math.max(0, Math.floor(bottlesWanted));
  if (bottles === 0) return { ...empty, valid: true, error: "Укажите хотя бы одну бутылку." };

  const batches = Math.ceil(bottles / BATCH);
  const chain = ["Бутылка воды"];
  const steps: string[] = [];
  if (p.base === "awkward") steps.push("Адский нарост");
  steps.push(...p.steps);
  if (modifier === "extended") steps.push("Красная пыль");
  if (modifier === "strong") steps.push("Светокаменная пыль");
  if (form === "splash" || form === "lingering") steps.push("Порох");
  if (form === "lingering") steps.push("Драконье дыхание");
  chain.push(...steps);

  const ingredients: Record<string, number> = { "Стеклянная бутылка (с водой)": batches * BATCH };
  for (const s of steps) ingredients[s] = (ingredients[s] ?? 0) + batches;
  const operations = steps.length * batches;
  return { valid: true, bottles: batches * BATCH, batches, chain, ingredients, operations, blazePowderFuel: Math.ceil(operations / FUEL_PER_POWDER) };
}

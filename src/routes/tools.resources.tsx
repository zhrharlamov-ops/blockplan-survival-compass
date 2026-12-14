import { createFileRoute } from "@tanstack/react-router";
import { Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { Note, Panel, Stat, selectCls } from "@/components/site/ui";
import { fmt, stacksLabel, toInt } from "@/lib/mc/num";
import { ITEMS, ITEM_CATEGORIES, RECIPES, TARGETS, breakdown, coalForSmelts, type ItemCategory } from "@/lib/mc/recipes";

const FAQ = [
  { q: "Почему калькулятор просит больше, чем нужно?", a: "Крафт выдаёт фиксированное количество: например, из 6 досок получаются 4 ступени. Для 5 ступеней нужны 2 крафта и 8 ступеней на выходе. Три лишние показаны в остатках и могут быть использованы другими целями." },
  { q: "Как учитывается камнерез?", a: "Включите переключатель «Использовать камнерез». Для доступных каменных блоков калькулятор выберет рецепт камнереза: обычно 1 блок даёт 1 ступень или стену и 2 плиты. Дерево и рецепты, которых нет в камнерезе, по-прежнему считаются через верстак." },
  { q: "Сколько угля нужно на плавку?", a: "Один уголь или древесный уголь переплавляет 8 предметов в обычной печи. Калькулятор округляет количество вверх; время работы и скорость печей не рассчитываются." },
  { q: "Для какой версии указаны рецепты?", a: "Каталог рассчитан на vanilla Minecraft Java Edition 1.21–1.21.4. Это рецепты верстака, печи, камнереза и превращения сухого бетона в бетон водой; моды и Bedrock Edition не учитываются." },
  { q: "Почему бетон требует воды?", a: "Бетон не плавится: сухой бетон превращается в обычный при контакте с водой. Такой шаг отмечен отдельно, а вода не списывается как расходный материал." },
];

export const Route = createFileRoute("/tools/resources")({
  head: () => toolHead("resources", FAQ),
  component: Page,
});

type Row = { key: number; item: string; qty: string };
const DEFAULT_ROWS: Row[] = [
  { key: 1, item: "stone_bricks", qty: "256" },
  { key: 2, item: "stone_brick_stairs", qty: "64" },
  { key: 3, item: "glass_pane", qty: "48" },
];
const METHOD = { craft: "Верстак", smelt: "Печь", stonecutter: "Камнерез", water: "Контакт с водой" } as const;

function Page() {
  const [rows, setRows] = useState<Row[]>(DEFAULT_ROWS);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | ItemCategory>("all");
  const [useStonecutter, setUseStonecutter] = useState(true);
  const nextKey = useRef(4);
  const targets: Record<string, number> = {};
  for (const row of rows) targets[row.item] = (targets[row.item] ?? 0) + toInt(row.qty, 0, 1_000_000);
  const b = breakdown(targets, { stonecutter: useStonecutter });
  const coal = coalForSmelts(b.smelts);
  const q = query.trim().toLocaleLowerCase("ru");
  const filtered = TARGETS.filter((id) => {
    const item = ITEMS[id];
    if (!item || (category !== "all" && item.category !== category)) return false;
    return !q || `${item.name} ${id}`.toLocaleLowerCase("ru").includes(q);
  });
  const operationCount = (method: keyof typeof METHOD) => b.steps.filter((s) => s.method === method).reduce((sum, s) => sum + s.crafts, 0);
  const update = (key: number, patch: Partial<Row>) => setRows((current) => current.map((row) => row.key === key ? { ...row, ...patch } : row));
  const addItem = (id: string) => {
    setRows((current) => [...current, { key: nextKey.current++, item: id, qty: "64" }]);
  };
  const applyExample = (example: [string, string][]) => {
    setRows(example.map(([item, qty]) => ({ key: nextKey.current++, item, qty })));
  };

  return (
    <ToolPage slug="resources" faq={FAQ}
      intro="Выберите любые блоки из каталога vanilla Minecraft Java 1.21–1.21.4. Калькулятор разложит их до сырья, посчитает крафты, плавку, камнерез, топливо и остатки."
      explain={<>
        <h2>Как работает расчёт</h2>
        <p>Каждая цель раскладывается по рецептам до материалов без рецепта: брёвен, булыжника, песка, руды и других ресурсов. Количество операций округляется вверх. Если получилось больше промежуточного предмета, чем нужно, остаток сначала используется для следующих целей, а затем показывается отдельно.</p>
        <h3>Верстак или камнерез</h3>
        <p>Для каменных ступеней верстак обычно требует 6 блоков на 4 ступени, а камнерез — 1 блок на 1 ступень. Плита в камнерезе получается по 2 штуки из блока. Поэтому переключатель меняет не только описание шага, но и итоговое сырьё.</p>
        <p>Дубовые доски используются в общих рецептах вроде сундуков, кроватей и поршней. В игре их можно заменить другими подходящими досками; расчёт выбранной породы доступен для отдельных деревянных блоков.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Panel title="Добавить блок или предмет">
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px]">
              <div className="relative">
                <label htmlFor="item-search" className="sr-only">Поиск предмета</label>
                <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" aria-hidden />
                <input id="item-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Например: еловые или поршень" className="w-full rounded-md border border-input bg-background py-2.5 pl-10 pr-3 outline-hidden focus:border-primary" />
              </div>
              <div>
                <label htmlFor="item-category" className="sr-only">Категория предметов</label>
                <select id="item-category" value={category} onChange={(e) => setCategory(e.target.value as "all" | ItemCategory)} className={selectCls}>
                  <option value="all">Все категории</option>
                  {Object.entries(ITEM_CATEGORIES).filter(([id]) => id !== "raw").map(([id, name]) => <option key={id} value={id}>{name}</option>)}
                </select>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">Найдено: {filtered.length}. Нажмите на предмет, чтобы добавить его к расчёту.</p>
            <div className="mt-3 max-h-80 space-y-1 overflow-y-auto rounded-lg border border-border bg-background/50 p-2">
              {filtered.map((id) => {
                const item = ITEMS[id]!;
                return <button key={id} type="button" onClick={() => addItem(id)} className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-secondary">
                  <span><span className="block">{item.name}</span><span className="text-xs text-muted-foreground">{ITEM_CATEGORIES[item.category]}</span></span><Plus className="size-4 shrink-0 text-primary" aria-hidden />
                </button>;
              })}
              {filtered.length === 0 && <p className="p-4 text-sm text-muted-foreground">Ничего не найдено. Попробуйте другое название или категорию.</p>}
            </div>
          </Panel>
          <Panel title="Что строим">
            {rows.length > 0 ? <ul className="space-y-3">
              {rows.map((row) => (
                <li key={row.key} className="grid grid-cols-[minmax(0,1fr)_88px_auto] items-end gap-2">
                  <div>
                    <label htmlFor={`item-${row.key}`} className="sr-only">Блок</label>
                    <select id={`item-${row.key}`} value={row.item} onChange={(e) => update(row.key, { item: e.target.value })} className={selectCls}>
                      {TARGETS.map((id) => <option key={id} value={id}>{ITEMS[id]?.name ?? id}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`qty-${row.key}`} className="sr-only">Количество</label>
                    <input id={`qty-${row.key}`} type="number" inputMode="numeric" min={0} max={1000000} value={row.qty} onChange={(e) => update(row.key, { qty: e.target.value })} className="num-input w-full rounded-md border border-input bg-background px-3 py-2.5 outline-hidden focus:border-primary" />
                  </div>
                  <button type="button" onClick={() => setRows((current) => current.filter((x) => x.key !== row.key))} aria-label={`Удалить ${ITEMS[row.item]?.name ?? "строку"}`} className="rounded-md border border-border p-2.5 text-muted-foreground hover:border-destructive hover:text-destructive"><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul> : <p className="text-sm text-muted-foreground">Список пуст. Добавьте предмет из каталога или выберите пример ниже.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => applyExample([["stone_bricks", "256"], ["stone_brick_stairs", "64"], ["glass_pane", "48"]])} className="rounded-md border border-border px-3 py-2 text-sm hover:border-primary/50">Каменная постройка</button>
              <button type="button" onClick={() => applyExample([["spruce_stairs", "128"], ["spruce_slab", "256"], ["chest", "16"]])} className="rounded-md border border-border px-3 py-2 text-sm hover:border-primary/50">Деревянный склад</button>
              <button type="button" onClick={() => applyExample([["powered_rail", "24"], ["rail", "96"], ["redstone_torch", "24"]])} className="rounded-md border border-border px-3 py-2 text-sm hover:border-primary/50">Рельсовый участок</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
              <button type="button" onClick={() => setRows(DEFAULT_ROWS)} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"><RotateCcw className="size-4" /> Сбросить</button>
              {rows.length > 0 && <button type="button" onClick={() => setRows([])} className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground">Очистить</button>}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Количество от 0 до 1 000 000 на строку. Нечисловые и отрицательные значения считаются как 0.</p>
          </Panel>
        </div>
        <div className="space-y-6">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card p-4 text-sm">
            <input type="checkbox" checked={useStonecutter} onChange={(e) => setUseStonecutter(e.target.checked)} className="mt-0.5 size-4 accent-primary" />
            <span><span className="block font-medium">Использовать камнерез, где доступно</span><span className="mt-1 block text-xs text-muted-foreground">Сравните сырьё с включённым и выключенным переключателем.</span></span>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat accent label="Исходных материалов" value={fmt(Object.values(b.raw).reduce((a, v) => a + v, 0))} sub="предметов без рецептов" />
            <Stat label="Угля на плавку" value={fmt(coal)} sub={`${fmt(b.smelts)} плавок · 1 уголь = 8 предметов`} />
            <Stat label="Крафтов на верстаке" value={fmt(operationCount("craft"))} />
            <Stat label="Операций в камнерезе" value={fmt(operationCount("stonecutter"))} />
          </div>
          <Panel title="Сырьё для добычи">
            {Object.keys(b.raw).length === 0 ? <p className="text-sm text-muted-foreground">Добавьте блоки и укажите количество.</p> : (
              <ul className="divide-y divide-border text-sm">
                {Object.entries(b.raw).sort(([a], [c]) => (ITEMS[a]?.name ?? a).localeCompare(ITEMS[c]?.name ?? c, "ru")).map(([id, amount]) => (
                  <li key={id} className="flex justify-between gap-3 py-2"><span>{ITEMS[id]?.name ?? id}</span><span className="num-input text-right"><b>{fmt(amount)}</b> <span className="text-muted-foreground">· {stacksLabel(amount, ITEMS[id]?.stack ?? 64)}</span></span></li>
                ))}
              </ul>
            )}
          </Panel>
          {b.steps.length > 0 && <Panel title="Промежуточные шаги">
            <ul className="divide-y divide-border text-sm">
              {b.steps.map((step) => (
                <li key={step.item} className="flex justify-between gap-3 py-2">
                  <span>{ITEMS[step.item]?.name ?? step.item} <span className="block text-xs text-muted-foreground">{METHOD[step.method]}</span></span>
                  <span className="num-input shrink-0 text-right text-muted-foreground">{fmt(step.crafts)} × {fmt((useStonecutter && RECIPES[step.item]?.stonecutter) ? RECIPES[step.item]!.stonecutter!.count : RECIPES[step.item]?.count ?? 1)} = <b className="text-foreground">{fmt(step.produced)}</b></span>
                </li>
              ))}
            </ul>
          </Panel>}
          {operationCount("water") > 0 && <Note>Для бетона нужен контакт сухого бетона с водой: {fmt(operationCount("water"))} блоков. Вода не входит в список расходуемого сырья.</Note>}
          {Object.keys(b.surplus).length > 0 && <Note>Останется после всех целей: {Object.entries(b.surplus).map(([id, amount]) => `${ITEMS[id]?.name ?? id} — ${fmt(amount)}`).join(", ")}. Отрицательные остатки в расчёте не используются.</Note>}
        </div>
      </div>
    </ToolPage>
  );
}

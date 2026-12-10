import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { Note, Panel, Stat, selectCls } from "@/components/site/ui";
import { fmt, stacksLabel, toInt } from "@/lib/mc/num";
import { ITEMS, RECIPES, TARGETS, breakdown, coalForSmelts } from "@/lib/mc/recipes";

const FAQ = [
  { q: "Почему калькулятор просит больше, чем нужно?", a: "Крафт выдаёт фиксированное количество: например, 6 каменных кирпичей дают ровно 4 ступени. Если нужно 5 ступеней, придётся сделать 2 крафта и получить 8. Излишки показаны отдельно." },
  { q: "Учитывается ли камнерез?", a: "Нет, расчёт идёт по рецептам верстака и печи. Камнерез выгоднее для ступеней — он делает одну ступень из одного блока." },
  { q: "Сколько угля нужно на плавку?", a: "Один уголь или древесный уголь переплавляет 8 предметов. Калькулятор округляет вверх." },
  { q: "Можно ли посчитать несколько блоков сразу?", a: "Да, добавьте сколько угодно строк — промежуточные материалы суммируются, а излишки переиспользуются." },
];

export const Route = createFileRoute("/tools/resources")({
  head: () => toolHead("resources", FAQ),
  component: Page,
});

type Row = { key: number; item: string; qty: string };
const METHOD = { craft: "Верстак", smelt: "Печь", stonecutter: "Камнерез" } as const;

function Page() {
  const [rows, setRows] = useState<Row[]>([{ key: 1, item: "stone_bricks", qty: "256" }, { key: 2, item: "stone_brick_stairs", qty: "64" }, { key: 3, item: "glass_pane", qty: "48" }]);
  const [nextKey, setNextKey] = useState(4);
  const targets: Record<string, number> = {};
  for (const r of rows) targets[r.item] = (targets[r.item] ?? 0) + toInt(r.qty, 0, 1_000_000);
  const b = breakdown(targets);
  const coal = coalForSmelts(b.smelts);
  const update = (key: number, patch: Partial<Row>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <ToolPage slug="resources" faq={FAQ}
      intro="Добавьте блоки, которые нужны для постройки. Калькулятор разложит их до исходных материалов, посчитает крафты, плавку и уголь."
      explain={<>
        <h2>Как работает расчёт</h2>
        <p>Каждый блок раскладывается по рецепту до сырья, которое добывается напрямую: брёвна, булыжник, песок, гравий, глина. Количество крафтов округляется вверх, а излишки идут в зачёт следующих строк.</p>
        <p>Для дубовых досок можно использовать брёвна любой породы — рецепт одинаковый.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Panel title="Что строим">
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.key} className="grid grid-cols-[minmax(0,1fr)_96px_auto] items-end gap-2">
                <div>
                  <label htmlFor={`item-${r.key}`} className="sr-only">Блок</label>
                  <select id={`item-${r.key}`} value={r.item} onChange={(e) => update(r.key, { item: e.target.value })} className={selectCls}>
                    {TARGETS.map((t) => <option key={t} value={t}>{ITEMS[t]?.name ?? t}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor={`qty-${r.key}`} className="sr-only">Количество</label>
                  <input id={`qty-${r.key}`} type="number" inputMode="numeric" min={0} max={1000000} value={r.qty} onChange={(e) => update(r.key, { qty: e.target.value })}
                    className="num-input w-full rounded-md border border-input bg-background px-3 py-2.5 outline-hidden focus:border-primary" />
                </div>
                <button type="button" onClick={() => setRows(rows.filter((x) => x.key !== r.key))} aria-label="Удалить строку" className="rounded-md border border-border p-2.5 text-muted-foreground hover:border-destructive hover:text-destructive"><Trash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setRows([...rows, { key: nextKey, item: "planks", qty: "64" }]); setNextKey(nextKey + 1); }} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"><Plus className="size-4" /> Добавить блок</button>
            {rows.length > 0 && <button type="button" onClick={() => setRows([])} className="rounded-md border border-border px-3 py-2 text-sm text-muted-foreground hover:text-foreground">Очистить</button>}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Отрицательные и нечисловые значения считаются как 0.</p>
        </Panel>
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat accent label="Плавок в печи" value={fmt(b.smelts)} />
            <Stat label="Угля на плавку" value={fmt(coal)} sub="1 уголь = 8 предметов" />
          </div>
          <Panel title="Сырьё для добычи">
            {Object.keys(b.raw).length === 0 ? <p className="text-sm text-muted-foreground">Добавьте блоки и укажите количество.</p> : (
              <ul className="divide-y divide-border text-sm">
                {Object.entries(b.raw).map(([k, v]) => (
                  <li key={k} className="flex justify-between gap-3 py-2"><span>{ITEMS[k]?.name ?? k}</span><span className="num-input text-right"><b>{fmt(v)}</b> <span className="text-muted-foreground">· {stacksLabel(v, ITEMS[k]?.stack ?? 64)}</span></span></li>
                ))}
              </ul>
            )}
          </Panel>
          {b.steps.length > 0 && (
            <Panel title="Крафты и плавка">
              <ul className="divide-y divide-border text-sm">
                {b.steps.map((s) => (
                  <li key={s.item} className="flex justify-between gap-3 py-2">
                    <span>{ITEMS[s.item]?.name ?? s.item} <span className="text-xs text-muted-foreground">· {METHOD[s.method]}</span></span>
                    <span className="num-input text-right text-muted-foreground">{fmt(s.crafts)} × {RECIPES[s.item]?.count ?? 1} = <b className="text-foreground">{fmt(s.produced)}</b></span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {Object.keys(b.surplus).length > 0 && <Note>Останется лишним: {Object.entries(b.surplus).map(([k, v]) => `${ITEMS[k]?.name ?? k} — ${v}`).join(", ")}.</Note>}
        </div>
      </div>
    </ToolPage>
  );
}

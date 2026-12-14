import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { Note, NumberField, Panel, Stat } from "@/components/site/ui";
import { fmt, stacksLabel, toInt } from "@/lib/mc/num";
import { railLine } from "@/lib/mc/rails";
import { ITEMS, breakdown } from "@/lib/mc/recipes";

const FAQ = [
  { q: "Как задаётся положение энергорельс?", a: "Первая энергорельса ставится в начале линии, следующие — через указанный шаг. Например, для 100 блоков и шага 10 нужны 10 энергорельс и 90 обычных." },
  { q: "Зачем нужен редстоун-факел на каждую?", a: "Это простой и предсказуемый способ посчитать независимое питание каждой энергорельсы. В реальной постройке можно использовать рычаги, блоки редстоуна и общие линии питания — тогда факелов понадобится меньше или они не понадобятся." },
  { q: "Учитываются ли повороты и подъёмы?", a: "Нет. Расчёт описывает прямую плоскую линию и количество рельсовых блоков по её длине. Повороты, уклоны, станции, вагонетки и запас на обстановку добавляйте отдельно." },
];

export const Route = createFileRoute("/tools/rails")({ head: () => toolHead("rails", FAQ), component: Page });
function Page() {
  const [length, setLength] = useState("100"), [spacing, setSpacing] = useState("10"), [torches, setTorches] = useState(true);
  const result = railLine(toInt(length, 0, 100_000), toInt(spacing, 1, 100_000), torches);
  const materials = breakdown(result.targets);
  return <ToolPage slug="rails" faq={FAQ}
    intro="Рассчитайте прямую плоскую вагонеточную линию: обычные рельсы, энергорельсы с выбранным шагом, редстоун-факелы и материалы для крафта."
    explain={<><h2>Формула линии</h2><p>Число энергорельс — длина, делённая на шаг и округлённая вверх. Остальные позиции занимают обычные рельсы. При нулевой длине результат равен нулю; шаг меньше одного блока автоматически становится равным одному.</p><h3>Материалы учитывают размер партии</h3><p>Из одного рецепта получаются 16 обычных или 6 энергорельс. Поэтому калькулятор округляет крафты вверх, а остатки одного типа рельсов не превращает в другой тип.</p></>}>
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <Panel title="Параметры линии">
        <NumberField id="rail-length" label="Длина линии" value={length} onChange={setLength} max={100_000} unit="блоков" />
        <div className="mt-4"><NumberField id="rail-spacing" label="Энергорельса каждые" value={spacing} onChange={setSpacing} min={1} max={100_000} unit="блоков" hint="Первая энергорельса находится в начале линии." /></div>
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={torches} onChange={(e) => setTorches(e.target.checked)} className="size-4 accent-primary" />Один редстоун-факел на энергорельсу</label>
        <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => { setLength("100"); setSpacing("10"); }} className="rounded-md border border-border px-3 py-2 text-sm">100 / шаг 10</button><button type="button" onClick={() => { setLength("500"); setSpacing("20"); }} className="rounded-md border border-border px-3 py-2 text-sm">500 / шаг 20</button><button type="button" onClick={() => { setLength("0"); setSpacing("10"); }} className="rounded-md border border-border px-3 py-2 text-sm">Сброс длины</button></div>
      </Panel>
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2"><Stat accent label="Обычные рельсы" value={fmt(result.regular)} sub={stacksLabel(result.regular)} /><Stat label="Энергорельсы" value={fmt(result.powered)} sub={stacksLabel(result.powered)} /><Stat label="Редстоун-факелы" value={fmt(result.redstoneTorches)} /><Stat label="Всего рельсовых блоков" value={fmt(result.regular + result.powered)} /></div>
        <Panel title="Сырьё для крафта">{Object.keys(materials.raw).length === 0 ? <p className="text-sm text-muted-foreground">Укажите длину больше нуля.</p> : <ul className="divide-y divide-border text-sm">{Object.entries(materials.raw).map(([id, amount]) => <li key={id} className="flex justify-between gap-3 py-2"><span>{ITEMS[id]?.name ?? id}</span><span className="num-input text-right"><b>{fmt(amount)}</b> <span className="text-muted-foreground">· {stacksLabel(amount, ITEMS[id]?.stack ?? 64)}</span></span></li>)}</ul>}</Panel>
        {Object.keys(materials.surplus).length > 0 && <Note>Из-за размера рецептов останется: {Object.entries(materials.surplus).map(([id, amount]) => `${ITEMS[id]?.name ?? id} — ${fmt(amount)}`).join(", ")}.</Note>}
        <Note>Это спецификация прямой плоской линии, а не расчёт скорости вагонетки. Для подъёмов и станций выбирайте шаг питания по своей конструкции и проверяйте её в игре.</Note>
      </div>
    </div>
  </ToolPage>;
}

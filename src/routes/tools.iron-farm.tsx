import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { Note, NumberField, Panel, Stat, selectCls } from "@/components/site/ui";
import { ironFarmSpec, type FarmBlock } from "@/lib/mc/ironFarm";
import { fmt, stacksLabel, toInt } from "@/lib/mc/num";
import { ITEMS, breakdown, coalForSmelts } from "@/lib/mc/recipes";

const FAQ = [
  { q: "Это универсальный расчёт любой железной фермы?", a: "Нет. Это ориентировочная спецификация простой эталонной схемы BlockPlan: один модуль содержит 3 жителей, 3 кровати и одного зомби. Другие конструкции могут использовать иное число жителей, платформ, воронок и блоков." },
  { q: "Почему указаны именно такие объёмы блоков?", a: "Они описывают выбранный компактный модуль с камерами, платформой и общей зоной сбора, включая небольшой запас полноблоков. Это строительная смета, а не требование игровой механики; адаптируйте её к своему чертежу." },
  { q: "Что не входит в список материалов?", a: "Жители и зомби не являются предметами. Вода и лава учтены отдельно как содержимое многоразовых вёдер. Временные опоры, транспортировка мобов, безопасность площадки и защита от спауна вне фермы зависят от мира." },
  { q: "Гарантирует ли список работу фермы?", a: "Нет: работоспособность зависит от версии, расположения кроватей и жителей, линии видимости, зоны спауна, расстояния от деревень и других условий. Сначала проверьте один модуль в тестовом мире вашей версии Java Edition." },
];

export const Route = createFileRoute("/tools/iron-farm")({ head: () => toolHead("iron-farm", FAQ), component: Page });
function Page() {
  const [modules, setModules] = useState("1"), [block, setBlock] = useState<FarmBlock>("stone_bricks");
  const spec = ironFarmSpec(toInt(modules, 1, 8), block);
  const raw = breakdown(spec.targets, { stonecutter: true });
  return <ToolPage slug="iron-farm" faq={FAQ}
    intro="Оцените материалы для простой железной фермы из 1–8 одинаковых модулей. Это смета конкретной конструкции BlockPlan, а не универсальная формула для всех ферм."
    explain={<><h2>Что принято за один модуль</h2><p>Эталонный модуль рассчитан на 3 жителей и 3 кровати, одного зомби для запуска паники, камеры и платформу спауна. Модули используют общую зону сбора. Количество големов и скорость производства намеренно не обещаются: они зависят от условий конкретного мира.</p><h3>Как пользоваться сметой</h3><p>Сначала соберите один модуль по проверенному чертежу для вашей версии. Список помогает подготовить ресурсы, но не заменяет схему размещения кроватей, рабочих мест, воды, лавы и зомби. Полноблоки можно выбрать из трёх вариантов; остальные материалы не меняются.</p></>}>
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <Panel title="Размер конструкции">
        <NumberField id="farm-modules" label="Количество одинаковых модулей" value={modules} onChange={setModules} min={1} max={8} unit="шт." hint="1 модуль = 3 жителя, 3 кровати, 1 зомби." />
        <label htmlFor="farm-block" className="mb-1.5 mt-4 block text-sm font-medium">Основные полноблоки</label>
        <select id="farm-block" value={block} onChange={(e) => setBlock(e.target.value as FarmBlock)} className={selectCls}><option value="stone_bricks">Каменные кирпичи</option><option value="cobblestone">Булыжник</option><option value="planks">Дубовые доски</option></select>
        <div className="mt-5 flex gap-2"><button type="button" onClick={() => setModules("1")} className="rounded-md border border-border px-3 py-2 text-sm">1 модуль</button><button type="button" onClick={() => setModules("4")} className="rounded-md border border-border px-3 py-2 text-sm">4 модуля</button></div>
        <div className="mt-5"><Note>Перед большой постройкой проверьте механику на одном модуле в копии мира. Не размещайте ферму рядом с существующей деревней.</Note></div>
      </Panel>
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-3"><Stat accent label="Модулей" value={fmt(spec.modules)} /><Stat label="Жителей и кроватей" value={`${fmt(spec.villagers)} / ${fmt(spec.beds)}`} sub="нужно завести и разместить" /><Stat label="Зомби" value={fmt(spec.zombies)} sub="по одному на модуль" /></div>
        <Panel title="Материалы по спецификации"><ul className="divide-y divide-border text-sm">{Object.entries(spec.targets).map(([id, amount]) => <li key={id} className="flex justify-between gap-3 py-2"><span>{ITEMS[id]?.name ?? id}</span><span className="num-input text-right"><b>{fmt(amount)}</b> <span className="text-muted-foreground">· {stacksLabel(amount, ITEMS[id]?.stack ?? 64)}</span></span></li>)}</ul></Panel>
        <Panel title="Исходные материалы с учётом крафта"><ul className="divide-y divide-border text-sm">{Object.entries(raw.raw).map(([id, amount]) => <li key={id} className="flex justify-between gap-3 py-2"><span>{ITEMS[id]?.name ?? id}</span><span className="num-input text-right"><b>{fmt(amount)}</b> <span className="text-muted-foreground">· {stacksLabel(amount, ITEMS[id]?.stack ?? 64)}</span></span></li>)}</ul>{raw.smelts > 0 && <p className="mt-4 text-sm text-muted-foreground">Плавок: {fmt(raw.smelts)}; угля при использовании обычной печи: {fmt(coalForSmelts(raw.smelts))}.</p>}</Panel>
        <Panel title="Отдельно подготовить"><ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">{spec.reusable.map((entry) => <li key={entry}>{entry}</li>)}</ul></Panel>
      </div>
    </div>
  </ToolPage>;
}

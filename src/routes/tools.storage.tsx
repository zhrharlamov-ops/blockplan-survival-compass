import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { NumberField, Note, Panel, Stat, selectCls } from "@/components/site/ui";
import { fmt, toInt } from "@/lib/mc/num";
import { storageFor } from "@/lib/mc/storage";

const FAQ = [
  { q: "Сколько предметов помещается в шалкер?", a: "27 слотов: 1728 предметов по 64 в стаке, 432 по 16 или 27 нестакающихся." },
  { q: "Сколько вмещает двойной сундук с шалкерами?", a: "54 полных шалкера — это 93 312 предметов, складывающихся по 64." },
  { q: "Можно ли положить шалкер в шалкер?", a: "Нет, шалкеры нельзя вкладывать друг в друга. Их можно хранить в сундуках, бочках и эндер-сундуке." },
];

export const Route = createFileRoute("/tools/storage")({
  head: () => toolHead("storage", FAQ),
  component: Page,
});

function Page() {
  const [items, setItems] = useState("10000");
  const [stack, setStack] = useState(64);
  const r = storageFor(toInt(items, 0, 100_000_000), stack);

  return (
    <ToolPage slug="storage" faq={FAQ}
      intro="Введите количество предметов и размер стака — узнайте, сколько слотов, сундуков и шалкеров они займут."
      explain={<>
        <h2>Как считается вместимость</h2>
        <p>Сначала предметы делятся на слоты (неполный стак тоже занимает слот), затем слоты — на контейнеры с округлением вверх. Последний контейнер может быть заполнен не полностью.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title="Предметы">
          <NumberField id="items" label="Количество предметов" value={items} onChange={setItems} max={100_000_000} unit="шт." />
          <label htmlFor="stack" className="mb-1.5 mt-4 block text-sm font-medium">Размер стака</label>
          <select id="stack" value={stack} onChange={(e) => setStack(Number(e.target.value))} className={selectCls}>
            <option value={64}>64 — большинство блоков и ресурсов</option>
            <option value={16}>16 — жемчуг, яйца, снежки, таблички</option>
            <option value={1}>1 — инструменты, броня, зелья</option>
          </select>
        </Panel>
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat accent label="Слотов" value={fmt(r.slots)} sub={stack > 1 ? `${fmt(r.fullStacks)} полных стаков${r.rest ? ` + ${r.rest}` : ""}` : undefined} />
            <Stat label="Шалкеров" value={fmt(r.containers.find((c) => c.id === "shulker")?.count ?? 0)} />
            <Stat label="Двойных сундуков с шалкерами" value={fmt(r.shulkersInDouble)} />
          </div>
          <Panel title="По контейнерам">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase tracking-wide text-muted-foreground"><th className="py-2 font-medium">Контейнер</th><th className="py-2 text-right font-medium">Вмещает</th><th className="py-2 text-right font-medium">Нужно</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {r.containers.map((c) => (
                    <tr key={c.id}><td className="py-2.5">{c.name}</td><td className="num-input py-2.5 text-right text-muted-foreground">{fmt(c.perContainer)}</td><td className="num-input py-2.5 text-right font-semibold">{fmt(c.count)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
          <Note>Эндер-сундук тоже имеет 27 слотов, но он общий для всех эндер-сундуков игрока, поэтому не увеличивает общий объём хранилища.</Note>
        </div>
      </div>
    </ToolPage>
  );
}

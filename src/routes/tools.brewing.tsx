import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { NumberField, Note, Panel, Stat, selectCls } from "@/components/site/ui";
import { POTIONS, planBrew, type Form, type Modifier } from "@/lib/mc/brewing";
import { fmt, toInt } from "@/lib/mc/num";

const FAQ = [
  { q: "Сколько зелий варится за раз?", a: "Варочная стойка вмещает три бутылки, и один ингредиент обрабатывает все три одновременно. Поэтому калькулятор округляет количество вверх до кратного трём." },
  { q: "На сколько хватает огненного порошка?", a: "Один огненный порошок в слоте топлива даёт 20 циклов варки. Каждый добавленный ингредиент — это один цикл." },
  { q: "Можно ли сделать зелье одновременно продлённым и усиленным?", a: "Нет. Красная пыль и светокаменная пыль взаимоисключающие: добавление одной отменяет другую." },
  { q: "Почему для некоторых зелий нельзя выбрать усиление?", a: "Например, у огнестойкости, ночного зрения, невидимости и подводного дыхания в ванильной игре нет версии II. Калькулятор не позволит запланировать несуществующее зелье." },
];

export const Route = createFileRoute("/tools/brewing")({
  head: () => toolHead("brewing", FAQ),
  component: Page,
});

function Page() {
  const [potion, setPotion] = useState("swiftness");
  const [mod, setMod] = useState<Modifier>("none");
  const [form, setForm] = useState<Form>("drink");
  const [qty, setQty] = useState("3");
  const p = POTIONS.find((x) => x.id === potion);
  const plan = planBrew(potion, mod, form, toInt(qty, 0, 3000));

  const onPotion = (id: string) => {
    setPotion(id);
    const np = POTIONS.find((x) => x.id === id);
    if (np && ((mod === "extended" && !np.extended) || (mod === "strong" && !np.strong))) setMod("none");
  };

  return (
    <ToolPage slug="brewing" faq={FAQ}
      intro="Выберите зелье, модификатор и форму. Планировщик покажет порядок варки, ингредиенты на нужное количество бутылок и сколько огненного порошка уйдёт на топливо."
      explain={<>
        <h2>Как планировать варку</h2>
        <p>Каждая строка цепочки — отдельный цикл варки. Все ингредиенты указаны <strong>на всю партию</strong>: один ингредиент на каждые три бутылки.</p>
        <p>Сложные ингредиенты нужно скрафтить заранее: сверкающий ломтик арбуза и золотая морковь требуют по 8 золотых самородков, приготовленный паучий глаз — паучий глаз, коричневый гриб и сахар, сгусток магмы — слизь и огненный порошок.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title="Что варим">
          <label htmlFor="potion" className="mb-1.5 block text-sm font-medium">Зелье</label>
          <select id="potion" value={potion} onChange={(e) => onPotion(e.target.value)} className={selectCls}>
            {POTIONS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
          <label htmlFor="mod" className="mb-1.5 mt-4 block text-sm font-medium">Модификатор</label>
          <select id="mod" value={mod} onChange={(e) => setMod(e.target.value as Modifier)} className={selectCls}>
            <option value="none">Без модификатора</option>
            <option value="extended" disabled={!p?.extended}>Продлённое (красная пыль){!p?.extended ? " — недоступно" : ""}</option>
            <option value="strong" disabled={!p?.strong}>Усиленное II (светокаменная пыль){!p?.strong ? " — недоступно" : ""}</option>
          </select>
          <label htmlFor="form" className="mb-1.5 mt-4 block text-sm font-medium">Форма</label>
          <select id="form" value={form} onChange={(e) => setForm(e.target.value as Form)} className={selectCls}>
            <option value="drink">Обычное (питьевое)</option>
            <option value="splash">Взрывное (порох)</option>
            <option value="lingering">Оседающее (порох + драконье дыхание)</option>
          </select>
          <div className="mt-4"><NumberField id="qty" label="Сколько бутылок нужно" value={qty} onChange={setQty} min={0} max={3000} unit="шт." /></div>
        </Panel>
        <div className="space-y-6">
          {plan.error && <Note>{plan.error}</Note>}
          {plan.valid && plan.bottles > 0 && <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat accent label="Партий" value={fmt(plan.batches)} sub={`получится ${fmt(plan.bottles)} бутылок`} />
              <Stat label="Циклов варки" value={fmt(plan.operations)} />
              <Stat label="Огненный порошок (топливо)" value={fmt(plan.blazePowderFuel)} sub="1 порошок = 20 циклов" />
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <Panel title="Порядок варки">
                <ol className="space-y-1">
                  {plan.chain.map((s, i) => (
                    <li key={`${s}-${i}`}>
                      {i > 0 && <ArrowDown className="mx-auto my-1 size-4 text-muted-foreground" aria-hidden />}
                      <div className={`rounded-md border px-3 py-2 text-sm ${i === 0 ? "border-border bg-background" : "border-primary/30 bg-primary/5"}`}>
                        <span className="num-input mr-2 text-xs text-muted-foreground">{i === 0 ? "старт" : `шаг ${i}`}</span>{s}
                      </div>
                    </li>
                  ))}
                </ol>
              </Panel>
              <Panel title="Ингредиенты на всю партию">
                <ul className="divide-y divide-border text-sm">
                  {Object.entries(plan.ingredients).map(([k, v]) => (
                    <li key={k} className="flex justify-between gap-3 py-2"><span>{k}</span><span className="num-input font-semibold">{fmt(v)}</span></li>
                  ))}
                  <li className="flex justify-between gap-3 py-2 text-muted-foreground"><span>Огненный порошок (топливо)</span><span className="num-input">{fmt(plan.blazePowderFuel)}</span></li>
                </ul>
              </Panel>
            </div>
            {p?.note && <Note>{p.note}</Note>}
          </>}
        </div>
      </div>
    </ToolPage>
  );
}

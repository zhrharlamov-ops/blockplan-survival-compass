import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { NumberField, Note, Panel, Stat } from "@/components/site/ui";
import { BEACON_LEVELS, beaconBlocks, beaconIngots, beaconLayers } from "@/lib/mc/beacon";
import { fmt, stacksLabel, toInt } from "@/lib/mc/num";

const FAQ = [
  { q: "Сколько блоков нужно на полный маяк?", a: "Пирамида 4-го уровня состоит из 164 блоков: 81 + 49 + 25 + 9. Это 1476 слитков или драгоценных камней." },
  { q: "Можно ли смешивать разные блоки в пирамиде?", a: "Да. Железные, золотые, изумрудные, алмазные и незеритовые блоки можно комбинировать в любых сочетаниях — эффекты от этого не меняются." },
  { q: "Влияет ли материал на силу маяка?", a: "Нет. Радиус и набор эффектов зависят только от уровня пирамиды. Материал влияет лишь на стоимость и внешний вид." },
  { q: "Что ещё нужно, чтобы включить эффект?", a: "Положите в интерфейс маяка один слиток железа, золота, изумруд, алмаз или незеритовый слиток и выберите эффект. Луч должен беспрепятственно уходить в небо." },
];

export const Route = createFileRoute("/tools/beacon")({
  head: () => toolHead("beacon", FAQ),
  component: Page,
});

const MATERIALS = ["Железо", "Золото", "Изумруды", "Алмазы", "Незерит"];

function Page() {
  const [level, setLevel] = useState(4);
  const [have, setHave] = useState("0");
  const [mat, setMat] = useState("Железо");
  const total = beaconBlocks(level);
  const haveN = toInt(have, 0, total);
  const missing = total - haveN;
  const ingots = beaconIngots(level, haveN);
  const info = BEACON_LEVELS.find((l) => l.level === level);

  return (
    <ToolPage slug="beacon" faq={FAQ}
      intro="Выберите уровень пирамиды — калькулятор покажет количество блоков по слоям, слитки для крафта, радиус и открываемые эффекты."
      explain={<>
        <h2>Как считается пирамида</h2>
        <p>Каждый уровень добавляет снизу квадратный слой: 3×3, 5×5, 7×7 и 9×9. Слои считаются сверху вниз, маяк ставится на верхний слой. Каждый минеральный блок крафтится из 9 слитков или камней.</p>
        <p>Если часть пирамиды уже построена, укажите имеющиеся блоки — калькулятор вычтет их и покажет, сколько осталось добыть.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title="Параметры">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Уровень пирамиды</legend>
            <div className="grid grid-cols-4 gap-2" role="radiogroup">
              {[1, 2, 3, 4].map((l) => (
                <button key={l} type="button" role="radio" aria-checked={level === l} onClick={() => setLevel(l)}
                  className={`rounded-md border py-3 font-display text-lg ${level === l ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/50"}`}>{l}</button>
              ))}
            </div>
          </fieldset>
          <label htmlFor="mat" className="mb-1.5 mt-5 block text-sm font-medium">Материал</label>
          <select id="mat" value={mat} onChange={(e) => setMat(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2.5 outline-hidden focus:border-primary">
            {MATERIALS.map((m) => <option key={m}>{m}</option>)}
          </select>
          <div className="mt-5"><NumberField id="have" label="Уже есть блоков" value={have} onChange={setHave} max={total} unit="бл." /></div>
        </Panel>
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat accent label="Осталось блоков" value={fmt(missing)} sub={stacksLabel(missing)} />
            <Stat label={mat === "Незерит" ? "Незеритовых слитков" : mat === "Изумруды" || mat === "Алмазы" ? "Камней" : "Слитков"} value={fmt(ingots)} sub={stacksLabel(ingots)} />
            <Stat label="Радиус действия" value={`${info?.range ?? 0} бл.`} sub={`всего в пирамиде: ${total}`} />
          </div>
          <Panel title="Слои пирамиды">
            <ul className="space-y-2">
              {beaconLayers(level).map((l) => (
                <li key={l.layer} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-sm text-muted-foreground">Слой {l.layer}</span>
                  <div className="h-7 rounded bg-primary/20 pixel-bevel" style={{ width: `${(l.side / 9) * 100}%` }} aria-hidden />
                  <span className="num-input shrink-0 text-sm">{l.side}×{l.side} = {l.blocks}</span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Эффекты на этом уровне">
            <ul className="space-y-1.5 text-sm">
              {BEACON_LEVELS.filter((l) => l.level <= level).map((l) => <li key={l.level}><span className="text-primary">Ур. {l.level}:</span> {l.powers}</li>)}
            </ul>
          </Panel>
          <Note>Для активации эффекта понадобится ещё 1 слиток или камень в слоте оплаты. Сам маяк: звезда Незера, 3 обсидиана, 5 стекла.</Note>
        </div>
      </div>
    </ToolPage>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { NumberField, Note, Panel, Stat } from "@/components/site/ui";
import { fmt, toInt } from "@/lib/mc/num";
import { enchantXpSpent, priorWorkPenalty, totalXpForLevel, xpBetween, xpToNextLevel } from "@/lib/mc/xp";

const FAQ = [
  { q: "Сколько очков опыта нужно до 30 уровня?", a: "С нуля — 1395 очков опыта. Для сравнения, до 15 уровня нужно всего 315." },
  { q: "Сколько уровней тратит стол зачарования?", a: "Предложение в верхней строке списывает 1 уровень, в средней — 2, в нижней — 3, плюс столько же лазурита. Требуемый уровень (до 30) при этом должен быть у вас в наличии." },
  { q: "Что означает «Слишком дорого!»?", a: "В режиме выживания наковальня отказывает, если стоимость операции 40 уровней или больше. Стоимость растёт из-за штрафа за повторную работу." },
  { q: "Точны ли расчёты?", a: "Формулы уровней — из Minecraft Java Edition 1.8 и новее. Стоимость наковальни зависит также от конкретных чар, поэтому здесь показан только штраф за повторную работу, а не полная цена." },
];

export const Route = createFileRoute("/tools/xp")({
  head: () => toolHead("xp", FAQ),
  component: Page,
});

function Page() {
  const [from, setFrom] = useState("0");
  const [to, setTo] = useState("30");
  const [uses, setUses] = useState("0");
  const F = toInt(from, 0, 10000), T = toInt(to, 0, 10000), U = toInt(uses, 0, 10);
  const lo = Math.min(F, T), hi = Math.max(F, T);
  const diff = xpBetween(lo, hi);
  const penalty = priorWorkPenalty(U);
  const nextPenalty = priorWorkPenalty(U + 1);

  return (
    <ToolPage slug="xp" faq={FAQ}
      intro="Переведите уровни в очки опыта, посмотрите реальную цену зачарования на столе и как растёт штраф наковальни после каждой операции."
      explain={<>
        <h2>Формулы опыта (Java Edition)</h2>
        <p>Очки опыта до следующего уровня: <strong>2L + 7</strong> для уровней 0–15, <strong>5L − 38</strong> для 16–30 и <strong>9L − 158</strong> для 31 и выше, где L — текущий уровень.</p>
        <p>Штраф повторной работы на наковальне после n операций равен <strong>2ⁿ − 1</strong> уровней. Полная цена операции включает ещё стоимость самих чар и переименования, поэтому мы не выдаём её за точную.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Уровни → очки опыта">
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="from" label="С уровня" value={from} onChange={setFrom} max={10000} unit="ур." />
            <NumberField id="to" label="До уровня" value={to} onChange={setTo} max={10000} unit="ур." />
          </div>
          {F > T && <p className="mt-2 text-xs text-warning">Начальный уровень выше конечного — показана разница между ними.</p>}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Stat accent label="Нужно очков опыта" value={fmt(diff)} sub={`с ${lo} до ${hi} уровня`} />
            <Stat label="Следующий уровень" value={fmt(xpToNextLevel(lo))} sub={`очков с ${lo} до ${lo + 1}`} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Всего опыта на {hi} уровне: {fmt(totalXpForLevel(hi))} очков.</p>
        </Panel>
        <Panel title="Стол зачарования на 30 уровне">
          <ul className="space-y-2 text-sm">
            {([1, 2, 3] as const).map((slot) => (
              <li key={slot} className="flex items-center justify-between rounded-md border border-border bg-background/60 px-3 py-2.5">
                <span>Строка {slot}: −{slot} ур. и {slot} лазурит</span>
                <span className="num-input text-primary">{fmt(enchantXpSpent(30, slot))} очков</span>
              </li>
            ))}
          </ul>
          <Note>Предложения уровня 30 появляются только с 15 книжными полками вокруг стола (с одним блоком воздуха между ними и столом).</Note>
        </Panel>
        <Panel title="Штраф наковальни" className="lg:col-span-2">
          <div className="grid gap-5 sm:grid-cols-[240px_minmax(0,1fr)]">
            <NumberField id="uses" label="Предмет уже был на наковальне" value={uses} onChange={setUses} max={10} unit="раз" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="Текущий штраф" value={`${penalty} ур.`} />
              <Stat accent={nextPenalty < 40} label="После следующей операции" value={`${nextPenalty} ур.`} sub={nextPenalty >= 40 ? "только штраф уже ≥ 40 — «Слишком дорого!»" : "плюс стоимость чар"} />
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2" aria-label="Рост штрафа">
            {Array.from({ length: 7 }, (_, n) => (
              <span key={n} className={`num-input rounded px-2.5 py-1 text-xs ${n === U ? "bg-primary text-primary-foreground" : priorWorkPenalty(n) >= 40 ? "bg-destructive/20 text-destructive" : "bg-secondary"}`}>{n}: {priorWorkPenalty(n)}</span>
            ))}
          </div>
        </Panel>
      </div>
    </ToolPage>
  );
}

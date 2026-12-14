import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { Note, NumberField, Panel, Stat, selectCls } from "@/components/site/ui";
import { convertPoint, coordinateDifference, horizontalDistance, type CoordinateDirection } from "@/lib/mc/coordinates";
import { fmt, toInt } from "@/lib/mc/num";

const FAQ = [
  { q: "Как перевести координаты в Незер?", a: "Разделите X и Z верхнего мира на 8. Например, точка 800 / −400 соответствует 100 / −50 в Незере. Координата Y при таком пересчёте не меняется." },
  { q: "Как перевести координаты из Незера?", a: "Умножьте X и Z на 8. Если строите портал в верхнем мире по точке из Незера, результат уже будет целым." },
  { q: "Почему портал всё равно связался неправильно?", a: "Калькулятор показывает идеальные математические координаты, но игра ищет существующие порталы в области и выбирает подходящий по своим правилам. Проверьте близлежащие порталы, обе рамки и фактические координаты; Y тоже важна при поиске." },
  { q: "Как округляются дробные значения?", a: "При делении на 8 результат округляется до ближайшего целого блока. Рядом показано точное значение: вы можете сместить рамку на блок, если ландшафт или соседний портал мешает." },
];

export const Route = createFileRoute("/tools/coordinates")({ head: () => toolHead("coordinates", FAQ), component: Page });

function PointFields({ prefix, x, z, setX, setZ }: { prefix: string; x: string; z: string; setX: (v: string) => void; setZ: (v: string) => void }) {
  return <div className="grid grid-cols-2 gap-4"><NumberField id={`${prefix}-x`} label="X" value={x} onChange={setX} min={-30_000_000} max={30_000_000} /><NumberField id={`${prefix}-z`} label="Z" value={z} onChange={setZ} min={-30_000_000} max={30_000_000} /></div>;
}

function Page() {
  const [direction, setDirection] = useState<CoordinateDirection>("toNether");
  const [x, setX] = useState("800"), [z, setZ] = useState("-400");
  const [showSecond, setShowSecond] = useState(true);
  const [x2, setX2] = useState("1200"), [z2, setZ2] = useState("-400");
  const start = { x: toInt(x, -30_000_000, 30_000_000), z: toInt(z, -30_000_000, 30_000_000) };
  const second = { x: toInt(x2, -30_000_000, 30_000_000), z: toInt(z2, -30_000_000, 30_000_000) };
  const converted = convertPoint(start, direction), convertedSecond = convertPoint(second, direction);
  const difference = coordinateDifference(converted.rounded, convertedSecond.rounded);
  const distance = horizontalDistance(converted.rounded, convertedSecond.rounded);
  const targetName = direction === "toNether" ? "Незер" : "Верхний мир";
  return <ToolPage slug="coordinates" faq={FAQ}
    intro="Переведите X и Z между верхним миром и Незером по правилу 8:1. Добавьте вторую точку, чтобы получить разницу координат и горизонтальную дистанцию в выбранном измерении."
    explain={<><h2>Что означает правило 8:1</h2><p>Один блок горизонтального перемещения в Незере соответствует восьми блокам в верхнем мире. Меняются только X и Z; высота Y не делится и не умножается.</p><h3>Координаты не гарантируют автоматическую связь</h3><p>Расчёт даёт точку для точного позиционирования новой рамки. Существующие активные порталы поблизости могут перехватить переход, поэтому при ошибке сначала проверьте их расположение в обоих мирах.</p></>}>
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <Panel title="Исходные координаты">
        <label htmlFor="direction" className="mb-1.5 block text-sm font-medium">Направление пересчёта</label>
        <select id="direction" value={direction} onChange={(e) => setDirection(e.target.value as CoordinateDirection)} className={selectCls}><option value="toNether">Верхний мир → Незер (÷ 8)</option><option value="toOverworld">Незер → Верхний мир (× 8)</option></select>
        <div className="mt-5"><PointFields prefix="first" x={x} z={z} setX={setX} setZ={setZ} /></div>
        <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={showSecond} onChange={(e) => setShowSecond(e.target.checked)} className="size-4 accent-primary" />Рассчитать вторую точку и дистанцию</label>
        {showSecond && <div className="mt-4 border-t border-border pt-4"><h3 className="mb-3 text-sm font-medium">Вторая точка в исходном мире</h3><PointFields prefix="second" x={x2} z={z2} setX={setX2} setZ={setZ2} /></div>}
        <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={() => { setX("800"); setZ("-400"); setX2("1200"); setZ2("-400"); }} className="rounded-md border border-border px-3 py-2 text-sm">Пример: 800 / −400</button><button type="button" onClick={() => { setX("0"); setZ("0"); setX2("0"); setZ2("0"); }} className="rounded-md border border-border px-3 py-2 text-sm">Обнулить</button></div>
      </Panel>
      <div className="space-y-6">
        <div className="grid gap-3 sm:grid-cols-2"><Stat accent label={`Первая точка · ${targetName}`} value={`${fmt(converted.rounded.x)} / ${fmt(converted.rounded.z)}`} sub="X / Z, округлено до блока" /><Stat label="Точное деление или умножение" value={`${fmt(converted.exact.x)} / ${fmt(converted.exact.z)}`} sub="X / Z без округления" /></div>
        {showSecond && <><div className="grid gap-3 sm:grid-cols-3"><Stat label={`Вторая точка · ${targetName}`} value={`${fmt(convertedSecond.rounded.x)} / ${fmt(convertedSecond.rounded.z)}`} sub="X / Z" /><Stat label="Разница ΔX / ΔZ" value={`${fmt(difference.x)} / ${fmt(difference.z)}`} sub="от первой ко второй" /><Stat label="Горизонтальная дистанция" value={fmt(Math.round(distance * 100) / 100)} sub={`блоков в измерении: ${targetName}`} /></div><Note>Дистанция рассчитана по теореме Пифагора между округлёнными точками: √(ΔX² + ΔZ²). Высота и препятствия не учитываются.</Note></>}
        {!showSecond && <Note>Y не преобразуется. Для портала используйте полученные X / Z, а высоту выбирайте отдельно с учётом ландшафта и других рамок.</Note>}
      </div>
    </div>
  </ToolPage>;
}

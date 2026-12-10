import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ToolPage, toolHead } from "@/components/site/ToolPage";
import { NumberField, Note, Panel, Stat } from "@/components/site/ui";
import { fmt, toInt } from "@/lib/mc/num";
import { PORTAL_MAX_H, PORTAL_MAX_W, PORTAL_MIN_H, PORTAL_MIN_W, portalObsidian } from "@/lib/mc/portal";

const FAQ = [
  { q: "Сколько обсидиана нужно на минимальный портал?", a: "10 блоков, если не ставить углы, и 14 с углами. Внутренний проём при этом 2×3." },
  { q: "Обязательны ли углы рамки?", a: "Нет. В Java Edition портал активируется без угловых блоков, поэтому их можно сэкономить или заменить любым декоративным блоком." },
  { q: "Какой максимальный размер портала?", a: "Внутренний проём может быть до 21×21 блока. Рамка такого портала без углов требует 84 обсидиана." },
  { q: "Можно ли сделать портал без алмазной кирки?", a: "Да: обсидиан образуется, когда вода попадает на источник лавы. Можно создать рамку прямо на месте, используя временную форму." },
];

export const Route = createFileRoute("/tools/nether-portal")({
  head: () => toolHead("nether-portal", FAQ),
  component: Page,
});

function Page() {
  const [w, setW] = useState("2");
  const [h, setH] = useState("3");
  const [corners, setCorners] = useState(false);
  const [count, setCount] = useState("1");
  const W = toInt(w, PORTAL_MIN_W, PORTAL_MAX_W), H = toInt(h, PORTAL_MIN_H, PORTAL_MAX_H), N = toInt(count, 1, 100);
  const r = portalObsidian(W, H, corners);
  const total = r.obsidian * N;

  return (
    <ToolPage slug="nether-portal" faq={FAQ}
      intro="Укажите размер внутреннего проёма портала — получите точное количество обсидиана, внешние размеры рамки и схему."
      explain={<>
        <h2>Формула</h2>
        <p>Рамка без углов состоит из двух горизонтальных рядов по ширине проёма и двух вертикальных по его высоте: <strong>2 × ширина + 2 × высота</strong>. Углы добавляют ещё 4 блока.</p>
        <p>Значения вне допустимого диапазона (ширина {PORTAL_MIN_W}–{PORTAL_MAX_W}, высота {PORTAL_MIN_H}–{PORTAL_MAX_H}) автоматически приводятся к ближайшему допустимому — портал другого размера игра не зажжёт.</p>
      </>}>
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title="Размер проёма">
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="w" label="Ширина" value={w} onChange={setW} min={PORTAL_MIN_W} max={PORTAL_MAX_W} unit="бл." />
            <NumberField id="h" label="Высота" value={h} onChange={setH} min={PORTAL_MIN_H} max={PORTAL_MAX_H} unit="бл." />
          </div>
          <div className="mt-4"><NumberField id="n" label="Количество порталов" value={count} onChange={setCount} min={1} max={100} unit="шт." /></div>
          <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" checked={corners} onChange={(e) => setCorners(e.target.checked)} className="size-4 accent-primary" />
            Ставить угловые блоки из обсидиана
          </label>
        </Panel>
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat accent label="Обсидиан всего" value={fmt(total)} sub={N > 1 ? `${r.obsidian} на портал` : "блоков"} />
            <Stat label="Рамка снаружи" value={`${r.outerW}×${r.outerH}`} sub="ширина × высота" />
            <Stat label="Площадь проёма" value={fmt(r.innerBlocks)} sub="блоков портала" />
          </div>
          <Panel title="Схема (вид спереди)">
            <div className="mx-auto grid w-fit gap-px" style={{ gridTemplateColumns: `repeat(${r.outerW}, minmax(0, 1fr))` }} role="img" aria-label={`Рамка ${r.outerW} на ${r.outerH}`}>
              {Array.from({ length: r.outerW * r.outerH }, (_, i) => {
                const x = i % r.outerW, y = Math.floor(i / r.outerW);
                const edgeX = x === 0 || x === r.outerW - 1, edgeY = y === 0 || y === r.outerH - 1;
                const corner = edgeX && edgeY;
                const frame = (edgeX || edgeY) && (!corner || corners);
                const inside = !edgeX && !edgeY;
                const size = r.outerW > 14 || r.outerH > 14 ? "size-3" : "size-5 sm:size-6";
                return <span key={i} className={`${size} rounded-[2px] ${frame ? "bg-foreground/80 pixel-bevel" : inside ? "bg-primary/25" : "bg-transparent outline outline-1 outline-dashed outline-border"}`} />;
              })}
            </div>
          </Panel>
          <Note>Для зажигания нужно огниво или любой источник огня. Без углов придётся поставить временную опору, чтобы установить верхний ряд.</Note>
        </div>
      </div>
    </ToolPage>
  );
}

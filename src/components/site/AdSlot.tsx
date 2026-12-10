/**
 * Reserved ad placement. Renders a clearly labelled empty slot; no ad network is connected.
 * Replace the inner placeholder with a real ad unit only after setting one up.
 */
export function AdSlot({ size = "banner", className = "" }: { size?: "banner" | "inline" | "sidebar"; className?: string }) {
  const h = size === "sidebar" ? "min-h-64" : size === "inline" ? "min-h-28" : "min-h-24";
  return (
    <aside aria-label="Рекламное место" className={`flex ${h} flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 px-4 text-center ${className}`}>
      <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Реклама</span>
      <span className="mt-1 text-xs text-muted-foreground/80">Место зарезервировано · реклама пока не подключена</span>
    </aside>
  );
}

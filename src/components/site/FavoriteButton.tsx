import { Star } from "lucide-react";
import { useFavorites } from "@/lib/favorites";

export function FavoriteButton({ id, label, compact = false }: { id: string; label: string; compact?: boolean }) {
  const { has, toggle, ready } = useFavorites();
  const on = ready && has(id);
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id); }}
      aria-pressed={on}
      aria-label={on ? `Убрать «${label}» из избранного` : `Добавить «${label}» в избранное`}
      className={`inline-flex items-center gap-1.5 rounded-md border text-sm transition-colors ${compact ? "p-1.5" : "px-3 py-1.5"} ${on ? "border-primary/60 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"}`}
    >
      <Star className={`size-4 ${on ? "fill-current" : ""}`} aria-hidden />
      {!compact && (on ? "В избранном" : "В избранное")}
    </button>
  );
}

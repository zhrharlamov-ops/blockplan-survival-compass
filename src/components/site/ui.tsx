import { Link } from "@tanstack/react-router";
import { ChevronRight, Info } from "lucide-react";
import type { ReactNode } from "react";

export function Breadcrumbs({ items }: { items: { label: string; to?: "/" | "/tools" | "/guides" }[] }) {
  return (
    <nav aria-label="Хлебные крошки" className="text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {it.to ? <Link to={it.to} className="hover:text-primary">{it.label}</Link> : <span aria-current="page" className="text-foreground">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-border bg-card p-5 shadow-card sm:p-6 ${className}`}>
      {title && <h2 className="mb-4 text-lg font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function NumberField({ id, label, value, onChange, min = 0, max = 100000, unit, hint }: {
  id: string; label: string; value: string; onChange: (v: string) => void; min?: number; max?: number; unit?: string; hint?: string;
}) {
  const n = Number(value);
  const invalid = value.trim() !== "" && (!Number.isFinite(n) || n < min || n > max || !Number.isInteger(n));
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="flex items-center rounded-md border border-input bg-background focus-within:border-primary">
        <input id={id} inputMode="numeric" type="number" min={min} max={max} step={1} value={value}
          onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={hint || invalid ? `${id}-hint` : undefined}
          className="num-input w-full min-w-0 bg-transparent px-3 py-2.5 text-base outline-hidden" />
        {unit && <span className="shrink-0 pr-3 text-sm text-muted-foreground">{unit}</span>}
      </div>
      {(invalid || hint) && (
        <p id={`${id}-hint`} className={`mt-1 text-xs ${invalid ? "text-warning" : "text-muted-foreground"}`}>
          {invalid ? `Введите целое число от ${min} до ${max}. Используется ближайшее допустимое значение.` : hint}
        </p>
      )}
    </div>
  );
}

export function Stat({ label, value, sub, accent = false }: { label: string; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-lg border p-4 ${accent ? "border-primary/40 bg-primary/10" : "border-border bg-background/60"}`}>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className={`num-input mt-1 text-2xl font-semibold ${accent ? "text-primary" : ""}`}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /><span>{children}</span>
    </p>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section aria-labelledby="faq-h">
      <h2 id="faq-h" className="text-xl font-semibold">Частые вопросы</h2>
      <div className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
        {items.map((f) => (
          <details key={f.q} className="group px-5 py-4">
            <summary className="cursor-pointer list-none font-medium marker:hidden">
              <span className="flex items-center justify-between gap-4">{f.q}<ChevronRight className="size-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden /></span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export const selectCls = "w-full rounded-md border border-input bg-background px-3 py-2.5 text-base focus:border-primary outline-hidden";

import { Link, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { pageHead } from "@/components/site/ToolPage";
import { CATEGORIES, searchContent } from "@/lib/content";
export const Route = createFileRoute("/search")({
  validateSearch: z.object({ q: z.string().optional(), cat: z.string().optional() }),
  head: () => ({ ...pageHead("Поиск | BlockPlan", "Поиск по калькуляторам и гайдам BlockPlan.", "/search"), meta: [{ title: "Поиск | BlockPlan" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});
function Page() {
  const { q = "", cat } = Route.useSearch();
  const nav = Route.useNavigate();
  const res = searchContent(q, cat);
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <h1 className="text-3xl font-semibold">Поиск</h1>
      <label htmlFor="q" className="sr-only">Запрос</label>
      <input id="q" autoFocus value={q} placeholder="маяк, портал, зелья…" onChange={(e) => nav({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
        className="mt-6 w-full rounded-md border border-input bg-card px-4 py-3 text-base outline-hidden focus:border-primary" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => nav({ to: ".", search: (p) => ({ ...p, cat: undefined }) })} className={`rounded px-2.5 py-1 text-xs ${!cat ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>Все</button>
        {Object.entries(CATEGORIES).map(([k, c]) => <button key={k} type="button" onClick={() => nav({ to: ".", search: (p) => ({ ...p, cat: k }) })} className={`rounded px-2.5 py-1 text-xs ${cat === k ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{c.name}</button>)}
      </div>
      <ul className="mt-6 space-y-3">
        {res.map((r) => (
          <li key={r.to}><Link to={r.to} className="block rounded-lg border border-border bg-card p-4 hover:border-primary/50">
            <span className="text-xs text-primary">{r.kind === "tool" ? "Калькулятор" : "Гайд"}</span>
            <div className="font-semibold">{r.title}</div><p className="text-sm text-muted-foreground">{r.description}</p>
          </Link></li>
        ))}
        {res.length === 0 && <li className="text-muted-foreground">Ничего не найдено.</li>}
      </ul>
    </div>
  );
}

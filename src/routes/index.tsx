import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { AdSlot } from "@/components/site/AdSlot";
import { GuideCard, ToolCard } from "@/components/site/Cards";
import { pageHead } from "@/components/site/ToolPage";
import { CATEGORIES, GUIDES, TOOLS } from "@/lib/content";
export const Route = createFileRoute("/")({
  head: () => pageHead("BlockPlan — калькуляторы и гайды для Minecraft Java", "Бесплатные калькуляторы для выживания в Minecraft: ресурсы, маяк, портал в Незер, зелья, опыт, сундуки и шалкеры.", "/"),
  component: Index,
});
function Index() {
  const [q, setQ] = useState("");
  const nav = useNavigate();
  return (
    <>
      <section className="bg-blockgrid border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <p className="text-sm font-medium text-primary">Для Java Edition · ванилла и Vanilla+</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">Считайте ресурсы, а не блоки на пальцах</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">Калькуляторы и короткие гайды для выживания: от портала в Незер до полной пирамиды маяка. Работает в браузере, без регистрации.</p>
          <form className="mt-8 flex max-w-xl gap-2" onSubmit={(e) => { e.preventDefault(); nav({ to: "/search", search: q ? { q } : {} }); }}>
            <label htmlFor="hq" className="sr-only">Поиск</label>
            <input id="hq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Например: маяк или зелье силы" className="min-w-0 flex-1 rounded-md border border-input bg-card px-4 py-3 outline-hidden focus:border-primary" />
            <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 font-medium text-primary-foreground hover:bg-primary/90"><Search className="size-4" />Найти</button>
          </form>
        </div>
      </section>
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="mt-14 text-2xl font-semibold">Популярные калькуляторы</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{TOOLS.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
        <AdSlot className="mt-12" />
        <h2 className="mt-14 text-2xl font-semibold">Категории</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(CATEGORIES).map(([k, c]) => (
            <Link key={k} to="/search" search={{ cat: k }} className="rounded-lg border border-border bg-card p-4 hover:border-primary/50"><div className="font-semibold">{c.name}</div><p className="text-sm text-muted-foreground">{c.description}</p></Link>
          ))}
        </div>
        <h2 className="mt-14 text-2xl font-semibold">Гайды</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{GUIDES.slice(0, 6).map((g) => <GuideCard key={g.slug} guide={g} />)}</div>
      </div>
    </>
  );
}

import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { AdSlot } from "@/components/site/AdSlot";
import { ToolCard } from "@/components/site/Cards";
import { FavoriteButton } from "@/components/site/FavoriteButton";
import { Breadcrumbs } from "@/components/site/ui";
import { TOOLS, getGuide } from "@/lib/content";
export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => { const g = getGuide(params.slug); if (!g) throw notFound(); return g; },
  head: ({ loaderData, params }) => ({
    meta: loaderData ? [
      { title: `${loaderData.title} | BlockPlan` }, { name: "description", content: loaderData.description },
      { property: "og:title", content: loaderData.title }, { property: "og:description", content: loaderData.description },
      { property: "og:type", content: "article" }, { property: "og:url", content: `/guides/${params.slug}` }, { name: "twitter:card", content: "summary_large_image" },
    ] : [{ title: "Гайд не найден | BlockPlan" }, { name: "robots", content: "noindex" }],
    links: [{ rel: "canonical", href: `/guides/${params.slug}` }],
  }),
  errorComponent: () => <p className="p-10 text-center">Не удалось загрузить гайд.</p>,
  notFoundComponent: () => <div className="p-10 text-center"><p>Гайд не найден.</p><Link to="/guides" className="text-primary">Все гайды</Link></div>,
  component: Page,
});
function Page() {
  const g = Route.useLoaderData();
  const tools = TOOLS.filter((t) => g.relatedTools.includes(t.slug));
  return (
    <article className="mx-auto max-w-3xl px-4 pt-8">
      <Breadcrumbs items={[{ label: "Главная", to: "/" }, { label: "Гайды", to: "/guides" }, { label: g.title }]} />
      <h1 className="mt-6 text-3xl font-semibold leading-tight">{g.title}</h1>
      <p className="mt-3 text-muted-foreground">{g.description}</p>
      <div className="mt-4"><FavoriteButton id={`guide:${g.slug}`} label={g.title} /></div>
      <div className="mt-8 space-y-8">
        {g.sections.map((s, i) => (
          <section key={s.heading}>
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            {s.paragraphs.map((p) => <p key={p} className="mt-3 leading-relaxed text-muted-foreground">{p}</p>)}
            {s.list && <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
            {i === 1 && <AdSlot size="inline" className="mt-8" />}
          </section>
        ))}
      </div>
      <h2 className="mt-12 text-xl font-semibold">Посчитать</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{tools.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
    </article>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { GuideCard, ToolCard } from "@/components/site/Cards";
import { pageHead } from "@/components/site/ToolPage";
import { GUIDES, TOOLS } from "@/lib/content";
import { useFavorites } from "@/lib/favorites";
export const Route = createFileRoute("/favorites")({
  head: () => ({ ...pageHead("Избранное | BlockPlan", "Ваши сохранённые калькуляторы и гайды.", "/favorites") }),
  component: Page,
});
function Page() {
  const { ids, ready } = useFavorites();
  const tools = TOOLS.filter((t) => ids.includes(`tool:${t.slug}`));
  const guides = GUIDES.filter((g) => ids.includes(`guide:${g.slug}`));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="text-3xl font-semibold">Избранное</h1>
      <p className="mt-2 text-sm text-muted-foreground">Хранится только в этом браузере.</p>
      {ready && tools.length + guides.length === 0 && <p className="mt-8 text-muted-foreground">Пока пусто — нажмите звёздочку на карточке.</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tools.map((t) => <ToolCard key={t.slug} tool={t} />)}{guides.map((g) => <GuideCard key={g.slug} guide={g} />)}</div>
    </div>
  );
}

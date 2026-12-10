import { createFileRoute } from "@tanstack/react-router";
import { GuideCard } from "@/components/site/Cards";
import { pageHead } from "@/components/site/ToolPage";
import { GUIDES } from "@/lib/content";
export const Route = createFileRoute("/guides/")({
  head: () => pageHead("Гайды по выживанию в Minecraft | BlockPlan", "Короткие практичные гайды: маяк, портал в Незер, зельеварение, опыт, хранилище, постройки.", "/guides"),
  component: () => (
    <div className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="text-3xl font-semibold">Гайды</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{GUIDES.map((g) => <GuideCard key={g.slug} guide={g} />)}</div>
    </div>
  ),
});

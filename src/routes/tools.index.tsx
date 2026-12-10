import { createFileRoute } from "@tanstack/react-router";
import { ToolCard } from "@/components/site/Cards";
import { pageHead } from "@/components/site/ToolPage";
import { TOOLS } from "@/lib/content";
export const Route = createFileRoute("/tools/")({
  head: () => pageHead("Все калькуляторы Minecraft | BlockPlan", "Калькуляторы для выживания в Minecraft Java: ресурсы, маяк, портал, зелья, опыт и хранилище.", "/tools"),
  component: () => (
    <div className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="text-3xl font-semibold">Калькуляторы</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{TOOLS.map((t) => <ToolCard key={t.slug} tool={t} />)}</div>
    </div>
  ),
});

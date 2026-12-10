import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ToolPage";
import { SITE } from "@/lib/site";
export const Route = createFileRoute("/disclosure")({
  head: () => pageHead("Реклама и партнёрские ссылки | BlockPlan", "Как BlockPlan относится к рекламе.", "/disclosure"),
  component: () => (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pt-10 leading-relaxed text-muted-foreground">
      <h1 className="text-3xl font-semibold text-foreground">Реклама и партнёрские ссылки</h1>
      <p>На сайте зарезервированы места для рекламы с пометкой «Реклама». Сейчас рекламная сеть не подключена.</p><p>Партнёрских ссылок пока нет. Если они появятся, каждая будет явно помечена. Реклама не влияет на расчёты.</p>
    </div>
  ),
});

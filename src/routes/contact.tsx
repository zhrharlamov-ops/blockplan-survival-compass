import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ToolPage";
import { SITE } from "@/lib/site";
export const Route = createFileRoute("/contact")({
  head: () => pageHead("Контакты | BlockPlan", "Как связаться с BlockPlan.", "/contact"),
  component: () => (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pt-10 leading-relaxed text-muted-foreground">
      <h1 className="text-3xl font-semibold text-foreground">Контакты</h1>
      <p>Нашли ошибку в расчётах или есть идея? Напишите: {SITE.contactEmail}.</p>
    </div>
  ),
});

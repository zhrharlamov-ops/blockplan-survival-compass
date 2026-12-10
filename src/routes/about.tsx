import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ToolPage";
import { SITE } from "@/lib/site";
export const Route = createFileRoute("/about")({
  head: () => pageHead("О проекте | BlockPlan", "Что такое BlockPlan и кто его делает.", "/about"),
  component: () => (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pt-10 leading-relaxed text-muted-foreground">
      <h1 className="text-3xl font-semibold text-foreground">О проекте</h1>
      <p>BlockPlan — независимый фанатский набор калькуляторов и гайдов для выживания в Minecraft Java. Все расчёты выполняются в браузере, без регистрации.</p><p>Автор: {SITE.ownerName}.</p><p>Проект не связан с Mojang или Microsoft.</p>
    </div>
  ),
});

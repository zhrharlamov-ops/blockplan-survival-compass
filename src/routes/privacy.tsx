import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/components/site/ToolPage";
import { SITE } from "@/lib/site";
export const Route = createFileRoute("/privacy")({
  head: () => pageHead("Конфиденциальность | BlockPlan", "Какие данные собирает BlockPlan.", "/privacy"),
  component: () => (
    <div className="mx-auto max-w-3xl space-y-4 px-4 pt-10 leading-relaxed text-muted-foreground">
      <h1 className="text-3xl font-semibold text-foreground">Конфиденциальность</h1>
      <p>Мы не требуем регистрации. Избранное хранится только в вашем браузере (localStorage).</p><p>Аналитика: сейчас отключена. Если она будет подключена, здесь появится название сервиса и состав данных.</p><p>Реклама: пока не подключена. Ответственное лицо: {SITE.ownerName}, {SITE.jurisdiction}. Контакт: {SITE.contactEmail}.</p>
    </div>
  ),
});

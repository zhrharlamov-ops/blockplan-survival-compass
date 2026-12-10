import { Link } from "@tanstack/react-router";
import { TOOLS } from "@/lib/content";
import { SITE } from "@/lib/site";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 font-display font-semibold"><LogoMark className="size-6" /> BlockPlan</div>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">{SITE.tagline}. Все расчёты выполняются в вашем браузере.</p>
          <p className="mt-4 max-w-md text-xs leading-relaxed text-muted-foreground">
            BlockPlan — независимый фанатский проект. Не является официальным продуктом Minecraft, не одобрен и не связан с Mojang или Microsoft. Minecraft — товарный знак Mojang Synergies AB.
          </p>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold">Калькуляторы</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {TOOLS.map((t) => <li key={t.slug}><Link to={t.path} className="hover:text-primary">{t.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-sans text-sm font-semibold">Проект</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/guides" className="hover:text-primary">Гайды</Link></li>
            <li><Link to="/about" className="hover:text-primary">О проекте</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Контакты</Link></li>
            <li><Link to="/privacy" className="hover:text-primary">Конфиденциальность</Link></li>
            <li><Link to="/disclosure" className="hover:text-primary">Реклама и партнёрские ссылки</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">Данные сверены с {SITE.gameVersion}. Обновлено: {SITE.updated}.</div>
    </footer>
  );
}

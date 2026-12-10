import { Link } from "@tanstack/react-router";
import { Menu, Search, Star, X } from "lucide-react";
import { useState } from "react";
import { LogoMark } from "./Logo";

const NAV = [
  { to: "/tools", label: "Калькуляторы" },
  { to: "/guides", label: "Гайды" },
  { to: "/favorites", label: "Избранное" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">К содержимому</a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-semibold" aria-label="BlockPlan — на главную">
          <LogoMark />
          <span>Block<span className="text-primary">Plan</span></span>
        </Link>
        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Основная навигация">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground" activeProps={{ className: "text-foreground bg-secondary" }}>
              {n.to === "/favorites" && <Star className="mr-1 inline size-3.5" aria-hidden />}{n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/search" search={{}} className="inline-flex items-center gap-2 rounded-md border border-input bg-card px-3 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground">
            <Search className="size-4" aria-hidden /><span className="hidden sm:inline">Поиск</span>
          </Link>
          <button type="button" className="rounded-md p-2 text-muted-foreground hover:bg-secondary md:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Закрыть меню" : "Открыть меню"} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="border-t border-border px-4 py-3 md:hidden" aria-label="Мобильная навигация">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block rounded-md px-3 py-3 text-base hover:bg-secondary">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { CATEGORIES, type Guide, type ToolMeta } from "@/lib/content";
import { FavoriteButton } from "./FavoriteButton";
import { ICONS } from "./icons";

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const Icon = ICONS[tool.icon] ?? BookOpen;
  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/50">
      <div className="flex items-start justify-between gap-3">
        <span className="pixel-bevel grid size-11 shrink-0 place-items-center rounded-md bg-accent text-primary"><Icon className="size-5" aria-hidden /></span>
        <div className="relative z-10"><FavoriteButton id={`tool:${tool.slug}`} label={tool.title} compact /></div>
      </div>
      <h3 className="mt-4 text-base font-semibold">
        <Link to={tool.path} className="after:absolute after:inset-0 after:rounded-xl">{tool.title}</Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{tool.short}</p>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{CATEGORIES[tool.category].name}</span>
        <span className="inline-flex items-center gap-1 font-medium text-primary">Открыть <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
      </div>
    </div>
  );
}

export function GuideCard({ guide }: { guide: Guide }) {
  return (
    <div className="group relative flex flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="rounded bg-secondary px-2 py-0.5">{CATEGORIES[guide.category].name}</span>
        <span className="inline-flex items-center gap-1"><Clock className="size-3" aria-hidden />{guide.readMinutes} мин</span>
      </div>
      <h3 className="mt-3 text-base font-semibold leading-snug">
        <Link to="/guides/$slug" params={{ slug: guide.slug }} className="after:absolute after:inset-0 after:rounded-xl">{guide.title}</Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{guide.description}</p>
      <div className="relative z-10 mt-4"><FavoriteButton id={`guide:${guide.slug}`} label={guide.title} compact /></div>
    </div>
  );
}

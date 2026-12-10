import type { ReactNode } from "react";
import { GUIDES, TOOLS, getTool, type ToolMeta } from "@/lib/content";
import { AdSlot } from "./AdSlot";
import { GuideCard, ToolCard } from "./Cards";
import { FavoriteButton } from "./FavoriteButton";
import { Breadcrumbs, Faq } from "./ui";

export function toolHead(slug: ToolMeta["slug"], faq: { q: string; a: string }[]) {
  const t = getTool(slug);
  return {
    meta: [
      { title: t.seoTitle },
      { name: "description", content: t.seoDescription },
      { property: "og:title", content: t.seoTitle },
      { property: "og:description", content: t.seoDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: t.path },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: t.path }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org", "@type": "WebApplication", name: t.title, description: t.seoDescription,
        applicationCategory: "GameApplication", operatingSystem: "Any", isAccessibleForFree: true, inLanguage: "ru",
      }),
    }, {
      type: "application/ld+json",
      children: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }),
    }],
  };
}

export function ToolPage({ slug, intro, children, explain, faq }: {
  slug: ToolMeta["slug"]; intro: string; children: ReactNode; explain: ReactNode; faq: { q: string; a: string }[];
}) {
  const t = getTool(slug);
  const related = TOOLS.filter((x) => x.slug !== slug).slice(0, 3);
  const guides = GUIDES.filter((g) => g.relatedTools.includes(slug));
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8">
      <Breadcrumbs items={[{ label: "Главная", to: "/" }, { label: "Калькуляторы", to: "/tools" }, { label: t.title }]} />
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold sm:text-4xl">{t.title}</h1>
          <p className="mt-3 text-muted-foreground">{intro}</p>
        </div>
        <FavoriteButton id={`tool:${slug}`} label={t.title} />
      </div>
      <div className="mt-8">{children}</div>
      <AdSlot className="mt-10" />
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-12">
          <section className="prose-sm max-w-none space-y-3 text-sm leading-relaxed text-muted-foreground [&_h2]:text-xl [&_h2]:text-foreground [&_h3]:text-base [&_h3]:text-foreground [&_strong]:text-foreground">{explain}</section>
          <Faq items={faq} />
        </div>
        <aside className="space-y-6">
          <AdSlot size="sidebar" className="hidden lg:flex" />
          {guides.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Гайды по теме</h2>
              <div className="space-y-4">{guides.map((g) => <GuideCard key={g.slug} guide={g} />)}</div>
            </div>
          )}
        </aside>
      </div>
      <section className="mt-16">
        <h2 className="text-xl font-semibold">Другие калькуляторы</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{related.map((r) => <ToolCard key={r.slug} tool={r} />)}</div>
      </section>
    </div>
  );
}

export function pageHead(title: string, description: string, path: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: path },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: path }],
  };
}

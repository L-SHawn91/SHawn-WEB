"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/language-provider";
import { AtlasCartridgeSlot } from "@/components/home/atlas-cartridge-slot";
import { homeCopy } from "@/components/home/home-copy";

// Researcher homepage (phase 1). Copy lives in home-copy.ts (ko/en); language comes from LanguageProvider.
// Existing tools (/papers, /datasets, /blog, /invest) are reachable from the secondary "Tools" nav and the
// quiet tools section at the bottom, not from the hero.
export function HomePageClient() {
  const { language } = useLanguage();
  const t = homeCopy[language];

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pb-20 sm:px-8">
      <section aria-labelledby="home-hero-title" className="py-16 sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-secondary">{t.heroEyebrow}</p>
        <h1 id="home-hero-title" className="mt-5 text-4xl font-bold tracking-tight sm:text-6xl">
          {t.heroName}
          <span className="ml-3 align-middle text-xl font-normal text-muted-foreground sm:text-3xl">{t.heroNameNative}</span>
        </h1>
        <p className="mt-3 text-base font-medium text-muted-foreground sm:text-lg">{t.heroRole}</p>
        <p className="mt-6 max-w-2xl text-base leading-8 sm:text-lg">{t.heroLead}</p>

        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Research keywords">
          {t.heroTags.map((tag) => (
            <li key={tag} className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
              {tag}
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="#research"
            className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            {t.heroCtaResearch}
          </Link>
          <Link
            href="#atlas"
            className="inline-flex h-11 items-center justify-center rounded-md border border-border px-6 text-sm font-semibold transition hover:bg-muted"
          >
            {t.heroCtaAtlas}
          </Link>
        </div>
      </section>

      <section id="research" aria-labelledby="research-title" className="scroll-mt-24 border-t border-border py-14 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">{t.researchEyebrow}</p>
        <h2 id="research-title" className="mt-3 text-2xl font-semibold sm:text-3xl">{t.researchTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{t.researchLead}</p>
        <ol className="mt-8 grid gap-x-10 gap-y-0 sm:grid-cols-2">
          {t.topics.map((topic, index) => (
            <li key={topic.key} className="border-t border-border py-5 first:border-t-0 sm:[&:nth-child(2)]:border-t-0">
              <p className="text-xs font-semibold tabular-nums text-secondary">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 text-lg font-semibold">{topic.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{topic.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="atlas" aria-labelledby="atlas-title" className="scroll-mt-24 border-t border-border py-14 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">{t.atlasEyebrow}</p>
        <h2 id="atlas-title" className="mt-3 text-2xl font-semibold sm:text-3xl">{t.atlasTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{t.atlasLead}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {t.atlasSlots.map((slot) => (
            <AtlasCartridgeSlot
              key={slot.id}
              id={slot.id}
              kind={slot.kind}
              title={slot.title}
              body={slot.body}
              statusLabel={t.atlasStatus}
              statusNote={t.atlasStatusNote}
              buttonLabel={t.atlasButton}
            />
          ))}
        </div>

        <div className="mt-10 rounded-lg border border-dashed border-border p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t.featuredEyebrow}</p>
          <h3 className="mt-2 text-lg font-semibold">{t.featuredTitle}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">{t.featuredBody}</p>
        </div>
      </section>

      <section id="tools" aria-labelledby="tools-title" className="scroll-mt-24 border-t border-border py-14 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted-foreground">{t.toolsEyebrow}</p>
        <h2 id="tools-title" className="mt-3 text-xl font-semibold sm:text-2xl">{t.toolsTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.toolsLead}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {t.tools.map((tool) => (
            <li key={tool.href}>
              <Link
                href={tool.href}
                className="block h-full rounded-md border border-border p-4 transition hover:bg-muted"
              >
                <span className="block text-sm font-semibold">{tool.title}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{tool.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

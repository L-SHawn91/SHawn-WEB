"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { BookOpen, Database, Dna, FileText, LineChart, Search, User, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { trackEngagement } from "@/components/seo/engagement-events";
import { homeCopy } from "@/components/home/home-copy";
import { SkyBackground } from "@/components/home/sky-background";
import { translations } from "@/lib/translations";
import type { NavKey } from "@/lib/site-nav";

// Quick shortcuts below the search box (labels come from translations.nav, so ko/en stay in sync).
const SHORTCUTS: readonly { href: string; key: NavKey; Icon: LucideIcon }[] = [
  { href: "/papers", key: "papers", Icon: FileText },
  { href: "/datasets", key: "datasets", Icon: Database },
  { href: "/blog", key: "blog", Icon: BookOpen },
  { href: "/invest", key: "assets", Icon: LineChart },
  { href: "/bio", key: "bio", Icon: Dna },
  { href: "/about", key: "about", Icon: User },
];

// Main page = Google-style centerpiece: wordmark, one search box, quick shortcuts, day/night sky.
// Search reuses the existing /papers search (query/q params); no new search backend.
export function HomePageClient() {
  const { language } = useLanguage();
  const t = homeCopy[language];
  const nav = translations[language].nav;
  const [query, setQuery] = useState("");

  // Focus the box on devices with a precise pointer only (avoids popping the keyboard on phones).
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      document.getElementById("home-search")?.focus();
    }
  }, []);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    trackEngagement("home_search_submitted", { lane: "papers", query_length: trimmed.length });
    const params = new URLSearchParams({ query: trimmed, q: trimmed, from: "home" });
    window.location.assign(`/papers?${params.toString()}`);
  };

  return (
    <>
      <SkyBackground />
      <main className="relative z-10 mx-auto flex min-h-[calc(100svh-65px)] w-full max-w-2xl flex-col items-center justify-center px-5 pb-20">
        <svg
          aria-hidden="true"
          viewBox="0 0 64 28"
          className="mb-4 h-7 w-16 text-secondary dark:text-primary"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 20 L20 6 L32 18 L44 4 L58 14" opacity="0.7" />
          {[[6, 20], [20, 6], [32, 18], [44, 4], [58, 14]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.2" fill="currentColor" stroke="none" />
          ))}
        </svg>
        <h1 className="text-center text-5xl font-bold tracking-tight sm:text-7xl">
          SHawn<span className="text-secondary dark:text-primary">_</span>LAB
        </h1>
        <p className="mt-3 max-w-md text-center text-sm text-foreground/80 sm:text-base">{t.subtitle}</p>

        <form onSubmit={onSubmit} role="search" className="mt-9 w-full">
          <label htmlFor="home-search" className="sr-only">
            {t.searchLabel}
          </label>
          <div className="relative">
            <input
              id="home-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.placeholder}
              autoComplete="off"
              className="h-14 w-full rounded-full border border-border bg-card/70 pl-6 pr-14 text-base text-foreground shadow-[0_8px_40px_rgba(16,36,58,0.10)] outline-none backdrop-blur-md transition placeholder:text-muted-foreground focus:border-secondary focus:ring-4 focus:ring-secondary/20 sm:h-16 sm:text-lg"
            />
            <button
              type="submit"
              aria-label={t.submit}
              className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-foreground/70 transition hover:bg-muted hover:text-foreground sm:h-12 sm:w-12"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </form>

        <nav aria-label={t.shortcutsLabel} className="mt-6">
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {SHORTCUTS.map(({ href, key, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card/60 px-4 text-sm font-medium text-foreground/85 backdrop-blur-md transition hover:border-secondary hover:bg-card hover:text-foreground"
                >
                  <Icon className="h-4 w-4 text-secondary dark:text-primary" aria-hidden="true" />
                  {nav[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </>
  );
}

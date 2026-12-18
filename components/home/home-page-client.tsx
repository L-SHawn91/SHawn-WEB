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

// Minimal emblem: a double helix with a few "methylation" dots on the rungs. Pure geometry, no data.
const HELIX_W = 96;
const HELIX_H = 34;
const HELIX_STEPS = 48;
const helixPoint = (i: number, phase: number) => {
  const x = (i / HELIX_STEPS) * HELIX_W;
  const y = HELIX_H / 2 + Math.sin((i / HELIX_STEPS) * Math.PI * 4 + phase) * (HELIX_H / 2 - 4);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
};
const HELIX_A = Array.from({ length: HELIX_STEPS + 1 }, (_, i) => helixPoint(i, 0)).join(" ");
const HELIX_B = Array.from({ length: HELIX_STEPS + 1 }, (_, i) => helixPoint(i, Math.PI)).join(" ");
const HELIX_RUNGS = Array.from({ length: 13 }, (_, k) => {
  const i = 2 + k * 3.5;
  const x = (i / HELIX_STEPS) * HELIX_W;
  const amp = HELIX_H / 2 - 4;
  const phase = (i / HELIX_STEPS) * Math.PI * 4;
  return { x, y1: HELIX_H / 2 + Math.sin(phase) * amp, y2: HELIX_H / 2 - Math.sin(phase) * amp, dot: k % 4 === 1, depth: Math.abs(Math.cos(phase)) };
});

function HelixEmblem() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`-2 -2 ${HELIX_W + 4} ${HELIX_H + 4}`}
      className="h-11 w-36 overflow-visible"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="helix-grad" x1="0" y1="0" x2={HELIX_W} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a9d8f" />
          <stop offset="0.55" stopColor="#7b6ba8" />
          <stop offset="1" stopColor="#e76f51" />
        </linearGradient>
      </defs>
      {HELIX_RUNGS.map((r, i) => (
        <g key={i}>
          <line x1={r.x} y1={r.y1} x2={r.x} y2={r.y2} stroke="url(#helix-grad)" strokeWidth="0.9" opacity={0.18 + 0.4 * r.depth} />
          {r.dot && <circle cx={r.x} cy={Math.min(r.y1, r.y2)} r="2.3" fill="url(#helix-grad)" />}
        </g>
      ))}
      <polyline points={HELIX_A} stroke="url(#helix-grad)" strokeWidth="1.6" />
      <polyline points={HELIX_B} stroke="url(#helix-grad)" strokeWidth="1.6" opacity="0.7" />
    </svg>
  );
}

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
        {/* soft veil keeps text/search at AA contrast over the artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[34rem] w-[min(60rem,100vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(255,255,255,0.62),rgba(255,255,255,0.28)_60%,transparent)] dark:bg-[radial-gradient(closest-side,rgba(4,7,26,0.66),rgba(4,7,26,0.3)_60%,transparent)]"
        />
        <HelixEmblem />
        <h1 className="mt-5 text-center text-[2.9rem] font-black leading-none tracking-[-0.045em] sm:text-[5.2rem]">
          <span className="bg-gradient-to-b from-[#10243A] to-[#2b4a6b] bg-clip-text text-transparent dark:from-white dark:to-[#b9c6ff] dark:drop-shadow-[0_0_28px_rgba(140,160,255,0.35)]">
            SHawn
          </span>
          <span className="font-light text-secondary dark:text-primary">_</span>
          <span className="bg-gradient-to-b from-[#10243A] to-[#2b4a6b] bg-clip-text font-medium text-transparent dark:from-white dark:to-[#b9c6ff]">
            LAB
          </span>
        </h1>
        <p className="mt-4 max-w-md text-center text-[0.8rem] font-medium tracking-[0.06em] text-foreground/75 sm:text-sm">
          {t.subtitle}
        </p>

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
              className="h-14 w-full rounded-full border border-white/70 bg-white/60 pl-6 pr-14 text-base text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_12px_44px_-12px_rgba(60,70,140,0.28)] outline-none backdrop-blur-xl transition placeholder:text-foreground/70 focus:border-secondary/70 focus:bg-white/80 focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_0_0_4px_rgba(42,157,143,0.18),0_14px_60px_-10px_rgba(42,157,143,0.4)] dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_12px_50px_-12px_rgba(0,0,0,0.6)] dark:placeholder:text-foreground/65 dark:focus:border-primary/60 dark:focus:bg-white/[0.11] dark:focus:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_0_4px_rgba(78,198,185,0.18),0_14px_60px_-10px_rgba(78,198,185,0.35)] sm:h-16 sm:text-lg"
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
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/70 bg-white/55 px-4 text-sm font-medium text-foreground/90 shadow-[0_6px_20px_-10px_rgba(60,70,140,0.35)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-secondary/60 hover:bg-white/80 hover:text-foreground dark:border-white/12 dark:bg-white/[0.06] dark:shadow-none dark:hover:border-primary/50 dark:hover:bg-white/[0.12]"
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

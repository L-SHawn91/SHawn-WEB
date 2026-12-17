"use client";

import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { trackEngagement } from "@/components/seo/engagement-events";
import { homeCopy } from "@/components/home/home-copy";

// Main page = one search box. It reuses the existing /papers search (query/q params);
// no new search backend. Everything else (datasets, blog, invest, about, bio) lives in the header nav.
export function HomePageClient() {
  const { language } = useLanguage();
  const t = homeCopy[language];
  const [query, setQuery] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    trackEngagement("home_search_submitted", { lane: "papers", query_length: trimmed.length });
    const params = new URLSearchParams({ query: trimmed, q: trimmed, from: "home" });
    window.location.assign(`/papers?${params.toString()}`);
  };

  return (
    <main className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-2xl flex-col items-center justify-center px-5 pb-24">
      <h1 className="sr-only">{t.title}</h1>
      <form onSubmit={onSubmit} role="search" className="w-full">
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
            autoFocus
            className="h-14 w-full rounded-full border border-border bg-card/40 pl-6 pr-14 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-secondary focus:ring-4 focus:ring-secondary/15 sm:h-16 sm:text-lg"
          />
          <button
            type="submit"
            aria-label={t.submit}
            className="absolute right-2 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground sm:h-12 sm:w-12"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </form>
    </main>
  );
}

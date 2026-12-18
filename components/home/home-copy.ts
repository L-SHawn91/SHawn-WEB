// Public homepage copy (ko/en). The main page is a Google-style centerpiece: wordmark, one search box, shortcuts.
// Do NOT add research results, publications, sample sizes, p-values, IF, or any unpublished data here.

export type HomeCopy = {
  title: string;
  subtitle: string;
  searchLabel: string;
  placeholder: string;
  submit: string;
  shortcutsLabel: string;
};

export const homeCopy: Record<"ko" | "en", HomeCopy> = {
  ko: {
    title: "SHawn_LAB",
    subtitle: "이수형 박사 · 후성유전학 · 전산생물학",
    searchLabel: "검색어",
    placeholder: "논문·주제·저자를 검색하세요",
    submit: "검색",
    shortcutsLabel: "바로가기",
  },
  en: {
    title: "SHawn_LAB",
    subtitle: "Dr. Soohyung Lee · Epigenetics & Computational Biology",
    searchLabel: "Search query",
    placeholder: "Search papers, topics, authors",
    submit: "Search",
    shortcutsLabel: "Shortcuts",
  },
};

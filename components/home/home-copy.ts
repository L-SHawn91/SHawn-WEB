// Public homepage copy (ko/en). The main page is a single search box; keep it that way.
// Do NOT add research results, publications, sample sizes, p-values, IF, or any unpublished data here.

export type HomeCopy = {
  title: string;
  searchLabel: string;
  placeholder: string;
  submit: string;
};

export const homeCopy: Record<"ko" | "en", HomeCopy> = {
  ko: {
    title: "SHawn_LAB 검색",
    searchLabel: "검색어",
    placeholder: "논문·주제·저자를 검색하세요",
    submit: "검색",
  },
  en: {
    title: "SHawn_LAB search",
    searchLabel: "Search query",
    placeholder: "Search papers, topics, authors",
    submit: "Search",
  },
};

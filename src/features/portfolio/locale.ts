import { useSearch } from "@tanstack/react-router";
import type { Locale } from "@/features/about/types/about";

export function validateLocaleSearch(search: Record<string, unknown>): { lang?: "ja" | "en" } {
  return search.lang === "en" || search.lang === "ja" ? { lang: search.lang } : {};
}

export function useLocale(): Locale {
  return useSearch({ from: "__root__", select: (search) => search.lang ?? "ja" });
}

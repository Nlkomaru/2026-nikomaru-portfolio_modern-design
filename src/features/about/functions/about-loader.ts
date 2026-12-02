import { aboutData, getLocalizedCareers, getLocalizedQualifications } from "./get-about-content";
import type { Locale } from "../types/about";

export function resolveLocaleParam(localeParam?: string | null): Locale {
  return localeParam === "en" ? "en" : "ja";
}

export function getAboutPayload(locale: Locale) {
  return {
    locale,
    profile: aboutData.profile[locale],
    careers: getLocalizedCareers(locale),
    qualifications: getLocalizedQualifications(locale),
  };
}

export function getCareersPayload(locale: Locale) {
  return {
    locale,
    careers: getLocalizedCareers(locale),
  };
}

export function getQualificationsPayload(locale: Locale) {
  return {
    locale,
    qualifications: getLocalizedQualifications(locale),
  };
}

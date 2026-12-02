import { createServerFn } from "@tanstack/react-start";
import {
  aboutData,
  getLocalizedCareers,
  getLocalizedQualifications,
} from "./functions/get-about-content";
import { resolveLocaleParam } from "./routes";
import type { Locale } from "./types/about";

export const getAbout = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return {
      locale: data.locale,
      profile: aboutData.profile[data.locale],
      careers: getLocalizedCareers(data.locale),
      qualifications: getLocalizedQualifications(data.locale),
    };
  });

export const getCareers = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return {
      locale: data.locale,
      careers: getLocalizedCareers(data.locale),
    };
  });

export const getQualifications = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return {
      locale: data.locale,
      qualifications: getLocalizedQualifications(data.locale),
    };
  });

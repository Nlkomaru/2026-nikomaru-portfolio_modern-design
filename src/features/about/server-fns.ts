import { createServerFn } from "@tanstack/react-start";
import {
  getAboutPayload,
  getCareersPayload,
  getQualificationsPayload,
  resolveLocaleParam,
} from "./functions/about-loader";
import type { Locale } from "./types/about";

export const getAbout = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return getAboutPayload(data.locale);
  });

export const getCareers = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return getCareersPayload(data.locale);
  });

export const getQualifications = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return getQualificationsPayload(data.locale);
  });

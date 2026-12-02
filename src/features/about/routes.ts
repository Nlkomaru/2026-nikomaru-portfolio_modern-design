import { Hono } from "hono";
import {
  aboutData,
  getLocalizedCareers,
  getLocalizedQualifications,
} from "./functions/get-about-content";
import type { Locale } from "./types/about";

export function resolveLocaleParam(localeParam?: string | null): Locale {
  return localeParam === "en" ? "en" : "ja";
}

export const aboutRoutes = new Hono()
  .get("/", (c) => {
    const locale = resolveLocaleParam(c.req.query("locale"));
    const profile = aboutData.profile[locale];
    return c.json({
      locale,
      profile,
      careers: getLocalizedCareers(locale),
      qualifications: getLocalizedQualifications(locale),
    });
  })
  .get("/careers", (c) => {
    const locale = resolveLocaleParam(c.req.query("locale"));
    return c.json({
      locale,
      careers: getLocalizedCareers(locale),
    });
  })
  .get("/qualifications", (c) => {
    const locale = resolveLocaleParam(c.req.query("locale"));
    return c.json({
      locale,
      qualifications: getLocalizedQualifications(locale),
    });
  });

export default aboutRoutes;

import { createServerFn } from "@tanstack/react-start";
import { getProjectBySlug, listProjects, resolveLocaleParam } from "./functions/project-loader";
import type { Locale } from "./types/project";

export const getProjects = createServerFn({ method: "GET" })
  .validator((input: { locale?: Locale } | undefined) => ({
    locale: resolveLocaleParam(input?.locale),
  }))
  .handler(async ({ data }) => {
    return listProjects(data.locale);
  });

export const getProject = createServerFn({ method: "GET" })
  .validator((input: { slug: string; locale?: Locale }) => ({
    slug: input.slug,
    locale: resolveLocaleParam(input.locale),
  }))
  .handler(async ({ data }) => {
    return getProjectBySlug(data.slug, data.locale);
  });

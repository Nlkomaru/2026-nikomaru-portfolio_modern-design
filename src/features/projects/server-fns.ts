import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { isProjectSlug } from "./functions/get-project-markdown";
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
    if (!isProjectSlug(data.slug)) throw notFound();
    return getProjectBySlug(data.slug, data.locale);
  });

import { Hono } from "hono";
import type { ProjectSlug } from "./content/project-slugs";
import { getProjectMarkdown, isProjectSlug, projectSlugs } from "./functions/get-project-markdown";
import { parseProjectMarkdown } from "./functions/parse-project-markdown";
import { resolveParsedProjectAssets } from "./functions/resolve-project-content-assets";
import type { Locale, Project, ProjectBlurhashImage, ProjectImage } from "./types/project";

export interface ProjectAssetsSummary {
  coverImage: ProjectBlurhashImage;
  openGraphImage: string;
  sectionImages: ProjectImage[];
}

export interface ProjectListEntry {
  slug: ProjectSlug;
  locale: Locale;
  frontmatter: Project;
  summary: string;
  assets: ProjectAssetsSummary;
}

export interface ProjectDetail extends ProjectListEntry {
  markdown: string;
  sections: ReturnType<typeof parseProjectMarkdown<Project>>["sections"];
}

export function resolveLocaleParam(localeParam?: string | null): Locale {
  return localeParam === "en" ? "en" : "ja";
}

function loadResolvedProject(slug: ProjectSlug, locale: Locale): ProjectDetail {
  const markdown = getProjectMarkdown(slug, locale);
  const parsed = parseProjectMarkdown<Project>(markdown);
  const resolved = resolveParsedProjectAssets(slug, parsed);

  const sectionImages = resolved.sections
    .map((section) => section.image)
    .filter((image): image is ProjectImage => image !== undefined);

  return {
    slug,
    locale,
    frontmatter: resolved.frontmatter,
    summary: resolved.frontmatter.abstract,
    markdown: resolved.body,
    sections: resolved.sections,
    assets: {
      coverImage: resolved.frontmatter.coverImage,
      openGraphImage: resolved.frontmatter.openGraph.image,
      sectionImages,
    },
  };
}

export function listProjects(locale: Locale): ProjectListEntry[] {
  return projectSlugs.map((slug) => {
    const {
      slug: resolvedSlug,
      locale: resolvedLocale,
      frontmatter,
      summary,
      assets,
    } = loadResolvedProject(slug, locale);
    return {
      slug: resolvedSlug,
      locale: resolvedLocale,
      frontmatter,
      summary,
      assets,
    };
  });
}

export function getProjectBySlug(slug: ProjectSlug, locale: Locale): ProjectDetail {
  return loadResolvedProject(slug, locale);
}

export const projectsRoutes = new Hono()
  .get("/", (c) => {
    const locale = resolveLocaleParam(c.req.query("locale"));
    return c.json({
      locale,
      projects: listProjects(locale),
    });
  })
  .get("/:slug", (c) => {
    const slug = c.req.param("slug");
    if (!isProjectSlug(slug)) {
      return c.json({ error: `Project not found: ${slug}` }, 404);
    }

    const locale = resolveLocaleParam(c.req.query("locale"));
    return c.json(getProjectBySlug(slug, locale));
  });

export default projectsRoutes;

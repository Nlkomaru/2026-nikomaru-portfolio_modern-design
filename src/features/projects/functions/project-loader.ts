import { isProjectSlug, getProjectMarkdown, projectSlugs } from "./get-project-markdown";
import { parseProjectMarkdown } from "./parse-project-markdown";
import { resolveParsedProjectAssets } from "./resolve-project-content-assets";
import type { ProjectSlug } from "../content/project-slugs";
import type { Locale, Project, ProjectBlurhashImage, ProjectImage } from "../types/project";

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

export function getProjectBySlug(slug: string, locale: Locale): ProjectDetail {
  if (!isProjectSlug(slug)) {
    throw new Error(`Project not found: ${slug}`);
  }
  return loadResolvedProject(slug, locale);
}

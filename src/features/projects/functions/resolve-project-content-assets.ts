import type { Project } from "../types/project";
import type { ParsedProjectMarkdown } from "./parse-project-markdown";

const publicAssetPaths = new Set(
  Object.keys(
    import.meta.glob("/public/project-media/*/assets/*.{png,jpg,jpeg,gif,webp,avif,svg}"),
  ),
);

/** Resolve Markdown image paths against the static assets served by Cloudflare. */
export function resolveProjectContentAsset(slug: string, src: string): string {
  const trimmed = src.trim();
  if (trimmed.startsWith("/") || /^[a-zA-Z][a-zA-Z\d+\-.]*:/u.test(trimmed)) {
    return trimmed;
  }

  const relativeFile = trimmed.replace(/^\.\//u, "");
  const url = `/project-media/${slug}/${relativeFile}`;
  if (!publicAssetPaths.has(`/public${url}`)) {
    throw new Error(`[resolve-project-content-assets] Missing public asset "${url}".`);
  }
  return url;
}

/** パース済み markdown の画像参照を一括で解決する。 */
export function resolveParsedProjectAssets(
  slug: string,
  parsed: ParsedProjectMarkdown<Project>,
): ParsedProjectMarkdown<Project> {
  const resolveSrc = (path: string) => resolveProjectContentAsset(slug, path);

  return {
    ...parsed,
    frontmatter: {
      ...parsed.frontmatter,
      coverImage: {
        ...parsed.frontmatter.coverImage,
        src: resolveSrc(parsed.frontmatter.coverImage.src),
      },
      openGraph: {
        ...parsed.frontmatter.openGraph,
        image: resolveSrc(parsed.frontmatter.openGraph.image),
      },
    },
    sections: parsed.sections.map((section) => ({
      ...section,
      image: section.image
        ? {
            ...section.image,
            src: resolveSrc(section.image.src),
          }
        : undefined,
    })),
  };
}

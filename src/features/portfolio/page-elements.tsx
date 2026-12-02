import { useId, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ProjectListEntry } from "@/features/projects/functions/project-loader";

export const buttonLinkClass =
  "inline-flex min-h-11 w-fit items-center justify-center gap-3 border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-paper motion-safe:transition-colors sm:px-5";

export const textLinkClass =
  "inline-flex min-h-11 w-fit items-center gap-2.5 text-sm font-semibold text-accent underline decoration-accent/45 underline-offset-5 hover:decoration-accent";

export const upRightArrow = (
  <ArrowUpRight
    size={21}
    strokeWidth={1.5}
    aria-hidden="true"
    className="shrink-0 text-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
  />
);

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="grid gap-4 border-b border-rule pt-13 pb-8 sm:gap-7 sm:pt-20 sm:pb-11 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:pt-24">
      <h1 className="editorial-title text-[clamp(2.5rem,6.7vw,7rem)] only:col-span-full">
        {title}
      </h1>
      {children && (
        <div className="max-w-xl leading-relaxed text-muted sm:pb-1 sm:text-lg">{children}</div>
      )}
    </header>
  );
}

export function ProjectCard({
  project,
  heading: Heading = "h2",
  layout = "grid",
}: {
  project: ProjectListEntry;
  heading?: "h2" | "h3";
  layout?: "grid" | "row";
}) {
  const titleId = useId();
  const { coverImage, category, openGraph, title } = project.frontmatter;
  const row = layout === "row";

  return (
    <article className="min-w-0">
      <Link
        to="/projects/$project"
        params={{ project: project.slug }}
        aria-labelledby={titleId}
        className={
          row
            ? "group grid grid-cols-[0.8fr_1fr] items-start gap-4 border-b border-rule pb-5 sm:gap-6"
            : "group block border-b border-rule pb-5"
        }
      >
        <div
          className={
            row
              ? "aspect-[4/3] overflow-hidden bg-linen sm:aspect-[8/5]"
              : "aspect-[8/5] overflow-hidden bg-linen"
          }
        >
          <img
            src={coverImage.src}
            alt={coverImage.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035]"
          />
        </div>
        <div className={row ? "min-w-0" : "mt-4 sm:mt-5"}>
          {category && <p className="mb-1 text-xs font-medium text-muted sm:text-sm">{category}</p>}
          <div className="flex items-baseline justify-between gap-3">
            <Heading
              id={titleId}
              className={
                row
                  ? "font-display text-[clamp(1.85rem,3vw,3.1rem)] leading-none tracking-[-0.035em]"
                  : "font-display text-[clamp(2.55rem,5vw,4rem)] leading-none tracking-[-0.04em]"
              }
            >
              {title}
            </Heading>
            {upRightArrow}
          </div>
          <p
            className={
              row
                ? "mt-2 line-clamp-3 text-xs leading-relaxed text-muted sm:text-sm"
                : "mt-2.5 max-w-[65ch] text-sm leading-relaxed text-muted"
            }
          >
            {openGraph.description}
          </p>
        </div>
      </Link>
    </article>
  );
}

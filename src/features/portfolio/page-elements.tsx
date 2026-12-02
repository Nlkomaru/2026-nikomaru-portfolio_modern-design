import { useId, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ProjectListEntry } from "@/features/projects/functions/project-loader";

export const buttonLinkClass =
  "inline-flex min-h-11 w-fit items-center justify-center gap-2.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper hover:bg-ink/88 motion-safe:transition-colors sm:px-6";

export const secondaryButtonLinkClass =
  "inline-flex min-h-11 w-fit items-center justify-center gap-2.5 rounded-full border border-ink/15 bg-elevated px-5 py-2.5 text-sm font-medium text-ink hover:bg-surface motion-safe:transition-colors sm:px-6";

export const textLinkClass =
  "inline-flex min-h-10 w-fit items-center gap-1.5 text-sm font-semibold text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent motion-safe:transition-colors";

export const upRightArrow = (
  <ArrowUpRight
    size={18}
    strokeWidth={1.75}
    aria-hidden="true"
    className="shrink-0 text-muted group-hover:text-accent motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
  />
);

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="grid gap-4 pt-12 pb-10 sm:gap-6 sm:pt-16 sm:pb-14 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:pt-20 lg:pb-16">
      <h1 className="editorial-title text-[clamp(2.4rem,5.8vw,5.25rem)] only:col-span-full">
        {title}
      </h1>
      {children && (
        <div className="max-w-xl text-base leading-relaxed text-muted sm:pb-1 sm:text-lg">
          {children}
        </div>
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
            ? "group grid grid-cols-[0.8fr_1fr] items-center gap-4 rounded-2xl border border-ink/5 bg-surface p-3 hover:bg-surface/80 motion-safe:transition-colors sm:gap-5 sm:p-4"
            : "group block rounded-2xl border border-ink/5 bg-surface p-3 hover:bg-surface/80 motion-safe:transition-colors sm:p-4"
        }
      >
        <div
          className={
            row
              ? "aspect-[4/3] overflow-hidden rounded-xl bg-elevated sm:aspect-[8/5]"
              : "aspect-[8/5] overflow-hidden rounded-xl bg-elevated"
          }
        >
          <img
            src={coverImage.src}
            alt={coverImage.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        </div>
        <div className={row ? "min-w-0 pe-1" : "mt-4 px-1 pb-1 sm:mt-5"}>
          {category && <p className="mb-1 text-xs font-medium text-muted sm:text-sm">{category}</p>}
          <div className="flex items-baseline justify-between gap-3">
            <Heading
              id={titleId}
              className={
                row
                  ? "font-sans text-lg leading-[1.25] font-semibold tracking-[-0.02em] text-ink sm:text-xl"
                  : "font-sans text-xl leading-[1.2] font-semibold tracking-[-0.025em] text-ink sm:text-2xl"
              }
            >
              {title}
            </Heading>
            {upRightArrow}
          </div>
          <p
            className={
              row
                ? "mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm"
                : "mt-2 max-w-[65ch] text-sm leading-relaxed text-muted"
            }
          >
            {openGraph.description}
          </p>
        </div>
      </Link>
    </article>
  );
}

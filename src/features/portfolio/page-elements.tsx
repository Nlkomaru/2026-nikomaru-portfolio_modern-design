import { useId, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { ProjectListEntry } from "@/features/projects/functions/project-loader";

export const roundLinkClass =
  "inline-flex min-h-11 w-fit items-center justify-center gap-3 rounded-full border border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-paper motion-safe:transition-colors sm:px-5";

export const circleArrow = (
  <span className="inline-grid size-10 shrink-0 place-items-center rounded-full border border-rule bg-paper text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-paper motion-safe:transition-colors">
    <ArrowUpRight size={18} strokeWidth={1.7} aria-hidden="true" />
  </span>
);

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-rule pt-13 pb-8 sm:pt-20 sm:pb-11">
      <h1 className="editorial-title">{title}</h1>
      {children && (
        <div className="mt-5 max-w-2xl leading-relaxed text-muted sm:text-lg">{children}</div>
      )}
    </div>
  );
}

export function ProjectCard({
  project,
  heading: Heading = "h2",
}: {
  project: ProjectListEntry;
  heading?: "h2" | "h3";
}) {
  const titleId = useId();
  const { coverImage, category, openGraph, title } = project.frontmatter;

  return (
    <article className="min-w-0">
      <Link
        to="/projects/$project"
        params={{ project: project.slug }}
        aria-labelledby={titleId}
        className="group block rounded-xl"
      >
        <div className="aspect-[8/5] overflow-hidden rounded-xl bg-mist">
          <img
            src={coverImage.src}
            alt={coverImage.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.035]"
          />
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            {category && (
              <p className="mb-1 text-xs font-medium text-muted sm:text-sm">{category}</p>
            )}
            <Heading
              id={titleId}
              className="font-display text-2xl leading-none font-semibold tracking-[-0.05em] sm:text-3xl"
            >
              {title}
            </Heading>
          </div>
          {circleArrow}
        </div>
        <p className="mt-2 max-w-[53ch] text-sm leading-relaxed text-muted">
          {openGraph.description}
        </p>
      </Link>
    </article>
  );
}

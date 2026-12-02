import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { copy } from "@/features/portfolio/copy";
import { secondaryButtonLinkClass } from "@/features/portfolio/page-elements";
import { PortfolioMarkdown } from "@/features/portfolio/portfolio-markdown";
import { getProject } from "@/features/projects/server-fns";

export const Route = createFileRoute("/projects/$project")({
  loaderDeps: ({ search }) => ({ locale: search.lang ?? "ja" }),
  loader: ({ params: { project }, deps: { locale } }) =>
    getProject({ data: { slug: project, locale } }),
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const { openGraph } = loaderData.frontmatter;
    return {
      meta: [
        { title: `${openGraph.title} | Nikomaru` },
        { name: "description", content: openGraph.description },
        { property: "og:title", content: openGraph.title },
        { property: "og:description", content: openGraph.description },
        { property: "og:image", content: openGraph.image },
        { property: "og:image:alt", content: openGraph.imageAlt },
      ],
    };
  },
  component: ProjectPage,
});

function ProjectPage() {
  const { frontmatter, locale, sections } = Route.useLoaderData();
  const { title, category, coverImage, abstract, metaItems } = frontmatter;

  return (
    <article className="site-width py-8 sm:py-14 lg:py-16">
      <Link to="/projects" className={secondaryButtonLinkClass}>
        <ArrowLeft size={16} aria-hidden="true" />
        {copy[locale].backToWork}
      </Link>
      <header className="mt-8 grid gap-6 sm:mt-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-14">
        <div>
          {category && (
            <p className="mb-4 inline-flex items-center rounded-full bg-surface px-3.5 py-1 text-xs font-medium text-accent">
              {category}
            </p>
          )}
          <h1 className="editorial-title text-[clamp(2.5rem,6vw,5.5rem)] wrap-anywhere">{title}</h1>
        </div>
        <PortfolioMarkdown>{abstract}</PortfolioMarkdown>
      </header>

      <img
        src={coverImage.src}
        alt={coverImage.alt}
        fetchPriority="high"
        className="my-8 h-auto w-full rounded-3xl bg-surface object-cover sm:my-10"
      />

      {metaItems.length > 0 && (
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metaItems.map(({ term, description, href }) => (
            <div
              key={term}
              className="min-w-0 rounded-2xl border border-ink/5 bg-surface px-5 py-4"
            >
              <dt className="text-xs font-semibold tracking-wide text-muted">{term}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed wrap-anywhere text-ink">
                {href ? (
                  <a
                    href={href}
                    className="inline-flex items-start gap-1 font-medium text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent"
                  >
                    {description}
                    <ArrowUpRight size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  description
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-12 space-y-12 sm:mt-16 sm:space-y-16">
        {sections.map(({ text, image, layout }, index) => {
          const figure = image && image.src !== coverImage.src ? image : undefined;
          return (
            <section key={index} className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
              <div className={figure ? "" : "max-w-3xl lg:col-span-2"}>
                <PortfolioMarkdown>{text}</PortfolioMarkdown>
              </div>
              {figure && (
                <figure className={layout === "left-image" ? "lg:order-first" : ""}>
                  <img
                    src={figure.src}
                    alt={figure.alt}
                    loading="lazy"
                    className="w-full rounded-2xl bg-surface object-cover"
                  />
                  {figure.caption && (
                    <figcaption className="mt-2.5 px-1 text-sm text-muted">
                      {figure.caption}
                    </figcaption>
                  )}
                </figure>
              )}
            </section>
          );
        })}
      </div>
    </article>
  );
}

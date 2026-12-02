import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { copy } from "@/features/portfolio/copy";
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
    <article className="site-width py-7 sm:py-12">
      <Link
        to="/projects"
        className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-accent hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {copy[locale].backToWork}
      </Link>
      <header className="mt-6 grid gap-5 border-b border-rule pb-7 sm:mt-9 sm:pb-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end lg:gap-15">
        <div>
          {category && <p className="mb-3 text-sm font-medium text-accent">{category}</p>}
          <h1 className="editorial-title text-[clamp(3.1rem,8vw,8.5rem)] wrap-anywhere">{title}</h1>
        </div>
        <PortfolioMarkdown>{abstract}</PortfolioMarkdown>
      </header>

      <img
        src={coverImage.src}
        alt={coverImage.alt}
        fetchPriority="high"
        className="my-5 h-auto w-full bg-linen sm:my-8"
      />

      {metaItems.length > 0 && (
        <dl className="grid gap-x-6 gap-y-4 border-y border-rule py-5 text-sm sm:grid-cols-3 lg:grid-cols-6">
          {metaItems.map(({ term, description, href }) => (
            <div key={term} className="min-w-0">
              <dt className="font-semibold">{term}</dt>
              <dd className="mt-1.5 leading-relaxed wrap-anywhere text-muted">
                {href ? (
                  <a
                    href={href}
                    className="inline-flex items-start gap-1 underline underline-offset-3"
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
      <div className="border-b border-rule">
        {sections.map(({ text, image, layout }, index) => {
          const figure = image && image.src !== coverImage.src ? image : undefined;
          return (
            <section
              key={index}
              className="grid items-start gap-8 border-rule py-9 not-first:border-t sm:py-13 lg:grid-cols-2 lg:gap-15"
            >
              <div className={figure ? "" : "max-w-3xl lg:col-span-2"}>
                <PortfolioMarkdown>{text}</PortfolioMarkdown>
              </div>
              {figure && (
                <figure className={layout === "left-image" ? "lg:order-first" : ""}>
                  <img
                    src={figure.src}
                    alt={figure.alt}
                    loading="lazy"
                    className="w-full bg-linen"
                  />
                  {figure.caption && (
                    <figcaption className="mt-2 text-sm text-muted">{figure.caption}</figcaption>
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

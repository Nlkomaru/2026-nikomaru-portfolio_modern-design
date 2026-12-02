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
    <article className="site-width py-9 sm:py-14">
      <Link
        to="/projects"
        className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-pine hover:underline"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {copy[locale].backToWork}
      </Link>
      <header className="mt-7 grid gap-8 border-b border-rule pb-9 sm:mt-10 lg:grid-cols-[1.55fr_1fr] lg:gap-15">
        <div>
          {category && <p className="mb-3 text-sm font-medium text-pine">{category}</p>}
          <h1 className="editorial-title mb-5">{title}</h1>
          <PortfolioMarkdown>{abstract}</PortfolioMarkdown>
        </div>
        {metaItems.length > 0 && (
          <dl className="grid gap-x-5 gap-y-3 text-sm sm:grid-cols-2">
            {metaItems.map(({ term, description, href }) => (
              <div key={term} className="border-t border-rule pt-2.5">
                <dt className="font-semibold">{term}</dt>
                <dd className="mt-1 leading-relaxed text-muted">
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
      </header>

      <img
        src={coverImage.src}
        alt={coverImage.alt}
        fetchPriority="high"
        className="my-7 max-h-[min(74vh,48rem)] w-full rounded-2xl bg-mist object-contain sm:my-10"
      />
      <div className="border-b border-rule">
        {sections.map(({ text, image, layout }, index) => {
          const figure = image && image.src !== coverImage.src ? image : undefined;
          return (
            <section
              key={index}
              className="grid items-start gap-6 border-t border-rule py-8 sm:py-11 lg:grid-cols-2 lg:gap-13"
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
                    className="w-full rounded-xl bg-mist"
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

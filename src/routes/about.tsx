import { createFileRoute } from "@tanstack/react-router";
import { formatAboutDate, formatAboutPeriod } from "@/features/about/functions/format-about-date";
import { getAbout } from "@/features/about/server-fns";
import { PageHeading } from "@/features/portfolio/page-elements";
import { PortfolioMarkdown } from "@/features/portfolio/portfolio-markdown";

export const Route = createFileRoute("/about")({
  loaderDeps: ({ search }) => ({ locale: search.lang ?? "ja" }),
  loader: ({ deps: { locale } }) => getAbout({ data: { locale } }),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.profile.pageTitle} | Nikomaru` },
          { name: "description", content: loaderData.profile.metaDescription },
        ]
      : [],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { profile, careers, qualifications, locale } = Route.useLoaderData();

  return (
    <div className="site-width pb-12 sm:pb-20">
      <PageHeading title={profile.pageTitle} />
      <section className="grid items-start gap-7 border-b border-rule py-9 sm:grid-cols-[12rem_1fr] sm:gap-14 sm:py-13 lg:grid-cols-[17rem_1fr] lg:py-16">
        <div className="flex items-center gap-4 sm:flex-col sm:items-start">
          <img
            src="/profile.avif"
            alt={profile.avatarAlt}
            width="128"
            height="128"
            className="size-22 bg-linen object-cover sm:size-36 lg:size-40"
          />
          <h2 className="font-display text-5xl leading-none tracking-[-0.045em]">Nikomaru</h2>
        </div>
        <div className="max-w-3xl">
          <PortfolioMarkdown>{profile.intro}</PortfolioMarkdown>
        </div>
      </section>

      <div className="grid gap-x-14 gap-y-10 border-b border-rule py-9 sm:py-13 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h2 className="mb-3 font-display text-3xl tracking-tight sm:text-4xl">
            {profile.careerTitle}
          </h2>
          <p className="mb-6 text-sm text-muted">{profile.careerDescription}</p>
          <ul className="divide-y divide-rule border-y border-rule">
            {careers.map(({ id, startDate, endDate, title, description }) => (
              <li
                key={id}
                className="grid gap-1.5 py-4 sm:grid-cols-[minmax(8rem,13rem)_1fr] sm:gap-5"
              >
                <span className="text-sm text-muted">
                  {formatAboutPeriod(startDate, endDate, locale, profile.presentLabel)}
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="mb-3 font-display text-3xl tracking-tight sm:text-4xl">
            {profile.qualificationTitle}
          </h2>
          <p className="mb-6 text-sm text-muted">{profile.qualificationDescription}</p>
          {qualifications.length === 0 ? (
            <p>{profile.qualificationEmptyLabel}</p>
          ) : (
            <ul className="divide-y divide-rule border-y border-rule">
              {qualifications.map(({ id, name, issuer, acquiredAt, expectedAt }) => {
                const date = acquiredAt ?? expectedAt;
                return (
                  <li key={id} className="py-4">
                    <h3 className="font-semibold">{name}</h3>
                    <p className="mt-1 text-sm text-muted">{issuer}</p>
                    {date && (
                      <p className="mt-1 text-sm text-muted">
                        <time dateTime={date}>{formatAboutDate(date, locale)}</time>
                        {expectedAt && ` (${profile.qualificationExpectedLabel})`}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="border-b border-rule py-9 sm:py-13">
        <h2 className="editorial-title mb-7">{profile.sectionTitles.hobby}</h2>
        <div className="grid gap-9 sm:grid-cols-2 sm:gap-10">
          {profile.stories.map(({ id, title, image, body }) => (
            <article key={id}>
              <figure>
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className="aspect-[16/10] w-full bg-linen object-cover"
                />
                <figcaption className="mt-2 text-sm text-muted">{image.caption}</figcaption>
              </figure>
              <h3 className="my-4 font-display text-3xl tracking-tight">{title}</h3>
              <PortfolioMarkdown>{body}</PortfolioMarkdown>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-3xl pt-9 sm:pt-13">
        <h2 className="editorial-title mb-5">{profile.sectionTitles.future}</h2>
        <PortfolioMarkdown>{profile.future}</PortfolioMarkdown>
      </section>
    </div>
  );
}

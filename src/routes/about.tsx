import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { formatAboutDate, formatAboutPeriod } from "@/features/about/functions/format-about-date";
import { getAbout } from "@/features/about/server-fns";
import { PageHeading } from "@/features/portfolio/page-elements";
import { PortfolioMarkdown } from "@/features/portfolio/portfolio-markdown";
import { githubUrl } from "@/features/portfolio/site-layout";

const socialLinks = [
  { href: githubUrl, name: "GitHub" },
  { href: "https://www.instagram.com/nikomaru0102/", name: "Instagram" },
  { href: "https://x.com/nikomaru0102", name: "X" },
];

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
    <div className="site-width pb-15 sm:pb-22">
      <PageHeading title={profile.pageTitle} />

      <section className="grid items-start gap-8 sm:gap-12 lg:grid-cols-[20rem_1fr] lg:gap-16">
        <div className="rounded-3xl bg-surface p-3 lg:sticky lg:top-24">
          <img
            src="/profile.avif"
            alt={profile.avatarAlt}
            width="512"
            height="512"
            className="aspect-square w-full rounded-2xl bg-elevated object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-4xl leading-[1.1] tracking-[-0.025em] sm:text-5xl">
              Nikomaru
            </h2>
            <ul className="flex flex-wrap gap-2">
              {socialLinks.map(({ href, name }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-ink/12 bg-elevated px-4 py-2 text-sm font-medium text-ink hover:bg-surface motion-safe:transition-colors"
                  >
                    {name}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 max-w-3xl">
            <PortfolioMarkdown>{profile.intro}</PortfolioMarkdown>
          </div>
        </div>
      </section>

      <div className="mt-14 grid gap-8 sm:mt-20 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <section className="rounded-3xl bg-surface p-6 sm:p-8">
          <h2 className="font-display text-3xl tracking-[-0.02em] sm:text-4xl">
            {profile.careerTitle}
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">{profile.careerDescription}</p>
          <ul className="space-y-3">
            {careers.map(({ id, startDate, endDate, title, description }) => (
              <li key={id} className="rounded-2xl bg-elevated p-4 sm:p-5">
                <span className="inline-block rounded-full bg-surface px-3 py-1 text-xs font-medium text-muted">
                  {formatAboutPeriod(startDate, endDate, locale, profile.presentLabel)}
                </span>
                <h3 className="mt-2.5 font-sans text-base font-semibold text-ink sm:text-lg">
                  {title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl bg-surface p-6 sm:p-8">
          <h2 className="font-display text-3xl tracking-[-0.02em] sm:text-4xl">
            {profile.qualificationTitle}
          </h2>
          <p className="mt-2 mb-6 text-sm text-muted">{profile.qualificationDescription}</p>
          {qualifications.length === 0 ? (
            <p className="rounded-2xl bg-elevated p-4 text-sm text-muted">
              {profile.qualificationEmptyLabel}
            </p>
          ) : (
            <ul className="space-y-3">
              {qualifications.map(({ id, name, issuer, acquiredAt, expectedAt }) => {
                const date = acquiredAt ?? expectedAt;
                return (
                  <li key={id} className="rounded-2xl bg-elevated p-4 sm:p-5">
                    <h3 className="font-sans text-base font-semibold text-ink">{name}</h3>
                    <p className="mt-1 text-sm text-muted">{issuer}</p>
                    {date && (
                      <p className="mt-2 text-xs font-medium text-muted">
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

      <section className="mt-16 sm:mt-24">
        <h2 className="editorial-title mb-8">{profile.sectionTitles.hobby}</h2>
        <div className="grid gap-6 sm:grid-cols-2 sm:gap-8">
          {profile.stories.map(({ id, title, image, body }) => (
            <article key={id} className="rounded-3xl bg-surface p-5 sm:p-6">
              <figure>
                <div className="overflow-hidden rounded-2xl bg-elevated">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-2.5 px-1 text-xs text-muted sm:text-sm">
                  {image.caption}
                </figcaption>
              </figure>
              <h3 className="my-4 px-1 font-display text-2xl tracking-[-0.02em] sm:text-3xl">
                {title}
              </h3>
              <div className="px-1">
                <PortfolioMarkdown>{body}</PortfolioMarkdown>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 rounded-3xl bg-surface p-6 sm:mt-24 sm:p-10">
        <div className="max-w-3xl">
          <h2 className="editorial-title mb-5">{profile.sectionTitles.future}</h2>
          <PortfolioMarkdown>{profile.future}</PortfolioMarkdown>
        </div>
      </section>
    </div>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatAboutDate } from "@/features/about/functions/format-about-date";
import { getPhotos } from "@/features/photos/server-fns";
import type { PhotoEntry } from "@/features/photos/types";
import { copy } from "@/features/portfolio/copy";
import { upRightArrow, ProjectCard, textLinkClass } from "@/features/portfolio/page-elements";
import { githubUrl } from "@/features/portfolio/site-layout";
import { getProjects } from "@/features/projects/server-fns";
import { getSweets } from "@/features/sweets/server-fns";
import { getTalks } from "@/features/talks/server-fns";
import { getTalkDate } from "@/features/talks/slide-info";

const coverPhotoId = "019d8f84-e6e8-7a78-8f0f-fc9e725ab651";
const galleryPhotoId = "01a1aa9f-38b5-7d04-91d8-ca4cb33c10f6";
const selectedProjects = ["MoriPath", "Chlorophyll", "MineAuth"];

export const Route = createFileRoute("/")({
  loaderDeps: ({ search }) => ({ locale: search.lang ?? "ja" }),
  loader: async ({ deps: { locale } }) => {
    const [projects, photos, sweets, talks] = await Promise.all([
      getProjects({ data: { locale } }),
      getPhotos(),
      getSweets(),
      getTalks().catch(() => []),
    ]);
    return {
      locale,
      projects: selectedProjects.flatMap((slug) =>
        projects.filter((project) => project.slug === slug),
      ),
      coverPhoto: photos.find((photo) => photo.id === coverPhotoId),
      galleryPhoto: photos.find((photo) => photo.id === galleryPhotoId) ?? photos[0],
      sweet: sweets[0],
      talks: talks.slice(0, 3),
    };
  },
  head: ({ loaderData }) => ({
    meta: [{ name: "description", content: copy[loaderData?.locale ?? "ja"].intro }],
  }),
  component: IndexPage,
});

function HomeHero({ photo, locale }: { photo: PhotoEntry | undefined; locale: keyof typeof copy }) {
  const strings = copy[locale];
  return (
    <section className="relative isolate overflow-hidden bg-night text-paper [&_:focus-visible]:outline-paper">
      {photo && (
        <figure className="absolute inset-0">
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={strings.heroAlt}
            fetchPriority="high"
            className="size-full object-cover object-[62%_51%] md:object-[50%_49%]"
          />
          <div className="hero-shade absolute inset-0" />
          <figcaption className="absolute inset-x-0 bottom-4 z-10 text-right sm:bottom-6">
            <div className="site-width">
              <Link
                to="/photos"
                className="inline-flex min-h-8 items-center gap-2 bg-night/85 px-2.5 py-1 text-xs font-medium text-paper underline decoration-paper/45 underline-offset-4 hover:decoration-paper"
              >
                {strings.heroCaption}
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </figcaption>
        </figure>
      )}
      <div className="site-width pointer-events-none relative flex min-h-[34.875rem] flex-col items-start justify-start pt-15 pb-22 sm:min-h-[37rem] sm:justify-center sm:pt-15 sm:pb-15 lg:min-h-[40.625rem]">
        <p className="mb-5 text-sm font-semibold text-paper/90 sm:mb-7">{strings.role}</p>
        <h1
          className={
            locale === "ja"
              ? "font-display text-[clamp(2.14rem,10.6vw,5.45rem)] leading-[1.18] font-medium tracking-[-0.072em]"
              : "font-display text-[clamp(2.92rem,10.8vw,7.9rem)] leading-[0.91] tracking-[-0.055em]"
          }
        >
          <span className="block">{strings.heroFirst}</span>
          {locale === "en" ? " " : null}
          <span className="block">{strings.heroSecond}</span>
        </h1>
        <p className="mt-6 max-w-[39ch] text-sm leading-[1.84] text-paper/90 sm:mt-8 sm:text-base">
          {strings.intro}
        </p>
        <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-9">
          <Link
            to="/projects"
            className="inline-flex min-h-11 items-center gap-3 bg-paper px-4 py-2 text-sm font-semibold text-ink hover:bg-linen motion-safe:transition-colors sm:px-5"
          >
            {strings.viewWork}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <a
            href={githubUrl}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline decoration-paper/45 underline-offset-5 hover:decoration-paper"
          >
            GitHub
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

function IndexPage() {
  const { locale, projects, coverPhoto, galleryPhoto, sweet, talks } = Route.useLoaderData();
  const strings = copy[locale];
  const [featured, ...otherProjects] = projects;

  return (
    <>
      <HomeHero photo={coverPhoto} locale={locale} />
      <div className="site-width">
        <section aria-labelledby="selected-projects" className="py-13 sm:py-18 lg:py-20">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-1 border-b border-rule pb-4 sm:mb-8 sm:pb-6">
            <h2
              id="selected-projects"
              className="editorial-title text-[clamp(2.1rem,4.4vw,3.7rem)]"
            >
              {strings.selectedWork}
            </h2>
            <Link to="/projects" className={textLinkClass}>
              {strings.allProjects}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid items-start gap-7 lg:grid-cols-[1.4fr_1fr] lg:gap-8">
            {featured && <ProjectCard project={featured} heading="h3" />}
            <div className="grid gap-5">
              {otherProjects.map((project) => (
                <ProjectCard project={project} layout="row" heading="h3" key={project.slug} />
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="talks"
          className="grid gap-6 border-y border-rule py-8 sm:gap-10 sm:py-10 lg:grid-cols-[0.75fr_1.25fr]"
        >
          <div>
            <h2 id="talks" className="editorial-title text-[clamp(2.1rem,4.4vw,3.7rem)]">
              {strings.talks}
            </h2>
            <p className="mt-3 max-w-[33ch] text-sm leading-relaxed text-muted sm:mt-4 sm:text-base">
              {strings.talksIntro}
            </p>
            <Link to="/talks" className={`mt-3 ${textLinkClass}`}>
              {strings.viewTalks}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {talks.length > 0 && (
            <ul className="divide-y divide-rule border-t border-rule lg:border-0">
              {talks.map((talk) => {
                const date = getTalkDate(talk);
                return (
                  <li key={talk.id}>
                    <a
                      href={talk.slideUrl}
                      className="group grid grid-cols-[1fr_auto] items-center gap-3 py-3.5 text-ink hover:text-accent sm:grid-cols-[7.5rem_1fr_auto]"
                    >
                      {date && (
                        <time
                          dateTime={date}
                          className="col-span-2 text-xs text-muted sm:col-span-1"
                        >
                          {formatAboutDate(date, locale)}
                        </time>
                      )}
                      <span className={date ? "font-medium" : "font-medium sm:col-start-2"}>
                        {talk.title}
                      </span>
                      {upRightArrow}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="outside-code" className="py-13 sm:py-18 lg:py-20">
          <h2
            id="outside-code"
            className="editorial-title mb-6 text-[clamp(2.1rem,4.4vw,3.7rem)] sm:mb-9"
          >
            {strings.outsideCode}
          </h2>
          <div className="grid items-start gap-7 sm:grid-cols-[1.25fr_1fr] lg:gap-8">
            <Link to="/photos" className="group block border-b border-rule pb-5">
              {galleryPhoto && (
                <img
                  src={galleryPhoto.src}
                  alt={galleryPhoto.alt}
                  width={galleryPhoto.width}
                  height={galleryPhoto.height}
                  loading="lazy"
                  className="aspect-[8/5] w-full bg-linen object-cover sm:aspect-[8/4]"
                />
              )}
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl tracking-tight sm:text-4xl">
                    {strings.photos}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{strings.photosIntro}</p>
                </div>
                {upRightArrow}
              </div>
            </Link>
            <Link
              to="/photos"
              hash="baking"
              className="group block border-b border-rule pb-5 sm:mt-12"
            >
              {sweet && (
                <img
                  src={sweet.src}
                  alt={sweet.alt}
                  loading="lazy"
                  className="aspect-[8/5] w-full bg-linen object-cover sm:aspect-[8/4]"
                />
              )}
              <div className="mt-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl tracking-tight sm:text-4xl">
                    {strings.sweets}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{strings.sweetsIntro}</p>
                </div>
                {upRightArrow}
              </div>
            </Link>
          </div>
        </section>

        <section className="mb-12 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6 sm:mb-16 sm:pt-8">
          <div className="flex items-center gap-4">
            <img
              src="/profile.avif"
              width="64"
              height="64"
              alt=""
              loading="lazy"
              className="size-14 bg-linen object-cover"
            />
            <div>
              <h2 className="font-display text-4xl leading-none tracking-tight">Nikomaru</h2>
              <p className="mt-1 text-sm text-muted">{strings.role}</p>
            </div>
          </div>
          <Link to="/about" className={textLinkClass}>
            {strings.viewAbout}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { formatAboutDate } from "@/features/about/functions/format-about-date";
import { getPhotos } from "@/features/photos/server-fns";
import type { PhotoEntry } from "@/features/photos/types";
import { copy } from "@/features/portfolio/copy";
import {
  buttonLinkClass,
  ProjectCard,
  secondaryButtonLinkClass,
  upRightArrow,
} from "@/features/portfolio/page-elements";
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
    <div className="site-width pt-2 sm:pt-3">
      <section className="relative isolate overflow-hidden rounded-3xl bg-night text-paper [&_:focus-visible]:outline-paper">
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
            <figcaption className="absolute right-4 bottom-4 z-10 sm:right-6 sm:bottom-6">
              <Link
                to="/photos"
                className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-paper/15 bg-night/70 px-3 py-1 text-xs font-medium text-paper/90 backdrop-blur-sm hover:bg-night/85 hover:text-paper motion-safe:transition-colors"
              >
                {strings.heroCaption}
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>
        )}
        <div className="pointer-events-none relative flex min-h-[31rem] flex-col items-start justify-center px-6 pt-14 pb-20 sm:min-h-[35rem] sm:px-10 sm:pt-18 sm:pb-24 lg:min-h-[39rem] lg:px-14">
          <p className="mb-5 inline-flex items-center rounded-full border border-paper/15 bg-paper/10 px-3.5 py-1 text-xs font-medium text-paper/90 backdrop-blur-sm sm:mb-6 sm:text-sm">
            {strings.role}
          </p>
          <h1 className="font-sans text-[clamp(2.25rem,6.5vw,4.75rem)] leading-[1.12] font-bold tracking-[-0.03em] text-balance">
            <span className="block">{strings.heroFirst}</span>
            {locale === "en" ? " " : null}
            <span className="block">{strings.heroSecond}</span>
          </h1>
          <p className="mt-5 max-w-[42ch] text-sm leading-[1.8] text-paper/88 sm:mt-6 sm:text-base">
            {strings.intro}
          </p>
          <div className="pointer-events-auto mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
            <Link
              to="/projects"
              className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-paper px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface motion-safe:transition-colors sm:px-6"
            >
              {strings.viewWork}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a
              href={githubUrl}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-paper/20 bg-paper/10 px-5 py-2.5 text-sm font-medium text-paper backdrop-blur-sm hover:bg-paper/18 motion-safe:transition-colors"
            >
              GitHub
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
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
        <section aria-labelledby="selected-projects" className="py-14 sm:py-20 lg:py-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
            <h2 id="selected-projects" className="editorial-title text-[clamp(2rem,4.2vw,3.5rem)]">
              {strings.selectedWork}
            </h2>
            <Link to="/projects" className={secondaryButtonLinkClass}>
              {strings.allProjects}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-8">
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
          className="grid gap-8 rounded-3xl bg-surface p-6 sm:gap-10 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:p-12"
        >
          <div className="flex flex-col justify-between gap-6">
            <div>
              <h2 id="talks" className="editorial-title text-[clamp(2rem,4.2vw,3.5rem)]">
                {strings.talks}
              </h2>
              <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-muted sm:mt-4 sm:text-base">
                {strings.talksIntro}
              </p>
            </div>
            <Link to="/talks" className={secondaryButtonLinkClass}>
              {strings.viewTalks}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {talks.length > 0 && (
            <ul className="grid gap-3">
              {talks.map((talk) => {
                const date = getTalkDate(talk);
                return (
                  <li key={talk.id}>
                    <a
                      href={talk.slideUrl}
                      className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 rounded-2xl border border-ink/5 bg-elevated px-5 py-4 text-ink hover:shadow-sm motion-safe:transition-shadow sm:grid-cols-[7.5rem_1fr_auto]"
                    >
                      {date && (
                        <time
                          dateTime={date}
                          className="col-span-2 text-xs text-muted sm:col-span-1"
                        >
                          {formatAboutDate(date, locale)}
                        </time>
                      )}
                      <span
                        className={
                          date
                            ? "font-medium group-hover:text-accent motion-safe:transition-colors"
                            : "font-medium group-hover:text-accent motion-safe:transition-colors sm:col-start-2"
                        }
                      >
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

        <section aria-labelledby="outside-code" className="py-14 sm:py-20 lg:py-24">
          <h2
            id="outside-code"
            className="editorial-title mb-8 text-[clamp(2rem,4.2vw,3.5rem)] sm:mb-10"
          >
            {strings.outsideCode}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <Link
              to="/photos"
              className="group block rounded-3xl border border-ink/5 bg-surface p-4 hover:bg-surface/80 motion-safe:transition-colors sm:p-5"
            >
              {galleryPhoto && (
                <div className="overflow-hidden rounded-2xl bg-elevated">
                  <img
                    src={galleryPhoto.src}
                    alt={galleryPhoto.alt}
                    width={galleryPhoto.width}
                    height={galleryPhoto.height}
                    loading="lazy"
                    className="aspect-[8/5] w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="mt-4 flex items-start justify-between gap-4 px-1 pb-1">
                <div>
                  <h3 className="font-sans text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                    {strings.photos}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{strings.photosIntro}</p>
                </div>
                {upRightArrow}
              </div>
            </Link>
            <Link
              to="/photos"
              hash="baking"
              className="group block rounded-3xl border border-ink/5 bg-surface p-4 hover:bg-surface/80 motion-safe:transition-colors sm:p-5"
            >
              {sweet && (
                <div className="overflow-hidden rounded-2xl bg-elevated">
                  <img
                    src={sweet.src}
                    alt={sweet.alt}
                    loading="lazy"
                    className="aspect-[8/5] w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="mt-4 flex items-start justify-between gap-4 px-1 pb-1">
                <div>
                  <h3 className="font-sans text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
                    {strings.sweets}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{strings.sweetsIntro}</p>
                </div>
                {upRightArrow}
              </div>
            </Link>
          </div>
        </section>

        <section className="mb-8 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-ink/8 bg-elevated p-6 sm:mb-12 sm:p-8">
          <div className="flex items-center gap-4 sm:gap-5">
            <img
              src="/profile.avif"
              width="64"
              height="64"
              alt=""
              loading="lazy"
              className="size-16 rounded-2xl bg-surface object-cover"
            />
            <div>
              <h2 className="font-display text-3xl leading-none tracking-tight sm:text-4xl">
                Nikomaru
              </h2>
              <p className="mt-1.5 text-sm text-muted">{strings.role}</p>
            </div>
          </div>
          <Link to="/about" className={buttonLinkClass}>
            {strings.viewAbout}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}

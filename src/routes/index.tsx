import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getPhotos } from "@/features/photos/server-fns";
import type { PhotoEntry } from "@/features/photos/types";
import { copy } from "@/features/portfolio/copy";
import { circleArrow, ProjectCard, roundLinkClass } from "@/features/portfolio/page-elements";
import { githubUrl } from "@/features/portfolio/site-layout";
import { getProjects } from "@/features/projects/server-fns";
import { getSweets } from "@/features/sweets/server-fns";
import { getTalks } from "@/features/talks/server-fns";

const coverPhotoId = "019d43b3-14d8-7fc3-8bac-d2f3e2056b6e";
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
    <section className="overflow-hidden rounded-[1.25rem] bg-mist lg:grid lg:min-h-[29rem] lg:grid-cols-[1.06fr_1fr]">
      <div className="relative z-10 flex flex-col items-start justify-center px-6 py-10 sm:px-11 sm:py-15 lg:px-11 xl:px-15">
        <p className="mb-5 text-sm font-semibold text-pine sm:mb-7 sm:text-base">{strings.role}</p>
        <h1
          className={
            locale === "ja"
              ? "text-[clamp(1.75rem,7.5vw,3.8rem)] leading-[1.19] font-semibold tracking-[-0.075em] lg:text-[clamp(2.65rem,4.8vw,4.6rem)]"
              : "font-display text-[clamp(2.18rem,8vw,4.6rem)] leading-[0.99] font-semibold tracking-[-0.075em] lg:text-[clamp(2.7rem,5.05vw,4.85rem)]"
          }
        >
          <span className="block">{strings.heroFirst}</span>
          {locale === "en" ? " " : null}
          <span className="block">{strings.heroSecond}</span>
        </h1>
        <p className="mt-5 max-w-[40ch] text-sm leading-[1.8] text-muted sm:mt-7 sm:text-base">
          {strings.intro}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 sm:mt-8">
          <Link
            to="/projects"
            className="inline-flex min-h-11 items-center gap-3 rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white hover:bg-ink motion-safe:transition-colors sm:px-5"
          >
            {strings.viewWork}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <a
            href={githubUrl}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline"
          >
            GitHub
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
      {photo && (
        <figure className="relative min-h-0">
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={strings.heroAlt}
            fetchPriority="high"
            className="aspect-[16/10] w-full object-cover sm:aspect-[2/1] lg:absolute lg:size-full lg:object-[55%_50%]"
          />
          <figcaption className="absolute end-3 bottom-3 rounded-full bg-paper px-3 py-1.5 text-xs font-medium text-ink sm:end-4 sm:bottom-4">
            {strings.heroCaption}
          </figcaption>
        </figure>
      )}
    </section>
  );
}

function IndexPage() {
  const { locale, projects, coverPhoto, galleryPhoto, sweet, talks } = Route.useLoaderData();
  const strings = copy[locale];

  return (
    <>
      <div className="site-width pt-5 sm:pt-8">
        <HomeHero photo={coverPhoto} locale={locale} />

        <section aria-labelledby="selected-projects" className="py-13 sm:py-19">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5 sm:mb-8">
            <h2
              id="selected-projects"
              className="editorial-title text-[clamp(1.9rem,4.2vw,3.9rem)]"
            >
              {strings.selectedWork}
            </h2>
            <Link to="/projects" className={roundLinkClass}>
              {strings.allProjects}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-x-5 gap-y-9 md:grid-cols-3 lg:gap-x-7">
            {projects.map((project) => (
              <ProjectCard project={project} heading="h3" key={project.slug} />
            ))}
          </div>
        </section>

        <section
          aria-labelledby="talks"
          className="grid gap-7 rounded-2xl bg-celadon px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16"
        >
          <div>
            <h2 id="talks" className="editorial-title text-[clamp(1.9rem,4.2vw,3.9rem)]">
              {strings.talks}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted sm:text-base">
              {strings.talksIntro}
            </p>
          </div>
          <div className="lg:self-center">
            {talks.length > 0 && (
              <ul className="mb-6 divide-y divide-pine/20 border-y border-pine/20">
                {talks.map((talk) => (
                  <li key={talk.id}>
                    <a
                      href={talk.slideUrl}
                      className="group flex items-center justify-between gap-4 py-3.5 font-medium hover:underline"
                    >
                      <span>{talk.title}</span>
                      <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/talks" className={roundLinkClass}>
              {strings.viewTalks}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section aria-labelledby="outside-code" className="py-13 sm:py-19">
          <h2
            id="outside-code"
            className="editorial-title mb-7 text-[clamp(1.9rem,4.2vw,3.9rem)] sm:mb-9"
          >
            {strings.outsideCode}
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:gap-7">
            <Link to="/photos" className="group overflow-hidden rounded-2xl bg-mist">
              {galleryPhoto && (
                <img
                  src={galleryPhoto.src}
                  alt={galleryPhoto.alt}
                  width={galleryPhoto.width}
                  height={galleryPhoto.height}
                  loading="lazy"
                  className="aspect-[16/8] w-full object-cover"
                />
              )}
              <div className="flex items-center justify-between gap-4 p-5 sm:p-7">
                <div>
                  <h3 className="text-xl font-semibold sm:text-2xl">{strings.photos}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{strings.photosIntro}</p>
                </div>
                {circleArrow}
              </div>
            </Link>
            <Link to="/photos" hash="baking" className="group overflow-hidden rounded-2xl bg-clay">
              {sweet && (
                <img
                  src={sweet.src}
                  alt={sweet.alt}
                  loading="lazy"
                  className="aspect-[16/8] w-full object-cover"
                />
              )}
              <div className="flex items-center justify-between gap-4 p-5 sm:p-7">
                <div>
                  <h3 className="text-xl font-semibold sm:text-2xl">{strings.sweets}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{strings.sweetsIntro}</p>
                </div>
                {circleArrow}
              </div>
            </Link>
          </div>
        </section>

        <section className="mb-13 flex flex-wrap items-center justify-between gap-6 border-t border-rule pt-8 sm:mb-18 sm:pt-10">
          <div className="flex items-center gap-4">
            <img
              src="/profile.avif"
              width="64"
              height="64"
              alt=""
              loading="lazy"
              className="size-14 rounded-full bg-mist object-cover"
            />
            <div>
              <h2 className="text-2xl font-semibold">Nikomaru</h2>
              <p className="mt-0.5 text-sm text-muted">{strings.role}</p>
            </div>
          </div>
          <Link to="/about" className={roundLinkClass}>
            {strings.viewAbout}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </>
  );
}

import { useState } from "react";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { formatAboutDate } from "@/features/about/functions/format-about-date";
import { copy } from "@/features/portfolio/copy";
import { useLocale } from "@/features/portfolio/locale";
import { upRightArrow, PageHeading, buttonLinkClass } from "@/features/portfolio/page-elements";
import { getTalks } from "@/features/talks/server-fns";
import { getTalkDate } from "@/features/talks/slide-info";
import type { Slide } from "@/features/talks/types";

export const Route = createFileRoute("/talks")({
  loader: () => getTalks(),
  head: ({ match }) => {
    const strings = copy[match.search.lang ?? "ja"];
    return {
      meta: [
        { title: `${strings.talks} | Nikomaru` },
        { name: "description", content: strings.talksIntro },
      ],
    };
  },
  component: TalksPage,
  errorComponent: TalksError,
});

function TalksPage() {
  const allTalks = Route.useLoaderData();
  const locale = useLocale();
  const strings = copy[locale];
  const [query, setQuery] = useState("");
  const term = query.trim().toLocaleLowerCase(locale);
  const filtered = allTalks.filter(({ title, presentationName, tags }) =>
    [title, presentationName, ...tags].some((value) =>
      value?.toLocaleLowerCase(locale).includes(term),
    ),
  );
  const groups = new Map<string, Slide[]>();
  for (const talk of filtered) {
    const year = (getTalkDate(talk) ?? "").slice(0, 4);
    const group = groups.get(year);
    if (group) group.push(talk);
    else groups.set(year, [talk]);
  }

  return (
    <div className="site-width pb-15 sm:pb-22">
      <PageHeading title={strings.talks}>{strings.talksIntro}</PageHeading>
      {allTalks.length === 0 ? (
        <div className="rounded-3xl bg-surface p-6 sm:p-8">
          <p className="text-muted">{strings.emptyTalks}</p>
        </div>
      ) : (
        <>
          <label className="mb-10 flex max-w-md items-center gap-3 rounded-full border border-ink/10 bg-elevated px-4 py-1 text-muted shadow-[0_2px_12px_rgba(20,20,19,0.03)] focus-within:border-accent focus-within:text-accent motion-safe:transition-colors sm:mb-12">
            <Search size={18} aria-hidden="true" className="shrink-0" />
            <span className="sr-only">{strings.searchTalks}</span>
            <input
              type="search"
              placeholder={strings.searchTalks}
              className="min-h-10 w-full bg-transparent text-sm text-ink placeholder:text-muted/80 outline-none focus-visible:outline-none"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {filtered.length === 0 && (
            <p className="text-muted" role="status">
              {strings.noMatches}
            </p>
          )}
          <div className="space-y-12 sm:space-y-16">
            {[...groups].map(([year, talks]) => (
              <section key={year}>
                {year && (
                  <h2 className="mb-6 font-display text-4xl leading-none tracking-[-0.025em] text-ink sm:text-5xl">
                    {year}
                  </h2>
                )}
                <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {talks.map((talk) => (
                    <TalkCard key={talk.id} talk={talk} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function TalkCard({ talk }: { talk: Slide }) {
  const locale = useLocale();
  const date = getTalkDate(talk);

  return (
    <li className="flex flex-col rounded-3xl border border-ink/5 bg-surface p-4 motion-safe:transition-colors hover:bg-surface/80 sm:p-5">
      <a href={talk.slideUrl} className="group flex flex-1 flex-col">
        {talk.thumbnailImage && (
          <div className="aspect-video overflow-hidden rounded-2xl bg-elevated">
            <img
              src={talk.thumbnailImage}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
            />
          </div>
        )}
        <div className="mt-4 flex flex-1 flex-col px-1">
          {date && (
            <time
              dateTime={date}
              className="inline-flex w-fit items-center rounded-full bg-elevated px-3 py-1 text-xs font-medium text-muted"
            >
              {formatAboutDate(date, locale)}
            </time>
          )}
          <div className="mt-2.5 flex items-start justify-between gap-3">
            <h3 className="font-sans text-lg leading-[1.3] font-semibold wrap-anywhere tracking-[-0.02em] text-ink group-hover:text-accent motion-safe:transition-colors sm:text-xl">
              {talk.title}
            </h3>
            {upRightArrow}
          </div>
        </div>
      </a>
      {talk.presentationName && (
        <div className="mt-3 px-1 pt-1">
          {talk.presentationUrl ? (
            <a
              href={talk.presentationUrl}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted underline-offset-4 hover:text-accent hover:underline sm:text-sm"
            >
              {talk.presentationName}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ) : (
            <p className="text-xs font-medium text-muted sm:text-sm">{talk.presentationName}</p>
          )}
        </div>
      )}
    </li>
  );
}

function TalksError({ reset }: ErrorComponentProps) {
  const strings = copy[useLocale()];
  const router = useRouter();

  return (
    <div className="site-width pb-15 sm:pb-22">
      <PageHeading title={strings.talks}>{strings.talksIntro}</PageHeading>
      <div className="rounded-3xl bg-surface p-6 sm:p-8">
        <p className="text-muted">{strings.slidesUnavailable}</p>
        <button
          type="button"
          className={`mt-5 cursor-pointer ${buttonLinkClass}`}
          onClick={async () => {
            await router.invalidate();
            reset();
          }}
        >
          {strings.retry}
        </button>
      </div>
    </div>
  );
}

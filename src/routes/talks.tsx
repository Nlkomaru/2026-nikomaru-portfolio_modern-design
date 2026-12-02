import { useState } from "react";
import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowUpRight, Search } from "lucide-react";
import { formatAboutDate } from "@/features/about/functions/format-about-date";
import { copy } from "@/features/portfolio/copy";
import { useLocale } from "@/features/portfolio/locale";
import { circleArrow, PageHeading, roundLinkClass } from "@/features/portfolio/page-elements";
import { getTalks } from "@/features/talks/server-fns";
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
    const year = (talkDate(talk) ?? "").slice(0, 4);
    const group = groups.get(year);
    if (group) group.push(talk);
    else groups.set(year, [talk]);
  }

  return (
    <div className="site-width pb-15 sm:pb-22">
      <PageHeading title={strings.talks}>{strings.talksIntro}</PageHeading>
      {allTalks.length === 0 ? (
        <p className="py-7 text-muted">{strings.emptyTalks}</p>
      ) : (
        <>
          <label className="my-7 flex max-w-sm items-center gap-3 rounded-full border border-rule bg-white/60 px-4 text-muted focus-within:border-pine">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">{strings.searchTalks}</span>
            <input
              type="search"
              placeholder={strings.searchTalks}
              className="min-h-11 w-full text-sm text-ink outline-none focus-visible:outline-none"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {filtered.length === 0 && (
            <p className="text-muted" role="status">
              {strings.noMatches}
            </p>
          )}
          {[...groups].map(([year, talks]) => (
            <section
              key={year}
              className="grid gap-x-10 gap-y-4 border-t border-rule pt-5 pb-8 md:grid-cols-[8rem_1fr] lg:grid-cols-[12rem_1fr]"
            >
              {year && (
                <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                  {year}
                </h2>
              )}
              <ul className="divide-y divide-rule md:col-start-2">
                {talks.map((talk) => (
                  <TalkRow key={talk.id} talk={talk} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function talkDate(talk: Slide) {
  return (talk.presentationDate ?? talk.lastUpdate)?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
}

function TalkRow({ talk }: { talk: Slide }) {
  const locale = useLocale();
  const date = talkDate(talk);

  return (
    <li className="py-4 first:pt-0">
      <a href={talk.slideUrl} className="group flex items-center gap-3 rounded-lg sm:gap-5">
        {talk.thumbnailImage && (
          <img
            src={talk.thumbnailImage}
            alt=""
            loading="lazy"
            className="aspect-video w-24 shrink-0 rounded-lg bg-mist object-cover sm:w-44"
          />
        )}
        <div className="grow">
          {date && (
            <time dateTime={date} className="mb-1 block text-xs text-muted sm:text-sm">
              {formatAboutDate(date, locale)}
            </time>
          )}
          <h3 className="text-base leading-snug font-semibold group-hover:underline sm:text-xl">
            {talk.title}
          </h3>
        </div>
        {circleArrow}
      </a>
      {talk.presentationName && (
        <p className="mt-2 text-sm text-muted">
          {talk.presentationUrl ? (
            <a
              href={talk.presentationUrl}
              className="inline-flex items-center gap-1 hover:underline"
            >
              {talk.presentationName}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ) : (
            talk.presentationName
          )}
        </p>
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
      <p className="mt-7 text-muted">{strings.slidesUnavailable}</p>
      <button
        type="button"
        className={`mt-5 cursor-pointer ${roundLinkClass}`}
        onClick={async () => {
          await router.invalidate();
          reset();
        }}
      >
        {strings.retry}
      </button>
    </div>
  );
}

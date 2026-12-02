import { createFileRoute } from "@tanstack/react-router";
import { formatAboutDate } from "@/features/about/functions/format-about-date";
import { getPhotos } from "@/features/photos/server-fns";
import { copy } from "@/features/portfolio/copy";
import { ImageGallery } from "@/features/portfolio/image-gallery";
import { useLocale } from "@/features/portfolio/locale";
import { PageHeading, textLinkClass } from "@/features/portfolio/page-elements";
import { getSweets } from "@/features/sweets/server-fns";

export const Route = createFileRoute("/photos")({
  loader: async () => {
    const [photos, sweets] = await Promise.all([getPhotos(), getSweets()]);
    return { photos, sweets };
  },
  head: ({ match }) => {
    const strings = copy[match.search.lang ?? "ja"];
    return {
      meta: [
        { title: `${strings.photos} | Nikomaru` },
        { name: "description", content: strings.photosIntro },
      ],
    };
  },
  component: PhotosPage,
});

function PhotosPage() {
  const { photos, sweets } = Route.useLoaderData();
  const locale = useLocale();
  const strings = copy[locale];

  return (
    <div className="site-width pb-12 sm:pb-20">
      <PageHeading title={strings.photos}>
        <p>{strings.photosIntro}</p>
        <a href="#baking" className={`mt-1 ${textLinkClass}`}>
          {strings.sweets}
        </a>
      </PageHeading>

      <section className="py-8 sm:py-11" aria-labelledby="photo-archive">
        <h2 id="photo-archive" className="sr-only">
          {strings.photoArchive}
        </h2>
        <ImageGallery
          images={photos.map(({ id, src, alt, album }) => ({
            id,
            src,
            alt,
            caption: formatAboutDate(album, locale),
          }))}
          label={strings.photoArchive}
          featureFirst
        />
      </section>

      <section
        id="baking"
        className="border-t border-rule pt-9 sm:pt-13"
        aria-labelledby="baking-title"
      >
        <h2 id="baking-title" className="editorial-title text-[clamp(1.9rem,4.2vw,3.9rem)]">
          {strings.sweets}
        </h2>
        <p className="mt-4 mb-7 text-muted">{strings.sweetsIntro}</p>
        <ImageGallery
          images={sweets.map(({ src, alt, title }) => ({ id: src, src, alt, caption: title }))}
          label={strings.sweets}
        />
      </section>
    </div>
  );
}

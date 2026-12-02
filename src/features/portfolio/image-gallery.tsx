import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { copy } from "./copy";
import { useLocale } from "./locale";
import { buttonLinkClass } from "./page-elements";

export type GalleryImage = {
  id: string;
  src: string;
  alt: string;
  caption: string;
};

const iconButtonClass =
  "inline-grid size-10 shrink-0 place-items-center rounded-full border border-ink/10 bg-elevated text-ink hover:bg-surface disabled:opacity-35 motion-safe:transition-colors";

export function ImageGallery({
  images,
  label,
  featureFirst = false,
}: {
  images: GalleryImage[];
  label: string;
  featureFirst?: boolean;
}) {
  const strings = copy[useLocale()];
  const dialog = useRef<HTMLDialogElement>(null);
  const [limit, setLimit] = useState(18);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? undefined : images[index];

  function move(offset: number) {
    setIndex((value) =>
      value === null ? null : Math.min(Math.max(value + offset, 0), images.length - 1),
    );
  }

  return (
    <>
      <ul
        className={
          featureFirst
            ? "grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-x-5 sm:gap-y-8"
            : "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8"
        }
      >
        {images.slice(0, limit).map((image, imageIndex) => {
          const featured = featureFirst && imageIndex === 0;
          return (
            <li key={image.id} className={featured ? "col-span-2 min-w-0" : "min-w-0"}>
              <button
                type="button"
                className="group block w-full cursor-zoom-in text-start"
                onClick={() => {
                  setIndex(imageIndex);
                  dialog.current?.showModal();
                }}
              >
                <span
                  className={
                    featured
                      ? "block aspect-[8/5] overflow-hidden rounded-2xl bg-surface sm:aspect-[2/1]"
                      : "block aspect-[5/4] overflow-hidden rounded-2xl bg-surface sm:aspect-square"
                  }
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                  />
                </span>
                <span className="mt-2.5 block px-0.5 text-xs leading-relaxed text-muted sm:text-sm">
                  {image.caption}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {limit < images.length && (
        <button
          type="button"
          className={`mt-8 cursor-pointer ${buttonLinkClass}`}
          onClick={() => setLimit(limit + 18)}
        >
          {strings.showMore}
        </button>
      )}

      <dialog
        ref={dialog}
        aria-label={label}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[min(68rem,calc(100vw-1.5rem))] max-w-none overflow-auto rounded-3xl border border-ink/10 bg-elevated text-ink shadow-2xl backdrop:bg-night/80 backdrop:backdrop-blur-xs"
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            move(event.key === "ArrowRight" ? 1 : -1);
          }
        }}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
          <p className="truncate text-sm font-semibold">{label}</p>
          <button
            type="button"
            className={iconButtonClass}
            aria-label={strings.close}
            onClick={() => dialog.current?.close()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {current && (
          <div>
            <img
              src={current.src}
              alt={current.alt}
              className="h-auto max-h-[min(69dvh,44rem)] w-full bg-night object-contain"
            />
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <p className="min-w-0 text-sm leading-relaxed text-muted" aria-live="polite">
                {current.caption}
              </p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  className={iconButtonClass}
                  disabled={index === 0}
                  aria-label={strings.previous}
                  onClick={() => move(-1)}
                >
                  <ArrowLeft size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={iconButtonClass}
                  disabled={index === images.length - 1}
                  aria-label={strings.next}
                  onClick={() => move(1)}
                >
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

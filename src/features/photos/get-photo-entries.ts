/// <reference types="vite/client" />
import photoIndexData from "../../../public/photos/index.json";
import type { PhotoDirectory, PhotoDirectoryIndex, PhotoEntry } from "./types";

const photoIndex = photoIndexData as PhotoDirectoryIndex;

const directoryModules = import.meta.glob<PhotoDirectory>("../../../public/photos/*/images.json", {
  eager: true,
  import: "default",
});

function buildAlbumLabel(dir: string): string {
  const [date, ...slugParts] = dir.split("_");
  const slug = slugParts.join(" ");

  return `${date} ${slug.replaceAll("-", " ")}`.trim();
}

function buildAltText(album: string, index: number): string {
  return `${album} photo ${String(index + 1).padStart(2, "0")}`;
}

function findPhotoDirectory(imagesJsonPath: string, dir: string): PhotoDirectory {
  const expectedSuffix = `/public/photos/${imagesJsonPath}`;
  const entry = Object.entries(directoryModules).find(([modulePath]) =>
    modulePath.endsWith(expectedSuffix),
  );

  if (!entry) {
    throw new Error(`Failed to load photo directory: ${dir}`);
  }

  return entry[1];
}

export function getPhotoEntries(): PhotoEntry[] {
  const directories = photoIndex.dirs.map((directorySummary) =>
    findPhotoDirectory(directorySummary.images_json, directorySummary.dir),
  );

  return [...directories].reverse().flatMap((directory) => {
    const album = buildAlbumLabel(directory.dir);

    return [...directory.images].reverse().map((image, index) => ({
      id: `${directory.dir}-${index}`,
      album,
      src: `/photos/${image.avif}`,
      alt: buildAltText(album, index),
      width: image.width,
      height: image.height,
      blurhash: image.blurhash,
      cameraLabel: `${image.camera_make} ${image.camera_model}`.trim(),
      lensLabel: image.lens_model,
    }));
  });
}

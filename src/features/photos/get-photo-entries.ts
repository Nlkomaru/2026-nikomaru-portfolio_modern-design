import photoIndex from "./photos.json";
import type { PhotoEntry } from "./types";

export function getPhotoEntries(): PhotoEntry[] {
  return photoIndex.photos;
}

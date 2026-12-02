import type { R2BucketLike } from "./r2-env";
import { type SlideInfoV2, toSlides } from "./slide-info";
import type { Slide } from "./types";

export async function fetchTalksFromBucket(bucket: R2BucketLike | undefined): Promise<Slide[]> {
  if (!bucket) {
    throw new Error("SLIDE_BUCKET binding is not configured");
  }

  const object = await bucket.get("slide-info-list.json");
  if (!object) {
    throw new Error("slide-info-list.json not found in R2");
  }

  const data = await object.json<SlideInfoV2[]>();
  return toSlides(data);
}

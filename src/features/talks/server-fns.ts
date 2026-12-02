import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import type { R2Env } from "./r2-env";
import { type SlideInfoV2, toSlides } from "./slide-info";

export const getTalks = createServerFn({ method: "GET" }).handler(async () => {
  const bucket = (env as unknown as R2Env).SLIDE_BUCKET;
  if (!bucket) {
    throw new Error("SLIDE_BUCKET binding is not configured");
  }

  const object = await bucket.get("slide-info-list.json");
  if (!object) {
    throw new Error("slide-info-list.json not found in R2");
  }

  const data = await object.json<SlideInfoV2[]>();
  return toSlides(data);
});

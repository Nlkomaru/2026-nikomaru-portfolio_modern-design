import { env } from "cloudflare:workers";
import { createServerFn } from "@tanstack/react-start";
import { fetchTalksFromBucket } from "./get-talks";
import type { R2Env } from "./r2-env";

export const getTalks = createServerFn({ method: "GET" }).handler(async () => {
  return fetchTalksFromBucket((env as unknown as R2Env).SLIDE_BUCKET);
});

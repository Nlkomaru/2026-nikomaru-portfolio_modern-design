import { Hono } from "hono";
import type { R2Env } from "./r2-env";
import { type SlideInfoV2, toSlides } from "./slide-info";

export const talksRoutes = new Hono<{ Bindings: R2Env }>();

talksRoutes.get("/", async (c) => {
  const bucket = c.env?.SLIDE_BUCKET;
  if (!bucket) {
    return c.json({ error: "SLIDE_BUCKET binding is not configured" }, 500);
  }

  const object = await bucket.get("slide-info-list.json");
  if (!object) {
    return c.json({ error: "slide-info-list.json not found in R2" }, 404);
  }

  const data = await object.json<SlideInfoV2[]>();
  return c.json(toSlides(data));
});

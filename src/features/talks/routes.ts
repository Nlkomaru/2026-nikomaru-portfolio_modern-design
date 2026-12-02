import { Hono } from "hono";
import { buildR2AuthHeaders, normalizeR2PublicUrl, type R2Env } from "./r2-env";
import { type SlideInfoV2, toSlides } from "./slide-info";

export const talksRoutes = new Hono<{ Bindings: R2Env }>();

talksRoutes.get("/", async (c) => {
  if (!c.env?.R2_PUBLIC_URL) {
    return c.json({ error: "R2_PUBLIC_URL is not configured" }, 500);
  }

  const headers = await buildR2AuthHeaders(c.env);
  const r2BaseUrl = normalizeR2PublicUrl(c.env.R2_PUBLIC_URL);

  const res = await fetch(`${r2BaseUrl}slide-info-list.json`, {
    headers,
  });

  if (!res.ok) {
    return c.json({ error: "Failed to fetch slides" }, 502);
  }

  const data = (await res.json()) as SlideInfoV2[];
  return c.json(toSlides(data));
});

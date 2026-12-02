import { describe, expect, it } from "vite-plus/test";
import type { R2BucketLike, R2Env, R2ObjectBodyLike } from "./r2-env";
import { talksRoutes } from "./routes";
import type { SlideInfoV2 } from "./types";

const sampleSlideInfoList: SlideInfoV2[] = [
  {
    $schema: "https://example.com/schema.json",
    id: "public-slide",
    title: "Public Slide",
    created: "2026-01-01",
    presentation: {
      date: "2026-02-01",
      name: "Frontend Meetup",
      url: "https://example.com/events/frontend-meetup",
    },
    lastUpdated: "2026-01-01",
    type: "public",
    tags: ["react"],
    pictures: [{ path: "picture/1.png", blurhash: "LEHV6nWB2yk8pyo0adR*.7kCMdnj" }],
    sourcePath: "slides/public.md",
  },
  {
    $schema: "https://example.com/schema.json",
    id: "private-slide",
    title: "Private Slide",
    created: "2026-01-01",
    presentation: null,
    lastUpdated: "2026-01-02",
    type: "private",
    tags: [],
    sourcePath: "slides/private.md",
  },
];

function createJsonR2Object(data: unknown): R2ObjectBodyLike {
  const text = JSON.stringify(data);
  return {
    body: new Response(text).body,
    httpMetadata: { contentType: "application/json" },
    json: async <T>() => JSON.parse(text) as T,
    text: async () => text,
  };
}

function createMockBucket(objects: Record<string, R2ObjectBodyLike>): R2BucketLike {
  return {
    get: async (key: string) => objects[key] ?? null,
  };
}

describe("talksRoutes", () => {
  it("reads slide-info-list.json directly from SLIDE_BUCKET and returns transformed slides", async () => {
    const env: R2Env = {
      SLIDE_BUCKET: createMockBucket({
        "slide-info-list.json": createJsonR2Object(sampleSlideInfoList),
      }),
    };

    const res = await talksRoutes.request("/", {}, env);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body).toEqual([
      {
        id: "public-slide",
        title: "Public Slide",
        thumbnailImage: "/slide/public-slide/picture/1.png",
        thumbnailBlurhash: "LEHV6nWB2yk8pyo0adR*.7kCMdnj",
        pageCount: 1,
        slideUrl: "/slide/public-slide",
        presentationUrl: "https://example.com/events/frontend-meetup",
        lastUpdate: "2026-01-01",
        presentationDate: "2026-02-01",
        presentationName: "Frontend Meetup",
        tags: ["react"],
        type: "public",
      },
    ]);
  });

  it("returns 500 when SLIDE_BUCKET binding is missing", async () => {
    const res = await talksRoutes.request("/", {}, {});
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "SLIDE_BUCKET binding is not configured" });
  });

  it("returns 404 when slide-info-list.json is missing from R2", async () => {
    const env: R2Env = {
      SLIDE_BUCKET: createMockBucket({}),
    };

    const res = await talksRoutes.request("/", {}, env);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "slide-info-list.json not found in R2" });
  });
});

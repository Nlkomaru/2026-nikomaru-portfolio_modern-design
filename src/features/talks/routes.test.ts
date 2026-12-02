import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { R2Env } from "./r2-env";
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

describe("talksRoutes", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("fetches slide-info-list.json with Secrets Store bindings and returns transformed slides", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(sampleSlideInfoList), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const env: R2Env = {
      R2_PUBLIC_URL: "https://r2.example.com/",
      CF_ACCESS_CLIENT_ID: { get: async () => "secret-id" },
      CF_ACCESS_CLIENT_SECRET: { get: async () => "secret-token" },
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

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://r2.example.com/slide-info-list.json");
    const headers = new Headers(init.headers);
    expect(headers.get("CF-Access-Client-Id")).toBe("secret-id");
    expect(headers.get("CF-Access-Client-Secret")).toBe("secret-token");
  });

  it("supports plain string CF Access env values", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const env: R2Env = {
      R2_PUBLIC_URL: "https://r2.example.com",
      CF_ACCESS_CLIENT_ID: "plain-id",
      CF_ACCESS_CLIENT_SECRET: "plain-secret",
    };

    const res = await talksRoutes.request("/", {}, env);
    expect(res.status).toBe(200);

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://r2.example.com/slide-info-list.json");
    const headers = new Headers(init.headers);
    expect(headers.get("CF-Access-Client-Id")).toBe("plain-id");
    expect(headers.get("CF-Access-Client-Secret")).toBe("plain-secret");
  });

  it("returns 500 when R2_PUBLIC_URL is not configured", async () => {
    const res = await talksRoutes.request("/", {}, {} as R2Env);
    expect(res.status).toBe(500);
  });

  it("returns 502 when R2 fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Forbidden", { status: 403 })));

    const res = await talksRoutes.request(
      "/",
      {},
      {
        R2_PUBLIC_URL: "https://r2.example.com/",
        CF_ACCESS_CLIENT_ID: "id",
        CF_ACCESS_CLIENT_SECRET: "secret",
      },
    );
    expect(res.status).toBe(502);
  });
});

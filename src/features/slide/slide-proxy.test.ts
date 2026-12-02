import { describe, expect, it } from "vite-plus/test";
import type { R2BucketLike, R2ObjectBodyLike } from "../talks/r2-env";
import { handleSlideRequest } from "./slide-proxy";

function createR2Object(
  body: BodyInit,
  contentType: string,
  etag = '"test-etag"',
): R2ObjectBodyLike {
  const res = new Response(body);
  return {
    body: res.body,
    httpEtag: etag,
    httpMetadata: { contentType },
    writeHttpMetadata(headers: Headers) {
      headers.set("content-type", contentType);
    },
    json: async <T>() => JSON.parse(typeof body === "string" ? body : "{}") as T,
    text: async () => (typeof body === "string" ? body : ""),
  };
}

function createMockBucket(objects: Record<string, R2ObjectBodyLike>): R2BucketLike {
  return {
    get: async (key: string) => objects[key] ?? null,
  };
}

describe("handleSlideRequest", () => {
  it("returns 404 when no slide path is provided", async () => {
    const res = await handleSlideRequest(
      "https://portfolio.example.com/slide",
      "",
      createMockBucket({}),
    );
    expect(res.status).toBe(404);
  });

  it("returns 404 when slide object does not exist in R2", async () => {
    const res = await handleSlideRequest(
      "https://portfolio.example.com/slide/missing-talk",
      "missing-talk",
      createMockBucket({}),
    );
    expect(res.status).toBe(404);
  });

  it("proxies slide top HTML from R2 and injects OGP meta tags", async () => {
    const bucket = createMockBucket({
      "intro-talk/index.html": createR2Object(
        "<html><head><title>Slidev</title></head><body>Hi</body></html>",
        "text/html; charset=utf-8",
      ),
      "slide-info-list.json": createR2Object(
        JSON.stringify([{ id: "intro-talk", title: 'Intro & "Talk"' }]),
        "application/json",
      ),
    });

    const res = await handleSlideRequest(
      "https://portfolio.example.com/slide/intro-talk",
      "intro-talk",
      bucket,
    );

    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain(
      '<meta property="og:url" content="https://portfolio.example.com/slide/intro-talk">',
    );
    expect(html).toContain(
      '<meta property="og:image" content="https://portfolio.example.com/slide/intro-talk/picture/1.png">',
    );
    expect(html).toContain('<meta property="og:title" content="Intro &amp; &quot;Talk&quot;">');
    expect(html).toContain('<meta name="twitter:title" content="Intro &amp; &quot;Talk&quot;">');
  });

  it("sets Cache-Control on static assets", async () => {
    const bucket = createMockBucket({
      "intro-talk/picture/1.png": createR2Object(new Uint8Array([1, 2, 3]), "image/png"),
    });

    const res = await handleSlideRequest(
      "https://portfolio.example.com/slide/intro-talk/picture/1.png",
      "intro-talk/picture/1.png",
      bucket,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400, s-maxage=604800");
    expect(res.headers.get("etag")).toBe('"test-etag"');
  });

  it("passes through non-static non-top-html responses", async () => {
    const bucket = createMockBucket({
      "intro-talk/info.json": createR2Object(JSON.stringify({ ok: true }), "application/json"),
    });

    const res = await handleSlideRequest(
      "https://portfolio.example.com/slide/intro-talk/info.json",
      "intro-talk/info.json",
      bucket,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBeNull();
    expect(await res.json()).toEqual({ ok: true });
  });
});

import { Hono } from "hono";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { R2Env } from "../talks/r2-env";
import { slideRoutes } from "./routes";

const baseEnv: R2Env = {
  R2_PUBLIC_URL: "https://r2.example.com/",
  CF_ACCESS_CLIENT_ID: "test-id",
  CF_ACCESS_CLIENT_SECRET: "test-secret",
};

describe("slideRoutes", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns 404 when no slide path is provided", async () => {
    const res = await slideRoutes.request("/", {}, baseEnv);
    expect(res.status).toBe(404);
  });

  it("proxies slide top HTML and injects OGP meta tags", async () => {
    const fetchMock = vi.fn(async (url: string, _init?: RequestInit) => {
      if (url === "https://r2.example.com/intro-talk/index.html") {
        return new Response("<html><head><title>Slidev</title></head><body>Hi</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }
      if (url === "https://r2.example.com/slide-info-list.json") {
        return new Response(JSON.stringify([{ id: "intro-talk", title: 'Intro & "Talk"' }]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("Not found", { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const app = new Hono<{ Bindings: R2Env }>().route("/slide", slideRoutes);
    const res = await app.request("https://portfolio.example.com/slide/intro-talk", {}, baseEnv);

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

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.get("CF-Access-Client-Id")).toBe("test-id");
    expect(headers.get("CF-Access-Client-Secret")).toBe("test-secret");
  });

  it("sets Cache-Control on static assets", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(new Uint8Array([1, 2, 3]), {
          status: 200,
          headers: { "Content-Type": "image/png" },
        }),
      ),
    );

    const res = await slideRoutes.request("/intro-talk/picture/1.png", {}, baseEnv);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=86400, s-maxage=604800");
  });

  it("passes through non-static non-top-html responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    const res = await slideRoutes.request("/intro-talk/info.json", {}, baseEnv);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBeNull();
    expect(await res.json()).toEqual({ ok: true });
  });
});

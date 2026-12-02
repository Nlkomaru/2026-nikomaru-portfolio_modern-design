import { Hono } from "hono";
import { buildR2AuthHeaders, normalizeR2PublicUrl, type R2Env } from "../talks/r2-env";
import { isSlideTopHtmlResponse, isStaticAsset, resolveSlideR2Url } from "./slide-route-helper";

const STATIC_CACHE_CONTROL = "public, max-age=86400, s-maxage=604800";

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function fetchSlideTitle(
  r2BaseUrl: string,
  slideId: string,
  authHeaders: Headers,
): Promise<string | undefined> {
  try {
    const res = await fetch(`${r2BaseUrl}slide-info-list.json`, {
      headers: authHeaders,
      cf: { cacheTtl: 300, cacheEverything: true },
    } as RequestInit);
    if (!res.ok) {
      return undefined;
    }
    const list = (await res.json()) as Array<{ id: string; title: string }>;
    return list.find((item) => item.id === slideId)?.title;
  } catch {
    return undefined;
  }
}

async function injectSlideOgpMeta(
  response: Response,
  requestUrl: string,
  slideId: string,
  slideTitle: string | undefined,
): Promise<Response> {
  const origin = new URL(requestUrl).origin;
  const pageUrl = `${origin}/slide/${slideId}`;
  const ogImage = `${origin}/slide/${slideId}/picture/1.png`;

  const metaTags = [
    `<meta property="og:url" content="${escapeHtmlAttribute(pageUrl)}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="site_name" content="Nikomaru Portfolio">`,
    `<meta property="og:image" content="${escapeHtmlAttribute(ogImage)}">`,
    `<meta property="og:image:alt" content="${escapeHtmlAttribute(slideTitle ?? "")}">`,
    `<meta property="og:image:width" content="1920">`,
    `<meta property="og:image:height" content="1080">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:image" content="${escapeHtmlAttribute(ogImage)}">`,
    `<meta name="twitter:site" content="@nikomaru0102">`,
    ...(slideTitle
      ? [
          `<meta property="og:title" content="${escapeHtmlAttribute(slideTitle)}">`,
          `<meta name="twitter:title" content="${escapeHtmlAttribute(slideTitle)}">`,
        ]
      : []),
  ].join("");

  if (typeof HTMLRewriter !== "undefined") {
    const rewriter = new HTMLRewriter().on("head", {
      element(element) {
        element.append(metaTags, { html: true });
      },
    });
    return rewriter.transform(response);
  }

  const html = await response.text();
  const updatedHtml = html.replace(/<\/head>/i, `${metaTags}</head>`);
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(updatedHtml, {
    status: response.status,
    headers,
  });
}

export const slideRoutes = new Hono<{ Bindings: R2Env }>();

slideRoutes.get("/:splat{.*}", async (c) => {
  const splat = c.req.param("splat") ?? "";
  const segments = splat.split("/").filter(Boolean);

  if (segments.length === 0) {
    return c.text("Not found", 404);
  }

  if (!c.env?.R2_PUBLIC_URL) {
    return c.json({ error: "R2_PUBLIC_URL is not configured" }, 500);
  }

  const headers = await buildR2AuthHeaders(c.env);
  const r2BaseUrl = normalizeR2PublicUrl(c.env.R2_PUBLIC_URL);
  const slideUrl = resolveSlideR2Url(r2BaseUrl, splat, segments);
  const res = await fetch(slideUrl, { headers });

  const contentType = res.headers.get("content-type") ?? "";

  if (isSlideTopHtmlResponse(contentType, res.ok, segments)) {
    const slideTitle = await fetchSlideTitle(r2BaseUrl, segments[0], headers);
    return injectSlideOgpMeta(res, c.req.url, segments[0], slideTitle);
  }

  if (!isStaticAsset(contentType)) {
    return res;
  }

  const responseHeaders = new Headers(res.headers);
  responseHeaders.set("Cache-Control", STATIC_CACHE_CONTROL);
  return new Response(res.body, {
    status: res.status,
    headers: responseHeaders,
  });
});

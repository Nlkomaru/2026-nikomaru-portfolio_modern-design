import { Hono } from "hono";
import type { R2BucketLike, R2Env } from "../talks/r2-env";
import {
  inferContentTypeFromKey,
  isSlideTopHtmlResponse,
  isStaticAsset,
  resolveSlideR2Key,
} from "./slide-route-helper";

const STATIC_CACHE_CONTROL = "public, max-age=86400, s-maxage=604800";

function escapeHtmlAttribute(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function fetchSlideTitle(bucket: R2BucketLike, slideId: string): Promise<string | undefined> {
  try {
    const object = await bucket.get("slide-info-list.json");
    if (!object) {
      return undefined;
    }
    const list = await object.json<Array<{ id: string; title: string }>>();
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

  const bucket = c.env?.SLIDE_BUCKET;
  if (!bucket) {
    return c.json({ error: "SLIDE_BUCKET binding is not configured" }, 500);
  }

  const key = resolveSlideR2Key(splat, segments);
  const object = await bucket.get(key);
  if (!object) {
    return c.text("Not found", 404);
  }

  const headers = new Headers();
  object.writeHttpMetadata?.(headers);
  if (!headers.has("content-type")) {
    headers.set("content-type", object.httpMetadata?.contentType ?? inferContentTypeFromKey(key));
  }
  if (object.httpEtag) {
    headers.set("etag", object.httpEtag);
  }

  const contentType = headers.get("content-type") ?? "";
  const response = new Response(object.body, {
    status: 200,
    headers,
  });

  if (isSlideTopHtmlResponse(contentType, true, segments)) {
    const slideTitle = await fetchSlideTitle(bucket, segments[0]);
    return injectSlideOgpMeta(response, c.req.url, segments[0], slideTitle);
  }

  if (isStaticAsset(contentType)) {
    headers.set("Cache-Control", STATIC_CACHE_CONTROL);
    return new Response(response.body, {
      status: 200,
      headers,
    });
  }

  return response;
});

export function resolveSlideR2Key(splat: string, segments: string[]): string {
  // /slide/:id → :id/index.html
  if (segments.length === 1) {
    if (segments[0].endsWith("slidev-exported.pdf")) {
      return segments[0].replace("slidev-exported.pdf", "/slidev-exported.pdf");
    }
    return `${segments[0]}/index.html`;
  }

  // /slide/:id/:pageNum → :id/index.html（SPA内ページ遷移）
  if (isSlidePagePath(segments)) {
    return `${segments[0]}/index.html`;
  }

  return splat.replace(/^\/+/, "");
}

const EXTENSION_CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pdf": "application/pdf",
};

export function inferContentTypeFromKey(key: string): string {
  const lower = key.toLowerCase();
  const dotIndex = lower.lastIndexOf(".");
  if (dotIndex !== -1) {
    const ext = lower.slice(dotIndex);
    if (ext in EXTENSION_CONTENT_TYPES) {
      return EXTENSION_CONTENT_TYPES[ext];
    }
  }
  return "application/octet-stream";
}

export function isStaticAsset(contentType: string): boolean {
  return (
    contentType.startsWith("image/") ||
    contentType.includes("css") ||
    contentType.includes("javascript") ||
    contentType.includes("font")
  );
}

export function isSlideTopHtmlResponse(
  contentType: string,
  responseOk: boolean,
  segments: string[],
): boolean {
  return (
    contentType.includes("text/html") &&
    responseOk &&
    (segments.length === 1 || isSlidePagePath(segments))
  );
}

function isSlidePagePath(segments: string[]): boolean {
  return segments.length === 2 && !Number.isNaN(Number(segments[1]));
}

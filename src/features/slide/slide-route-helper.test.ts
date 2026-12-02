import { describe, expect, it } from "vite-plus/test";
import {
  inferContentTypeFromKey,
  isSlideTopHtmlResponse,
  isStaticAsset,
  resolveSlideR2Key,
} from "./slide-route-helper";

describe("resolveSlideR2Key", () => {
  it("resolves a slide top path to its index html", () => {
    expect(resolveSlideR2Key("introducing-react", ["introducing-react"])).toBe(
      "introducing-react/index.html",
    );
  });

  it("resolves numeric slide page paths to the slide index html", () => {
    expect(resolveSlideR2Key("introducing-react/12", ["introducing-react", "12"])).toBe(
      "introducing-react/index.html",
    );
  });

  it("passes static asset paths through to R2", () => {
    expect(
      resolveSlideR2Key("introducing-react/assets/style.css", [
        "introducing-react",
        "assets",
        "style.css",
      ]),
    ).toBe("introducing-react/assets/style.css");
  });

  it("resolves exported pdf paths to the pdf inside the slide directory", () => {
    expect(
      resolveSlideR2Key("introducing-react-slidev-exported.pdf", [
        "introducing-react-slidev-exported.pdf",
      ]),
    ).toBe("introducing-react-/slidev-exported.pdf");
  });
});

describe("inferContentTypeFromKey", () => {
  it("infers common slide asset content types", () => {
    expect(inferContentTypeFromKey("talk/index.html")).toBe("text/html; charset=utf-8");
    expect(inferContentTypeFromKey("talk/picture/1.png")).toBe("image/png");
    expect(inferContentTypeFromKey("talk/assets/app.js")).toBe(
      "application/javascript; charset=utf-8",
    );
    expect(inferContentTypeFromKey("talk/unknown.bin")).toBe("application/octet-stream");
  });
});

describe("isStaticAsset", () => {
  it.each(["image/png", "text/css; charset=utf-8", "application/javascript", "font/woff2"])(
    "detects %s as a static asset",
    (contentType) => {
      expect(isStaticAsset(contentType)).toBe(true);
    },
  );

  it.each(["text/html", "application/json", "text/plain"])(
    "does not detect %s as a static asset",
    (contentType) => {
      expect(isStaticAsset(contentType)).toBe(false);
    },
  );
});

describe("isSlideTopHtmlResponse", () => {
  it("detects top html for slide root and numeric page paths", () => {
    expect(isSlideTopHtmlResponse("text/html", true, ["introducing-react"])).toBe(true);
    expect(
      isSlideTopHtmlResponse("text/html; charset=utf-8", true, ["introducing-react", "12"]),
    ).toBe(true);
  });

  it("rejects non-html, failed, and asset paths", () => {
    expect(isSlideTopHtmlResponse("application/javascript", true, ["introducing-react"])).toBe(
      false,
    );
    expect(isSlideTopHtmlResponse("text/html", false, ["introducing-react"])).toBe(false);
    expect(
      isSlideTopHtmlResponse("text/html", true, ["introducing-react", "assets", "style.css"]),
    ).toBe(false);
  });
});

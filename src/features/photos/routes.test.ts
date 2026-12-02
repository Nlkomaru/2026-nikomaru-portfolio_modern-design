import { describe, expect, it } from "vite-plus/test";
import { getPhotoEntries } from "./get-photo-entries";
import { photosRoutes } from "./routes";
import type { PhotoEntry } from "./types";

describe("photosRoutes", () => {
  it("returns photo entries from bundled photos.json manifest", async () => {
    const entries = getPhotoEntries();
    expect(entries.length).toBeGreaterThan(0);

    const res = await photosRoutes.request("/");
    expect(res.status).toBe(200);

    const body = (await res.json()) as PhotoEntry[];
    expect(body).toEqual(entries);
    expect(body[0]).toMatchObject({
      id: expect.any(String),
      album: expect.any(String),
      src: expect.stringMatching(/^\/photos\/.*\.avif$/),
      width: expect.any(Number),
      height: expect.any(Number),
      blurhash: expect.any(String),
    });
  });
});

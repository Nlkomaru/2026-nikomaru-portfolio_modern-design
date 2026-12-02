import { describe, expect, it } from "vite-plus/test";
import { getPhotoEntries } from "./get-photo-entries";

describe("getPhotoEntries", () => {
  it("returns photo entries from bundled photos.json manifest", () => {
    const entries = getPhotoEntries();
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0]).toMatchObject({
      id: expect.any(String),
      album: expect.any(String),
      src: expect.stringMatching(/^\/photos\/.*\.avif$/),
      width: expect.any(Number),
      height: expect.any(Number),
      blurhash: expect.any(String),
    });
  });
});

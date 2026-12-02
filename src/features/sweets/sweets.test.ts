import { describe, expect, it } from "vite-plus/test";
import { sweets } from "./sweets";

describe("sweets", () => {
  it("exports non-empty sweets entries with image paths", () => {
    expect(sweets.length).toBeGreaterThan(0);
    expect(sweets[0]).toMatchObject({
      title: expect.any(String),
      src: expect.stringMatching(/^\/sweets\//),
    });
  });
});

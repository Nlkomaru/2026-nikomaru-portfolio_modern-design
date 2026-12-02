import { describe, expect, it } from "vite-plus/test";
import { sweetsRoutes } from "./routes";
import { sweets } from "./sweets";

describe("sweetsRoutes", () => {
  it("returns all sweets entries", async () => {
    const res = await sweetsRoutes.request("/");
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body).toEqual(sweets);
    expect(body).toHaveLength(9);
  });
});

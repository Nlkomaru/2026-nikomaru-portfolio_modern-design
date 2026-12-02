import { describe, expect, it } from "vite-plus/test";
import { aboutRoutes } from "./routes";

describe("aboutRoutes", () => {
  it("GET / returns Japanese profile, careers, and qualifications by default", async () => {
    const res = await aboutRoutes.request("/");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      locale: string;
      profile: { pageTitle: string; intro: string; stories: Array<{ id: string; body: string }> };
      careers: Array<{ id: string; title: string }>;
      qualifications: Array<{ id: string; name: string }>;
    };

    expect(body.locale).toBe("ja");
    expect(body.profile.pageTitle).toBe("私について");
    expect(body.profile.intro.length).toBeGreaterThan(0);
    expect(body.profile.stories.length).toBeGreaterThan(0);
    expect(body.careers.length).toBeGreaterThan(0);
    expect(body.qualifications.length).toBeGreaterThan(0);
  });

  it("GET /?locale=en returns English profile, careers, and qualifications", async () => {
    const res = await aboutRoutes.request("/?locale=en");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      locale: string;
      profile: { pageTitle: string; presentLabel: string };
      careers: Array<{ id: string; title: string }>;
      qualifications: Array<{ id: string; name: string }>;
    };

    expect(body.locale).toBe("en");
    expect(body.profile.presentLabel).toBe("Present");
    expect(body.careers[0]?.title).toContain("Shinshu University");
    expect(body.qualifications.length).toBeGreaterThan(0);
  });

  it("GET /careers returns localized careers", async () => {
    const res = await aboutRoutes.request("/careers?locale=en");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      locale: string;
      careers: Array<{ id: string; title: string; description: string }>;
    };

    expect(body.locale).toBe("en");
    expect(body.careers.length).toBeGreaterThan(0);
    expect(typeof body.careers[0]?.title).toBe("string");
  });

  it("GET /qualifications returns localized qualifications", async () => {
    const res = await aboutRoutes.request("/qualifications?locale=ja");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      locale: string;
      qualifications: Array<{ id: string; name: string; issuer: string }>;
    };

    expect(body.locale).toBe("ja");
    expect(body.qualifications.length).toBeGreaterThan(0);
    expect(typeof body.qualifications[0]?.name).toBe("string");
  });
});

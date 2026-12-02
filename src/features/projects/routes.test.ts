import { describe, expect, it } from "vite-plus/test";
import { projectSlugs } from "./content/project-slugs";
import { projectsRoutes } from "./routes";

describe("projectsRoutes", () => {
  it("GET / returns all projects in ja by default", async () => {
    const res = await projectsRoutes.request("/");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      locale: string;
      projects: Array<{
        slug: string;
        locale: string;
        frontmatter: { title: string; coverImage: { src: string } };
        summary: string;
        assets: { coverImage: { src: string }; openGraphImage: string };
      }>;
    };

    expect(body.locale).toBe("ja");
    expect(body.projects).toHaveLength(projectSlugs.length);
    const mineAuth = body.projects.find((item) => item.slug === "MineAuth");
    expect(mineAuth).toBeDefined();
    expect(mineAuth?.locale).toBe("ja");
    expect(mineAuth?.frontmatter.title).toBe("MineAuth");
    expect(mineAuth?.summary.length).toBeGreaterThan(0);
    expect(mineAuth?.assets.coverImage.src).toBeTruthy();
    expect(mineAuth?.assets.openGraphImage).toBeTruthy();
  });

  it("GET /?locale=en returns English projects", async () => {
    const res = await projectsRoutes.request("/?locale=en");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      locale: string;
      projects: Array<{ slug: string; locale: string }>;
    };

    expect(body.locale).toBe("en");
    expect(body.projects.every((item) => item.locale === "en")).toBe(true);
  });

  it("GET /:slug returns full project details with sections and resolved assets", async () => {
    const res = await projectsRoutes.request("/MineAuth?locale=en");
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      slug: string;
      locale: string;
      frontmatter: { slug: string; coverImage: { src: string } };
      markdown: string;
      sections: Array<{ text: string; image?: { src: string } }>;
      assets: {
        coverImage: { src: string };
        openGraphImage: string;
        sectionImages: Array<{ src: string }>;
      };
    };

    expect(body.slug).toBe("MineAuth");
    expect(body.locale).toBe("en");
    expect(body.frontmatter.slug).toBe("MineAuth");
    expect(body.markdown.length).toBeGreaterThan(0);
    expect(body.sections.length).toBeGreaterThan(0);
    expect(body.assets.coverImage.src).not.toMatch(/^\.\//);
    expect(body.assets.openGraphImage).not.toMatch(/^\.\//);
  });

  it("GET /:slug returns 404 for unknown slug", async () => {
    const res = await projectsRoutes.request("/does-not-exist");
    expect(res.status).toBe(404);

    const body = (await res.json()) as { error: string };
    expect(body.error).toContain("does-not-exist");
  });
});

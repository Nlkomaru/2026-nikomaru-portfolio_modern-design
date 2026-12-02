import { describe, expect, it } from "vite-plus/test";
import { getProjectBySlug, listProjects, resolveLocaleParam } from "./project-loader";

describe("project-loader", () => {
  it("resolves locale parameter with ja fallback", () => {
    expect(resolveLocaleParam("en")).toBe("en");
    expect(resolveLocaleParam("ja")).toBe("ja");
    expect(resolveLocaleParam(undefined)).toBe("ja");
  });

  it("lists all projects with resolved assets", () => {
    const projects = listProjects("ja");
    expect(projects.length).toBeGreaterThan(0);
    expect(projects[0]).toMatchObject({
      slug: expect.any(String),
      locale: "ja",
      summary: expect.any(String),
      assets: {
        coverImage: expect.any(Object),
        openGraphImage: expect.any(String),
      },
    });
  });

  it("returns project detail for valid slug and throws for unknown slug", () => {
    const project = getProjectBySlug("RaceAssist", "en");
    expect(project.slug).toBe("RaceAssist");
    expect(project.markdown.length).toBeGreaterThan(0);

    expect(() => getProjectBySlug("non-existent", "ja")).toThrow("Project not found: non-existent");
  });
});

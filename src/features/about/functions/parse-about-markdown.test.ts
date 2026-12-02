import { describe, expect, it } from "vite-plus/test";
import { parseAboutMarkdown } from "./parse-about-markdown";

interface SampleAboutFrontmatter {
  pageTitle: string;
}

describe("parseAboutMarkdown", () => {
  it("parses frontmatter and section blocks", () => {
    const raw = [
      "---",
      "pageTitle: About Me",
      "---",
      "section: intro",
      "---",
      "",
      "Hello, I am Nikomaru.",
      "",
      "---",
      "section: story",
      "id: baking",
      "---",
      "",
      "I enjoy baking.",
      "",
      "---",
      "section: future",
      "---",
      "",
      "Future plans.",
    ].join("\n");

    const parsed = parseAboutMarkdown<SampleAboutFrontmatter>(raw);

    expect(parsed.frontmatter.pageTitle).toBe("About Me");
    expect(parsed.sections).toEqual([
      { kind: "intro", id: undefined, text: "Hello, I am Nikomaru." },
      { kind: "story", id: "baking", text: "I enjoy baking." },
      { kind: "future", id: undefined, text: "Future plans." },
    ]);
  });

  it("throws when a body block lacks a preceding section meta block", () => {
    const raw = ["---", "pageTitle: About", "---", "", "Orphan text without section meta."].join(
      "\n",
    );

    expect(() => parseAboutMarkdown<SampleAboutFrontmatter>(raw)).toThrow(
      "About markdown body is missing a section meta block",
    );
  });
});

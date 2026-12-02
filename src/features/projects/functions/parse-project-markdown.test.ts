import { describe, expect, it } from "vite-plus/test";
import { parseProjectMarkdown } from "./parse-project-markdown";

interface SampleFrontmatter {
  slug: string;
  title: string;
}

describe("parseProjectMarkdown", () => {
  it("parses frontmatter and splits sections with optional image/layout metadata", () => {
    const raw = [
      "---",
      "slug: DemoProject",
      "title: Demo Project",
      "---",
      "image:",
      "  src: ./assets/demo.avif",
      "  alt: Demo image",
      "layout: left-image",
      "---",
      "",
      "## Overview",
      "",
      "First section body.",
      "",
      "---",
      "",
      "## Details",
      "",
      "Second section body.",
    ].join("\n");

    const parsed = parseProjectMarkdown<SampleFrontmatter>(raw);

    expect(parsed.frontmatter).toEqual({
      slug: "DemoProject",
      title: "Demo Project",
    });
    expect(parsed.sections).toHaveLength(2);
    expect(parsed.sections[0]).toEqual({
      text: "## Overview\n\nFirst section body.",
      image: {
        src: "./assets/demo.avif",
        alt: "Demo image",
      },
      layout: "left-image",
    });
    expect(parsed.sections[1]).toEqual({
      text: "## Details\n\nSecond section body.",
      image: undefined,
      layout: undefined,
    });
  });

  it("throws when YAML frontmatter is missing", () => {
    expect(() => parseProjectMarkdown("# No frontmatter")).toThrow(
      "Project markdown is missing a YAML frontmatter block",
    );
  });
});

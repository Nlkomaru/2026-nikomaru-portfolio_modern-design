import { describe, expect, it } from "vite-plus/test";
import {
  getAboutPayload,
  getCareersPayload,
  getQualificationsPayload,
  resolveLocaleParam,
} from "./about-loader";

describe("about-loader", () => {
  it("resolves locale parameter with ja fallback", () => {
    expect(resolveLocaleParam("en")).toBe("en");
    expect(resolveLocaleParam(undefined)).toBe("ja");
  });

  it("returns localized about, careers, and qualifications payloads", () => {
    const about = getAboutPayload("ja");
    expect(about.locale).toBe("ja");
    expect(about.profile.intro.length).toBeGreaterThan(0);
    expect(about.careers).toEqual(getCareersPayload("ja").careers);
    expect(about.qualifications).toEqual(getQualificationsPayload("ja").qualifications);
  });
});

import { describe, expect, it } from "vitest";
import { assetUrl } from "@/lib/asset-url";
import { mandelbrotPerson, juliaPerson, mandelbulbPerson, newtonPerson } from "@/lib/people";

describe("GitHub Pages info images", () => {
  const images = [mandelbrotPerson, juliaPerson, mandelbulbPerson, newtonPerson]
    .flatMap((person) => person.fullPhoto ? [person.thumb, person.fullPhoto] : [person.thumb]);

  it.each(images)("serves %s beneath the repository base path", (url) => {
    expect(assetUrl(url, "github-pages", "/fractal-destination-dive/"))
      .toBe(`/fractal-destination-dive${url}`);
  });

  it("supports a root-domain Pages site", () => {
    expect(assetUrl("/__l5e/assets-v1/id/photo.jpg", "github-pages", "/"))
      .toBe("/__l5e/assets-v1/id/photo.jpg");
  });

  it("preserves Lovable paths and external images", () => {
    expect(assetUrl("/__l5e/assets-v1/id/photo.jpg", "production", "/"))
      .toBe("/__l5e/assets-v1/id/photo.jpg");
    expect(assetUrl("https://example.com/photo.jpg", "github-pages", "/repo/"))
      .toBe("https://example.com/photo.jpg");
  });
});
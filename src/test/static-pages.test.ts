import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { staticPagePaths, pagesBasePath } from "@/lib/static-pages";

describe("GitHub Pages export", () => {
  it("exports the home page, four categories, and all 24 destinations", () => {
    expect(staticPagePaths).toHaveLength(29);
    expect(new Set(staticPagePaths).size).toBe(29);
    for (const family of ["mandelbrot", "julia", "mandelbulb", "newton"]) {
      expect(staticPagePaths.filter((path) => path.startsWith(`/${family}/`))).toHaveLength(6);
    }
  });

  it.each(["/", "/fractal-destination-dive/"])("matches every exported route under %s", (basepath) => {
    for (const path of staticPagePaths) {
      const router = createRouter({
        routeTree, basepath, context: { queryClient: new QueryClient() },
        history: createMemoryHistory({ initialEntries: [`${basepath.replace(/\/$/, "")}${path}`] }),
      });
      const matches = router.matchRoutes(router.latestLocation);
      expect(matches.at(-1)?.routeId).toBeDefined();
      expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
      expect(router.buildLocation({ to: "/newton" }).publicHref).toBe(`${basepath}newton`);
    }
  });

  it("normalizes GitHub repository and root-domain base paths", () => {
    expect(pagesBasePath("/fractal-destination-dive")).toBe("/fractal-destination-dive/");
    expect(pagesBasePath("")).toBe("/");
    expect(pagesBasePath("/")).toBe("/");
  });
});
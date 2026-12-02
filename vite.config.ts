// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import type { ConfigEnv } from "vite";
import { pagesBasePath, staticPagePaths } from "./src/lib/static-pages";

export default (env: ConfigEnv) => {
  const { mode } = env;
  const githubPages = mode === "github-pages";
  const base = githubPages ? pagesBasePath(process.env["GITHUB_PAGES_BASE_PATH"]) : "/";
  return defineConfig({
    ...(githubPages ? { nitro: false as const, vite: { base } } : {}),
    tanstackStart: {
      // Preserve the SSR error wrapper for Lovable and build-time prerendering.
      server: { entry: "server" },
      ...(githubPages ? {
        router: { basepath: base },
        pages: staticPagePaths.map((path) => ({ path: `${base.replace(/\/$/, "")}${path}` })),
        prerender: { enabled: true, autoStaticPathsDiscovery: false, crawlLinks: false, concurrency: 2, failOnError: true },
      } : {}),
    },
  })(env);
};

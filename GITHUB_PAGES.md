# Host Abyss on GitHub Pages

## Enable deployment

1. In your repository, open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**, not **Deploy from a branch**.
3. Open **Actions → Deploy to GitHub Pages → Run workflow** on `main` (or let the next push to `main` trigger it).
4. After the workflow succeeds, open the URL shown in the deployment job.

For the repository in your screenshot, the default URL is
`https://donkarlssonsan.github.io/fractal-destination-dive/`.
GitHub may require a paid plan for Pages from a private repository; check the repository's Pages settings.

## What the workflow does

- Installs dependencies from the committed Bun lockfile and runs the tests.
- Builds a separate static version, with GitHub's actual base path (including custom-domain/root sites).
- Prerenders every category and all 24 destinations as HTML, so direct links and refreshes work without a server or a 404 redirect workaround.
- Downloads all CDN assets into the static export, verifies the HTML and images, and uploads only `dist/client` using GitHub's official Pages actions.
- Deploys after every push to `main`, without committing generated files or creating a deployment branch.

The normal Lovable preview and publish command remain unchanged. Rendering, animation, and thumbnails run in the browser; GitHub Pages serves its own copies of the info images, while fonts use Google Fonts. Asset downloads require the published Lovable site's asset endpoint during export, but no Lovable connection is needed to serve images afterward. GitHub Pages cannot run server functions, login services, or private-key APIs; revisit this setup if those are added later.

## Local export

```sh
bun install --frozen-lockfile
GITHUB_PAGES_BASE_PATH=/fractal-destination-dive/ bun run build:pages
bun scripts/export-pages-assets.ts
bun scripts/check-pages.ts
```

Serve `dist/client` mounted at `/fractal-destination-dive/` to test the repository URL locally. For a root/custom-domain export, use `GITHUB_PAGES_BASE_PATH=/`.

If the synced branch changes from `main`, update the workflow's `push.branches` value. The static URL list follows the destination data automatically; add new category families to `src/lib/static-pages.ts` when introducing them.
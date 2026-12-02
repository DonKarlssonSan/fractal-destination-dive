<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Fractal rendering
- Fractals render with WebGL2 fragment shaders in src/lib/*-gl.ts; deep zooms switch to emulated double-float (df64) math — float32 alone pixelates past ~1e-5.
- Thumbnails are rendered client-side via one shared offscreen WebGL context into data URLs, to avoid exceeding browser WebGL context limits.
- Zoom destinations live as data in src/lib/fractals.ts; add new categories as new route folders under the start screen.
- Mandelbulb is raymarched in src/lib/mandelbulb-gl.ts; zoom narrows the camera FOV and re-aims through the clicked pixel (pure math in src/lib/mandelbulb.ts, tested) so hit epsilon scales with pixel footprint.
- Julia sets reuse the Mandelbrot shader via a `julia` constant on ZoomPoint/View; zoom targets are the repelling fixed point of z²+c (always on the set, self-similar).
- Historical-figure notes are data in src/lib/people.ts, rendered by src/components/PersonNote.tsx (Radix dialog); portraits are CDN asset pointers under src/assets and each note keeps its own photo licence credit.
- Newton destinations and CPU verification math live in src/lib/newton.ts; src/lib/newton-gl.ts renders roots-of-unity polynomials with normalized reciprocals and df64, and Newton thumbnails share one offscreen context, so boundary targets stay verifiable without coupling Newton math to escape-time rendering.
- Newton root palettes reference semantic tokens from src/styles.css; the renderer resolves them to sRGB once per context and uploads indexed colors, keeping thumbnail and animated basin colors consistent without per-frame CSS reads.
- Newton thumbnail centers are curated separately from animation destinations in each point's data, so preview compositions can vary without changing verified deep-zoom targets.

## Static hosting
- GitHub Pages uses a separate `github-pages` build mode with Nitro disabled and all concrete routes prerendered; normal Lovable builds remain unchanged because Pages cannot run a server.
- Keep static URL enumeration in `src/lib/static-pages.ts` derived from destination data, and use Vite's base URL for router links and public assets so repository-path and root-domain hosting both work.
- Export CDN asset copies with `scripts/export-pages-assets.ts` after the Pages build and resolve info image URLs through `assetUrl`; Pages lacks Lovable's asset endpoint, while normal Lovable URLs must remain unchanged.

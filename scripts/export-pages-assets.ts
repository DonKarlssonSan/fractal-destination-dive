import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// Download at export time: Pages has no Lovable asset-serving endpoint.
const origin = "https://fractal-destination-dive.lovable.app";
const files = (await readdir("src/assets")).filter((file) => file.endsWith(".asset.json"));
for (const file of files) {
  const asset = JSON.parse(await readFile(`src/assets/${file}`, "utf8")) as {
    url: string; content_type: string; size: number;
  };
  if (!/^\/__l5e\/assets-v1\/[\w-]+\/[\w.-]+$/.test(asset.url)) {
    throw new Error(`Unsupported asset path in ${file}`);
  }
  const response = await fetch(new URL(asset.url, origin), { signal: AbortSignal.timeout(60_000) });
  if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== asset.content_type) {
    throw new Error(`Cannot export ${file}: HTTP ${response.status}, ${response.headers.get("content-type")}`);
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== asset.size) throw new Error(`Incomplete asset download: ${file}`);
  const destination = `dist/client${asset.url}`;
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, bytes);
}
console.log(`Exported ${files.length} assets for GitHub Pages.`);
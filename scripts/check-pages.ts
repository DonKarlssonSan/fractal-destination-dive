import { readFile, access, readdir } from "node:fs/promises";
import { staticPagePaths } from "../src/lib/static-pages";

for (const path of staticPagePaths) {
  const file = `dist/client${path === "/" ? "" : path}/index.html`;
  const html = await readFile(file, "utf8");
  if (!html.includes("<html") || !html.includes('type="module"')) {
    throw new Error(`Missing rendered document or hydration script: ${file}`);
  }
}
await access("dist/client/assets");
for (const file of (await readdir("src/assets")).filter((name) => name.endsWith(".asset.json"))) {
  const asset = JSON.parse(await readFile(`src/assets/${file}`, "utf8")) as { url: string; size: number };
  const bytes = await readFile(`dist/client${asset.url}`);
  if (bytes.byteLength !== asset.size) throw new Error(`Missing or incomplete exported asset: ${file}`);
}
console.log(`Verified ${staticPagePaths.length} static pages and client assets.`);
import { readFile, access } from "node:fs/promises";
import { staticPagePaths } from "../src/lib/static-pages";

for (const path of staticPagePaths) {
  const file = `dist/client${path === "/" ? "" : path}/index.html`;
  const html = await readFile(file, "utf8");
  if (!html.includes("<html") || !html.includes('type="module"')) {
    throw new Error(`Missing rendered document or hydration script: ${file}`);
  }
}
await access("dist/client/assets");
console.log(`Verified ${staticPagePaths.length} static pages and client assets.`);
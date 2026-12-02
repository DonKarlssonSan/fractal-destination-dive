/** Pages serves exported asset copies beneath the site's configured base path. */
export function assetUrl(
  url: string,
  mode = import.meta.env.MODE,
  base = import.meta.env.BASE_URL,
): string {
  if (mode !== "github-pages" || !url.startsWith("/__l5e/assets-v1/")) return url;
  return `${base.replace(/\/$/, "")}${url}`;
}
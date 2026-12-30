import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const target = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "releases.json");

/** Saves the release list the download page falls back to. A failed request keeps the last saved list. */
try {
  const response = await fetch("https://api.github.com/repos/LettuceAI/app/releases?per_page=40", {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  const releases = (await response.json())
    .filter((release) => !release.draft && /^((android|desktop)-(release|dev)-|dev-\d|v\d)/.test(release.tag_name))
    .map(({ tag_name, prerelease, draft, published_at, html_url, assets }) => ({
      tag_name,
      prerelease,
      draft,
      published_at,
      html_url,
      assets: assets
        .filter((asset) => /\.(apk|zip|dmg|exe|deb|AppImage)$/i.test(asset.name))
        .map(({ name, browser_download_url }) => ({ name, browser_download_url })),
    }));
  if (releases.length === 0) throw new Error("the list was empty");
  await fs.writeFile(target, JSON.stringify(releases));
  console.log(`Saved ${releases.length} releases.`);
} catch (error) {
  console.warn(`Release list not refreshed (${error.message}); using the saved one.`);
}

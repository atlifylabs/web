import { writeFile } from "node:fs/promises";
import versions from "../shared/releases.json" with { type: "json" };

const updated = { ...versions };
for (const [slug, version] of Object.entries(versions)) {
  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/repos/atlifylabs/${slug}/releases/latest`, {
    headers,
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`${slug} release lookup returned HTTP ${response.status}`);
  const { tag_name: tag } = await response.json();
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw new Error(`Unexpected stable version for ${slug}`);
  updated[slug] = tag;
  console.log(`${slug} ${tag}${version === tag ? "" : " (was " + version + ")"}`);
}
if (process.argv.includes("--write")) {
  await writeFile(new URL("../shared/releases.json", import.meta.url), JSON.stringify(updated, null, 2) + "\n");
} else if (JSON.stringify(versions) !== JSON.stringify(updated)) {
  throw new Error("Release data has changed. Run npm run releases:sync.");
}

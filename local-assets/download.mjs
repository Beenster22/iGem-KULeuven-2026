// Generated with Claude Opus 5.5 (Anthropic), 2026-11-13
// Purpose: TEMPORARY local-presentation helper. Downloads every image (and
// font) the wiki loads from static.igem.wiki into public/local-assets/,
// mirroring the URL path, so localAssetsPlugin.ts can serve them locally.
// NOT part of the real wiki — see local-assets/README.md for how to remove.
//
// Usage (from the repo root):  node local-assets/download.mjs
// Re-run any time; files that already exist are skipped (pass --force to
// re-download everything).

import { readFile, readdir, mkdir, writeFile, stat } from "node:fs/promises";
import { join, dirname, extname } from "node:path";

const ROOT = process.cwd();
const OUT = join(ROOT, "public", "local-assets");
const FORCE = process.argv.includes("--force");
const ASSET_EXT = new Set([".avif", ".webp", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".ico", ".woff2", ".woff", ".ttf", ".otf"]);
const URL_RE = /https:\/\/static\.igem\.wiki\/[^\s"'`)<>\\]+/g;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else if (/\.(tsx?|mdx?|css|html|json)$/.test(entry.name)) out.push(p);
  }
  return out;
}

const urls = new Set();
for (const file of [...(await walk(join(ROOT, "src"))), join(ROOT, "index.html")]) {
  for (const m of (await readFile(file, "utf8")).matchAll(URL_RE)) {
    if (ASSET_EXT.has(extname(new URL(m[0]).pathname).toLowerCase())) urls.add(m[0]);
  }
}

// URLs that the code assembles at runtime and so never appear whole in source:
// 1. Elle mascot moods (MASCOT_BASE + `/uterus-${mood}.avif`).
const MASCOT = "https://static.igem.wiki/teams/6299/wiki/mascot";
for (const mood of ["smile", "happy", "excited", "sad"]) urls.add(`${MASCOT}/uterus-${mood}.avif`);
// 2. Dry Lab docking poses (DockingHeatmap: `${base}/${homolog}-${salt}-acid.avif`).
const dock = await readFile(join(ROOT, "src/components/data/dockingAffinities.ts"), "utf8");
const salts = [...dock.match(/BILE_SALTS = \[([\s\S]*?)\]/)[1].matchAll(/"([a-z]+)"/g)].map((m) => m[1]);
const homologs = [...new Set([...dock.matchAll(/homolog:\s*"([^"]+)"/g)].map((m) => m[1].toLowerCase()))];
for (const h of homologs) for (const s of salts) urls.add(`https://static.igem.wiki/teams/6299/wiki/dry-lab/pics/${h}-${s}-acid.avif`);

const exists = (p) => stat(p).then(() => true, () => false);
let ok = 0, skipped = 0;
const failed = [];
const queue = [...urls];

async function worker() {
  while (queue.length) {
    const url = queue.shift();
    const dest = join(OUT, decodeURIComponent(new URL(url).pathname));
    if (!FORCE && (await exists(dest))) { skipped++; continue; }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await mkdir(dirname(dest), { recursive: true });
      await writeFile(dest, Buffer.from(await res.arrayBuffer()));
      ok++;
    } catch (err) {
      failed.push(`${url}  (${err.message})`);
    }
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

console.log(`${urls.size} asset URLs: ${ok} downloaded, ${skipped} already present, ${failed.length} failed.`);
if (failed.length) console.log("Failed (these stay pointed at static.igem.wiki):\n  " + failed.join("\n  "));

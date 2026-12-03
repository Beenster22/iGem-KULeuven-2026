// Generated with Claude Opus 5.5 (Anthropic), 2026-11-13
// Purpose: TEMPORARY local-presentation helper — NOT for the real wiki.
// Rewrites https://static.igem.wiki/... URLs in source modules, CSS and
// index.html to the copies that local-assets/download.mjs saved under
// public/local-assets/, so a local `yarn dev` / `yarn build && yarn preview`
// loads every image instantly. A URL is only rewritten when its local copy
// (file, or folder for runtime-built base URLs like MASCOT_BASE) exists, so
// anything not downloaded (e.g. PDFs) keeps loading from iGEM.
//
// Safety: does nothing in CI (GitLab/GitHub set CI=true) or when
// public/local-assets/ is absent, so deploys are unaffected either way.
//
// TO REMOVE: see local-assets/README.md (delete this folder, the
// public/local-assets/ folder, and the two marked lines in vite.config.ts).

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const URL_RE = /https:\/\/static\.igem\.wiki\/[^\s"'`)<>\\]+/g;
const LOCAL_DIR = join(process.cwd(), "public", "local-assets");

export function localAssetsPlugin(): Plugin {
  const enabled = !process.env.CI && existsSync(LOCAL_DIR);
  let base = "/";

  const rewrite = (code: string) =>
    code.replace(URL_RE, (url) => {
      let path: string;
      try {
        path = decodeURIComponent(new URL(url).pathname);
      } catch {
        return url;
      }
      return existsSync(join(LOCAL_DIR, path)) ? `${base}local-assets${new URL(url).pathname}` : url;
    });

  return {
    name: "temporary-local-assets",
    apply: () => enabled,
    configResolved(config) {
      base = config.base.endsWith("/") ? config.base : `${config.base}/`;
      if (enabled) config.logger.info("[local-assets] TEMPORARY: serving static.igem.wiki images from public/local-assets/");
    },
    transform(code, id) {
      if (id.includes("node_modules") || !code.includes("static.igem.wiki")) return null;
      return { code: rewrite(code), map: null };
    },
    transformIndexHtml(html) {
      return rewrite(html);
    },
  };
}

import { defineConfig, loadEnv, ConfigEnv } from "vite";
import react from "@vitejs/plugin-react";
import { stringToSlug } from "./src/utils/stringToSlug";
import remarkGfm from "remark-gfm";
import { remarkAutoReferences } from "./src/mdx/remarkAutoReferences";
import { rehypeReferences } from "./src/mdx/rehypeReferences";
import { rehypeSections } from "./src/mdx/rehypeSections";
import { searchIndexPlugin } from "./src/search/searchIndexPlugin";
import { localAssetsPlugin } from "./local-assets/localAssetsPlugin"; // TEMPORARY local-assets (see local-assets/README.md)

// https://vitejs.dev/config/
export default async ({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, process.cwd());
  const mdx = (await import("@mdx-js/rollup")).default;

  return defineConfig({
    build: {
      // Added with Claude Opus 5 (Anthropic), 2026-12-09: reporting gzip
      // sizes compresses every emitted chunk in memory purely to print a
      // column, which is the most expensive part of "rendering chunks" on
      // the memory-limited GitLab runner. Turning it off makes the build
      // leaner and faster; it changes nothing about the output.
      reportCompressedSize: false,
    },
    base: process.env.GITHUB_PAGES ? "/iGem-KULeuven-2026/" : `/${stringToSlug(env.VITE_TEAM_NAME)}/`,
    server: {
      port: Number(process.env.PORT) || 5173,
    },
    plugins: [
      react(),
      mdx({
        providerImportSource: "@mdx-js/react",
        // remarkGfm enables [^1] footnote syntax for inline references;
        // remarkAutoReferences additionally lets [ref: full text] be
        // written inline with no id to invent (see the file for how);
        // rehypeReferences turns the resulting footnote list into a
        // collapsible "References" panel (see src/mdx/rehypeReferences.ts).
        // rehypeSections boxes each "## " section of a content page (see
        // src/mdx/rehypeSections.ts).
        remarkPlugins: [remarkGfm, remarkAutoReferences],
        rehypePlugins: [rehypeReferences, rehypeSections],
      }),
      // Full-text index for the navbar search (see the file for how).
      searchIndexPlugin(),
      localAssetsPlugin(), // TEMPORARY local-assets: serves downloaded images locally; remove with local-assets/README.md
    ],
  });
};
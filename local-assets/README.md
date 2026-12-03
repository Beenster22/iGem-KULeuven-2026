# TEMPORARY: local image copies for presenting the wiki offline / fast

**Not part of the real wiki.** iGEM requires images to be served from
`static.igem.wiki`; this setup only exists so a local build loads instantly
for presentations. It switches itself off in CI (`CI=true`) and whenever
`public/local-assets/` is missing, so deploys keep using iGEM's servers.

## Use

```bash
node local-assets/download.mjs   # fetch images + fonts into public/local-assets/
yarn dev                          # or: yarn build && yarn preview
```

Re-run the download after adding new images (`--force` re-downloads all).
The terminal prints `[local-assets] TEMPORARY: ...` when the swap is active.

`public/local-assets/` is git-ignored (GitLab rejects binaries), so each
machine runs the download once.

## Remove

1. Delete this `local-assets/` folder and `public/local-assets/`.
2. In `vite.config.ts`, delete the two lines marked `TEMPORARY local-assets`.
3. In `.gitignore`, delete the `TEMPORARY local-assets` block.

# truecanvas.dev

The Truecanvas landing page, built with Next.js and Tailwind, and designed in Truecanvas itself.

```sh
pnpm install
pnpm --filter truecanvas build:lib   # the site uses the workspace package
pnpm --filter truecanvas-site dev             # or: npx truecanvas, from site/
```

## Hosting

The build writes plain files to `out/`, served by the Cloudflare Worker `truecanvas-site` (see `wrangler.jsonc`). Its only code is `worker/index.ts`, which reads the download and tool counts from npm for the numbers section.

```sh
pnpm --filter truecanvas-site run deploy      # builds the package and the site, then uploads
```

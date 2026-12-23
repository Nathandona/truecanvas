import type { NextConfig } from "next";
import { withTruecanvas } from "truecanvas/next";

export default withTruecanvas((phase) => {
  const config: NextConfig = {
    // the images in public/ are already the right size and format
    images: { unoptimized: true },
  };
  // Production is plain files, served by Cloudflare (see wrangler.jsonc). In
  // development Truecanvas needs the dev server's dynamic route.
  if (phase === "phase-production-build") {
    config.output = "export";
    config.typescript = { tsconfigPath: "tsconfig.build.json" }; // leaves out the dev server's types
  }
  return config;
});

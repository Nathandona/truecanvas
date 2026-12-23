// Builds the site as plain files in out/, ready for any static host.
// Truecanvas's own route (app/truecanvas, written by `truecanvas dev` and ignored
// by git) needs a server, so it steps aside during the build and comes back after.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync } from "node:fs";

const route = "app/truecanvas";
const parked = ".truecanvas/parked-route";
const park = existsSync(route);
if (park) {
  mkdirSync(".truecanvas", { recursive: true });
  renameSync(route, parked);
}
let status = 1;
try {
  status = spawnSync("next", ["build"], { stdio: "inherit", shell: process.platform === "win32" }).status ?? 1;
} finally {
  if (park) renameSync(parked, route);
}
process.exit(status);

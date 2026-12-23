import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
  <rect x="100" y="100" width="824" height="824" rx="190" fill="#fafafa"/>
  <rect x="103" y="103" width="818" height="818" rx="187" fill="none" stroke="#1c1917" stroke-opacity=".12" stroke-width="6"/>
  <g transform="translate(217.6 217.6) scale(2.3)" stroke-width="3" stroke-linejoin="round">
    <path fill="#1c1917" stroke="#1c1917" d="M86.34 30.36L102.19 14.51A36.50 36.50 0 0 1 153.81 14.51L170.49 31.19C162.66 48.71 150.80 62.20 137.11 73.86C123.58 55.96 108.06 40.07 86.34 30.36ZM225.64 86.34L241.49 102.19A36.50 36.50 0 0 1 241.49 153.81L224.81 170.49C207.29 162.66 193.80 150.80 182.14 137.11C200.04 123.58 215.93 108.06 225.64 86.34ZM31.19 85.51C48.71 93.34 62.20 105.20 73.86 118.89C55.96 132.42 40.07 147.94 30.36 169.66L14.51 153.81A36.50 36.50 0 0 1 14.51 102.19ZM81.31 128.16C92.09 142.32 101.58 157.77 111.85 172.44C97.55 184.38 85.13 198.19 77.03 216.33L38.84 178.14C48.36 156.85 63.83 141.51 81.31 128.16ZM118.89 182.14C132.42 200.04 147.94 215.93 169.66 225.64L153.81 241.49A36.50 36.50 0 0 1 102.19 241.49L85.51 224.81C93.34 207.29 105.20 193.80 118.89 182.14Z"/>
    <path fill="#f2774a" stroke="#f2774a" d="M178.97 39.67L217.16 77.86C205.93 102.98 186.41 119.82 165.10 134.86C178.73 153.00 194.36 169.15 216.33 178.97L178.14 217.16C113.97 188.47 103.85 105.72 39.67 77.03L77.86 38.84C102.98 50.07 119.82 69.59 134.86 90.90C153.00 77.27 169.15 61.64 178.97 39.67Z"/>
  </g>
</svg>
`;

const data = () => process.env.XDG_DATA_HOME ?? path.join(os.homedir(), ".local", "share");

/**
 * Installs a desktop launcher (GNOME/KDE app grid). It starts the hub in the
 * background if needed and opens it in its own app window (Chromium --app).
 */
export function installDesktop(cli: string, port: number) {
  const dir = path.join(data(), "truecanvas");
  fs.mkdirSync(dir, { recursive: true });
  const icon = path.join(dir, "icon.svg");
  fs.writeFileSync(icon, ICON);

  const launcher = path.join(dir, "launch.sh");
  const url = `http://localhost:${port}`;
  fs.writeFileSync(
    launcher,
    `#!/bin/sh
# Truecanvas launcher: start the hub if needed, then open its window.
NODE=${JSON.stringify(process.execPath)}
CLI=${JSON.stringify(cli)}
URL=${JSON.stringify(url)}
LOG="\${XDG_STATE_HOME:-$HOME/.local/state}/truecanvas-hub.log"
# apps started from the desktop don't get your shell's PATH: next, pnpm and npx need it
export PATH=${JSON.stringify([path.dirname(process.execPath), ...(process.env.PATH ?? "").split(path.delimiter)].filter((p, i, a) => p && a.indexOf(p) === i).join(path.delimiter))}
mkdir -p "$(dirname "$LOG")"

if ! curl -sf "$URL/api/hub/state" >/dev/null 2>&1; then
  nohup "$NODE" "$CLI" hub --port ${port} >"$LOG" 2>&1 &
  i=0
  while [ $i -lt 60 ] && ! curl -sf "$URL/api/hub/state" >/dev/null 2>&1; do sleep 0.25; i=$((i+1)); done
fi

PROFILE=${JSON.stringify(path.join(dir, "window"))}
for b in google-chrome google-chrome-stable chromium-browser chromium brave-browser microsoft-edge; do
  if command -v "$b" >/dev/null 2>&1; then
    exec "$b" --app="$URL" --class=Truecanvas --user-data-dir="$PROFILE" --no-first-run --no-default-browser-check
  fi
done
exec xdg-open "$URL"
`,
    { mode: 0o755 },
  );

  const apps = path.join(data(), "applications");
  fs.mkdirSync(apps, { recursive: true });
  const desktop = path.join(apps, "truecanvas.desktop");
  fs.writeFileSync(
    desktop,
    `[Desktop Entry]
Type=Application
Name=Truecanvas
GenericName=Design canvas
Comment=Design with your real React components
Exec=${launcher}
Icon=${icon}
Terminal=false
Categories=Graphics;
Keywords=design;canvas;react;figma;mcp;
StartupWMClass=Truecanvas
StartupNotify=true
`,
  );
  // a `truecanvas` command in ~/.local/bin (on PATH by default on Fedora/Ubuntu)
  let command: string | null = path.join(os.homedir(), ".local", "bin", "truecanvas");
  const ours = !fs.existsSync(command) || fs.readFileSync(command, "utf8").includes("# truecanvas wrapper");
  if (ours) {
    fs.mkdirSync(path.dirname(command), { recursive: true });
    fs.writeFileSync(command, `#!/bin/sh\n# truecanvas wrapper (installed by \`truecanvas desktop\`)\nexec ${JSON.stringify(process.execPath)} ${JSON.stringify(cli)} "$@"\n`, { mode: 0o755 });
  } else command = null;
  return { desktop, launcher, icon, command };
}

export function launcherPath(): string | null {
  const p = path.join(data(), "truecanvas", "launch.sh");
  return fs.existsSync(p) ? p : null;
}

export function uninstallDesktop() {
  const removed: string[] = [];
  const cmd = path.join(os.homedir(), ".local", "bin", "truecanvas");
  if (fs.existsSync(cmd) && fs.readFileSync(cmd, "utf8").includes("# truecanvas wrapper")) {
    fs.rmSync(cmd);
    removed.push(cmd);
  }
  for (const f of [path.join(data(), "applications", "truecanvas.desktop"), path.join(data(), "truecanvas")]) {
    if (fs.existsSync(f)) {
      fs.rmSync(f, { recursive: true, force: true });
      removed.push(f);
    }
  }
  return removed;
}

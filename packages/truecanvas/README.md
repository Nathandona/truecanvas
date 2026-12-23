<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Nathandona/truecanvas/main/docs/banner-dark.svg">
  <img src="https://raw.githubusercontent.com/Nathandona/truecanvas/main/docs/banner-light.svg" width="100%" alt="Truecanvas: a design canvas for your real React components. Your agent edits the code, and every version of the page follows.">
</picture>

[![npm](https://img.shields.io/npm/v/truecanvas?color=1c1917)](https://www.npmjs.com/package/truecanvas)
[![CI](https://github.com/Nathandona/truecanvas/actions/workflows/ci.yml/badge.svg)](https://github.com/Nathandona/truecanvas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1c1917)](https://github.com/Nathandona/truecanvas/blob/main/LICENSE)

Truecanvas puts your app's real pages and components on an infinite canvas. You and your coding agent edit them there, every edit is written to your `.tsx` files, and the result ships as a pull request.

## Quick start

```bash
npx truecanvas            # in a Next.js or Vite + React app
npx truecanvas connect    # lets Claude Code, Cursor or any MCP client edit the canvas
```

![The Truecanvas editor: a canvas of real frames, with the changes since the last commit on the right](https://raw.githubusercontent.com/Nathandona/truecanvas/main/docs/screenshot.png)

## What you can do

- **Design on real pages.** Link a Next.js page as a frame, and editing its layers edits `page.tsx`.
- **See every version at once.** Put desktop, phone, light and dark side by side, each rendered by your own dev server.
- **Work with your agent.** It reads your selection, your components and your tokens, and checks its work with screenshots. It has [26 tools](https://github.com/Nathandona/truecanvas/blob/main/docs/agents.md) and no built-in AI to pay for.
- **Review what changed.** The canvas lists every edit since the last commit and the frames it reached, then commits it or opens a pull request with before and after images.
- **Share with clients.** Send a private link on your own domain. Clients comment in the browser, and their comments land on your canvas.

## Documentation

- [Agents](https://github.com/Nathandona/truecanvas/blob/main/docs/agents.md): connect a client, and what each tool does
- [Sharing](https://github.com/Nathandona/truecanvas/blob/main/docs/sharing.md): client links and your own review site
- [Reference](https://github.com/Nathandona/truecanvas/blob/main/docs/reference.md): canvas files, configuration, desktop app, how it works

## Requirements

- Node 22+ and React 19
- Next.js 15.3+ (App Router) or Vite 5+
- macOS, Linux or Windows
- Optional: Chrome, Edge or Chromium for screenshots, the GitHub CLI for pull requests

If something looks off, `npx truecanvas doctor` finds it and prints the fix.

## Contributing

Issues and pull requests are welcome. Start with the [contributing guide](https://github.com/Nathandona/truecanvas/blob/main/.github/CONTRIBUTING.md), and report vulnerabilities [privately](https://github.com/Nathandona/truecanvas/blob/main/.github/SECURITY.md).

[MIT License](https://github.com/Nathandona/truecanvas/blob/main/LICENSE) · [truecanvas.dev](https://truecanvas.dev)

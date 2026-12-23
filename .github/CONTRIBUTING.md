# Contributing

Bug reports, fixes and ideas are welcome. For anything larger than a fix, open an issue first so we can agree on the approach before you spend time on it.

## Set up

You need Node 22+ and pnpm. A Chromium browser is only needed for screenshots.

```bash
pnpm install
pnpm build                            # library and editor
pnpm dev                              # playground app and editor
pnpm --filter truecanvas dev:editor   # editor with hot reload on :4801
```

| Folder | What it is |
| --- | --- |
| `packages/truecanvas` | the npm package: CLI, server, MCP tools, editor and runtime |
| `packages/desktop` | the desktop app |
| `packages/review-worker`, `packages/review` | the review site for client links, on Cloudflare or Vercel |
| `packages/create-truecanvas` | `npm create truecanvas` |
| `examples/playground` | the app to try changes in |

## Before you open a pull request

```bash
pnpm --filter truecanvas typecheck
pnpm build
pnpm test
```

- Keep one change per pull request, and say what it does and why.
- Add a test when you fix a bug or change how a tool behaves.
- If you add, rename or remove an MCP tool, update [docs/agents.md](../docs/agents.md). A test compares the two.
- Edit the root `README.md`. The copy in `packages/truecanvas` is generated.
- For a visible change, add a before and after screenshot.
- Icons come from [Hugeicons](https://hugeicons.com).

New features should help with the core loop: see every version of a page, change it, review what changed, and ship it.

## Releases

Maintainers run `pnpm release <version>`, which bumps the packages and tags the commit. `git push --follow-tags` then publishes to npm from GitHub Actions, with provenance.

By contributing, you agree that your work is released under the [MIT License](../LICENSE) and that you follow the [code of conduct](CODE_OF_CONDUCT.md).

# Agents

```bash
npx truecanvas connect
```

This adds Truecanvas to the project's `.mcp.json`. Commit it and every teammate's agent is connected.

| Client | Config |
| --- | --- |
| Claude Code | `.mcp.json`, or `claude mcp add --scope user --transport http truecanvas http://localhost:4800/mcp` |
| Cursor | `.cursor/mcp.json`: `{ "mcpServers": { "truecanvas": { "url": "http://localhost:4800/mcp" } } }` |
| VS Code | `.vscode/mcp.json`: `{ "servers": { "truecanvas": { "type": "http", "url": "http://localhost:4800/mcp" } } }` |
| Codex | `~/.codex/config.toml`: `[mcp_servers.truecanvas]` with `url = "http://localhost:4800/mcp"` |
| stdio clients | `{ "command": "npx", "args": ["truecanvas", "mcp"] }` |

Then select something and ask: *"Make my selection denser"* or *"Show every status of SessionRow in a variants frame"*.

## Tools

| | |
| --- | --- |
| Read | `list_canvases` `get_canvas` `get_node` `get_selection` `list_components` `get_design_tokens` `list_comments` |
| Edit | `insert_jsx` `replace_node` `set_props` `move_node` `delete_nodes` `undo` |
| Frames and pages | `create_canvas` `create_frame` `update_frame` `create_variants_frame` `import_page` `explore_copy` `apply_to_page` |
| Components | `create_component` `open_component` |
| Check and share | `screenshot_frame` `focus` `reply_comment` `share_canvas` |

Layer ids are the JSX tag's `line:col` and a fingerprint of the layer, like `24:10~k3f9`. An id read before other edits still finds its layer, and one whose layer changed is refused, so an old id never edits the wrong layer. Every edit returns the new ids of what it changed.

`set_props` changes props, classes and text in one edit, and refuses values the component's types don't allow. Catalog components are imported automatically.

### Moving from 0.7

| Removed | Use |
| --- | --- |
| `get_component` | `list_components` with the exact name |
| `set_text`, `set_class_name` | `set_props` with `text` or `className` |
| `resolve_comment` | `reply_comment` with `resolve: true` |
| `duplicate_nodes`, `wrap_nodes` | `insert_jsx`, `replace_node` |
| `redo`, `rename_canvas`, `delete_canvas`, `play_frame` | the editor |

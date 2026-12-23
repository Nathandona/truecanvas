import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import type { Workspace, Command, Actor, Presence } from "../core/workspace.js";
import { findByPath, findNode } from "../core/parse.js";
import { agentIds, resolveFrame, resolveRef } from "../core/refs.js";
import { assertCanvasName } from "../core/scaffold.js";
import { checkProps, describeComponent, outlineDoc, outlineLayers } from "../core/outline.js";
import { readDesignTokens } from "../core/tokens.js";
import { DEVICES, findDevice } from "../core/devices.js";
import type { CanvasDoc, CanvasNode } from "../core/types.js";
import type { Screenshotter } from "./screenshot.js";
import { createSnapshot } from "../share/snapshot.js";
import { parseEmails, publishSnapshot, reviewSite, siteFeatures, type LiveSite } from "../share/publish.js";
import { canExport, exportSite } from "../share/export.js";

export const INSTRUCTIONS = `Truecanvas is a design canvas whose layers are the project's real React components.
A canvas is a .tsx file (canvas/<name>.canvas.tsx) with <Frame> artboards; every edit you make is written to that file as clean TSX and appears live in the user's editor window.

Workflow:
1. get_canvas to read the tree. Every layer shows an id like [24:10~k3f9]. Use ids exactly as printed. An id follows its layer when lines move; once you change a layer it gets a new id, which the edit returns. Frames can also be named.
2. list_components for the design system's props, and get_design_tokens for the Tailwind theme (colors, radius, fonts). Prefer composing existing components over raw HTML. Layout wrappers are plain <div>s with Tailwind classes (flex, gap-*, p-*) using those tokens.
3. Edit with set_props (props, classes and text), insert_jsx, replace_node, move_node, create_frame, update_frame. Imports for catalog components are added automatically. To wrap or duplicate layers, use replace_node or insert_jsx.
   For mobile screens create frames with a device (e.g. device="iphone-16"): the right size, plus touch + pixel-ratio emulation in screenshots.
4. screenshot_frame to check the result visually. get_selection tells you what the user has selected in the editor ("make this denser" = the selection).
5. focus to show the user what you changed. Everything is undoable by the user.`;

const literal = z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(z.union([z.string(), z.number(), z.boolean()]))]);
const deviceIds = DEVICES.map((d) => d.id) as [string, ...string[]];

export function createMcpServer(ws: Workspace, shots: Screenshotter, session: () => string) {
  const server = new McpServer({ name: "truecanvas", version: "0.1.0" }, { instructions: INSTRUCTIONS });

  const actor = (): Actor => {
    const name = server.server.getClientVersion()?.name ?? "agent";
    ws.touchAgent(session(), name);
    return { kind: "agent", name };
  };
  const text = (t: string) => ({ content: [{ type: "text" as const, text: t }] });
  const fail = (err: unknown) => ({ content: [{ type: "text" as const, text: `Error: ${(err as Error).message}` }], isError: true });

  // Default canvas for this session: the last one the agent touched, so a user switching
  // canvases in the editor never redirects an agent's edits (ids are only line:col).
  let lastCanvas: string | null = null;
  const resolveCanvas = (canvas?: string) => {
    const c = canvas ?? lastCanvas ?? ws.selection.canvas ?? ws.canvases()[0];
    if (!c) throw new Error("No canvases yet. Use create_canvas.");
    assertCanvasName(c);
    lastCanvas = c;
    return c;
  };

  /** Live cursor in the editor: where the agent is and what it is doing. */
  const presence = (canvas: string, action: Presence["action"], label: string, ids: string[] = [], frame: string | null = null) => {
    const a = actor();
    ws.emit({ type: "presence", presence: { session: session(), name: a.kind === "agent" ? a.name : "agent", canvas, action, label, ids, frame, at: Date.now() } });
  };

  const VERBS: Partial<Record<Command["op"], string>> = {
    set_props: "Editing props",
    set_text: "Writing text",
    set_class: "Adjusting layout",
    insert_jsx: "Inserting",
    replace: "Rewriting",
    delete: "Deleting",
    move: "Moving",
    create_frame: "Creating a frame",
    update_frame: "Updating frame",
    create_variants: "Building variants",
    import_route: "Linking a page",
    explore_copy: "Exploring a copy",
    apply_to_page: "Applying to the page",
    create_component: "Creating a component",
    add_component_frame: "Opening a component",
  };
  // these add a frame the agent hasn't seen: show all of it
  const NEW_FRAME: Command["op"][] = ["create_frame", "create_variants", "import_route", "explore_copy", "add_component_frame"];

  /** The command with the agent's ids and frame names turned into the layers they mean now. */
  const resolveIds = (cmd: Command): Command => {
    const c = { ...cmd } as Record<string, unknown>;
    if (!["id", "ids", "parent", "from", "frame"].some((k) => c[k] !== undefined)) return cmd;
    const doc = ws.doc(cmd.canvas);
    for (const k of ["id", "parent", "from"]) if (typeof c[k] === "string") c[k] = resolveRef(doc, c[k]);
    if (typeof c.frame === "string") c.frame = resolveFrame(doc, c.frame).frameName;
    if (Array.isArray(c.ids)) c.ids = [...new Set(c.ids.map((id: string) => resolveRef(doc, id)))];
    return c as unknown as Command;
  };

  /** Literal values the component's types don't allow, in these layers. */
  const problems = (nodes: CanvasNode[]): string[] => {
    const out = new Set<string>();
    const visit = (n: CanvasNode) => {
      const spec = n.kind === "component" ? ws.catalog.get(n.name) : undefined;
      if (spec) {
        const props = Object.fromEntries(Object.entries(n.props).flatMap(([k, v]) => (v.kind === "expression" || v.kind === "array" ? [] : [[k, v.value]])));
        for (const p of checkProps(spec, props).invalid) out.add(p);
      }
      n.children.forEach(visit);
    };
    nodes.forEach(visit);
    return [...out];
  };

  async function edit(make: () => Command, check?: (cmd: Command, doc: CanvasDoc) => string | undefined) {
    try {
      const asked = make();
      await ws.catalog.load().catch(() => []);
      let note: string | undefined;
      // ids are resolved when this edit's turn comes: calls sent together each see the one before
      const res = await ws.run(() => {
        const cmd = resolveIds(asked);
        note = check?.(cmd, ws.doc(cmd.canvas)) ?? undefined;
        const c = cmd as Record<string, unknown>;
        // move the cursor to the target first, then edit
        const layers = [c.id, ...(Array.isArray(c.ids) ? c.ids : []), c.parent].filter((x): x is string => typeof x === "string");
        presence(cmd.canvas, "editing", `${VERBS[cmd.op] ?? "Editing"}…`, layers, typeof c.frame === "string" ? c.frame : (layers[0] ? (findNode(ws.doc(cmd.canvas), layers[0])?.frame.frameName ?? null) : null));
        return cmd;
      }, actor());
      presence(asked.canvas, "editing", res.label, res.ids);
      const ref = agentIds(res.doc);
      const nodes = res.ids.flatMap((id) => findNode(res.doc, id)?.node ?? []);
      const frames = nodes.filter((n) => res.doc.frames.some((f) => f.id === n.id));
      const layers = nodes.filter((n) => !frames.includes(n));
      const wrote = asked.op === "insert_jsx" || asked.op === "replace";
      const shown = [
        ...frames.map((n) => outlineDoc(res.doc, { frame: n.id, depth: NEW_FRAME.includes(asked.op) ? undefined : 0, ref }).split("\n").slice(1).join("\n")),
        layers.length ? outlineLayers(layers, wrote ? 99 : 0, ref) : "",
      ].filter(Boolean);
      const wrong = wrote || asked.op === "create_frame" ? problems(nodes) : [];
      return text([`✓ ${res.label} in ${asked.canvas}`, ...shown, ...(note ? [note] : []), ...wrong.map((w) => `Warning: ${w}`)].join("\n"));
    } catch (err) {
      return fail(err);
    }
  }

  const canvasArg = { canvas: z.string().optional().describe("Canvas name. Defaults to the canvas open in the editor.") };

  server.registerTool(
    "list_canvases",
    { title: "List canvases", description: "List canvas files with their frames.", annotations: { readOnlyHint: true } },
    async () => {
      actor();
      const lines = ws.canvases().map((c) => {
        const doc = ws.doc(c);
        return `${c} (${doc.file}): ${doc.frames.map((f) => `"${f.frameName}" ${f.width}×${f.height ?? "hug"}`).join(", ") || "no frames"}`;
      });
      return text(lines.join("\n") || "No canvases. Use create_canvas.");
    },
  );

  server.registerTool(
    "get_canvas",
    {
      title: "Read canvas tree",
      description: "Outline of a canvas: frames and their JSX tree with node ids, props and text.",
      inputSchema: { ...canvasArg, frame: z.string().optional().describe("Only this frame (name or id)."), depth: z.number().int().optional() },
      annotations: { readOnlyHint: true },
    },
    async ({ canvas, frame, depth }) => {
      try {
        const c = resolveCanvas(canvas);
        presence(c, "reading", frame ? `Reading ${frame}` : "Reading the canvas", [], frame ?? null);
        const doc = ws.doc(c);
        return text(outlineDoc(doc, { frame: frame === undefined ? undefined : resolveFrame(doc, frame).id, depth, ref: agentIds(doc) }));
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "get_node",
    {
      title: "Read node source",
      description: "Exact TSX source of a node, its props, and the component's prop types.",
      inputSchema: { ...canvasArg, id: z.string() },
      annotations: { readOnlyHint: true },
    },
    async ({ canvas, id }) => {
      try {
        const c = resolveCanvas(canvas);
        const source = ws.read(c);
        const doc = ws.doc(c);
        const hit = findNode(doc, resolveRef(doc, id))!;
        presence(c, "reading", `Reading ${hit.node.name}`, [hit.node.id]);
        await ws.catalog.load();
        const spec = hit.node.kind === "component" ? ws.catalog.get(hit.node.name) : undefined;
        return text(
          [`${hit.node.name} [${agentIds(doc)(hit.node.id)}] in frame "${hit.frame.frameName}", ${doc.file}:${hit.node.line}`, "```tsx", source.slice(hit.node.start, hit.node.end), "```", spec ? describeComponent(spec, true) : ""].join("\n"),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "list_components",
    {
      title: "List components",
      description: "The project's React components with their props (from TypeScript types). With an exact name: its full prop types, defaults and docs.",
      inputSchema: { query: z.string().optional().describe("A component's name, or part of a name or file.") },
      annotations: { readOnlyHint: true },
    },
    async ({ query }) => {
      actor();
      const q = query?.toLowerCase();
      const all = await ws.catalog.load();
      const exact = all.filter((c) => c.name.toLowerCase() === q);
      if (exact.length) return text(exact.map((c) => describeComponent(c, true)).join("\n\n"));
      const list = all.filter((c) => !q || c.name.toLowerCase().includes(q) || c.file.toLowerCase().includes(q));
      return text(list.map((c) => describeComponent(c)).join("\n") || "No components found.");
    },
  );

  server.registerTool(
    "get_design_tokens",
    {
      title: "Design tokens",
      description: "The project's Tailwind theme tokens (colors, fonts, radius, shadows) to use in className.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      actor();
      return text(readDesignTokens(ws.config.root));
    },
  );

  server.registerTool(
    "get_selection",
    {
      title: "Get user selection",
      description: "What the user currently has selected in the Truecanvas editor, with the source of each node.",
      annotations: { readOnlyHint: true },
    },
    async () => {
      actor();
      const { canvas, ids } = ws.selection;
      if (!canvas) return text("The editor is not open.");
      if (!ids.length) return text(`Nothing selected. Open canvas: ${canvas}.`);
      lastCanvas = canvas;
      presence(canvas, "looking", "Looking at your selection", ids);
      const doc = ws.doc(canvas);
      const source = ws.read(canvas);
      const ref = agentIds(doc);
      const parts = [`canvas: ${canvas}`];
      for (const id of ids) {
        const hit = findNode(doc, id);
        if (!hit) continue;
        parts.push(`[${ref(id)}] ${hit.node.name} in frame "${hit.frame.frameName}"\n\`\`\`tsx\n${source.slice(hit.node.start, hit.node.end)}\n\`\`\``);
      }
      return text(parts.join("\n\n"));
    },
  );

  server.registerTool(
    "set_props",
    {
      title: "Set props, classes and text",
      description: "Change a layer: literal props (null removes one, back to its default), className (replaces its Tailwind classes) and text, in one edit. Values the component's types don't allow are refused.",
      inputSchema: { ...canvasArg, id: z.string(), props: z.record(z.string(), literal).optional(), className: z.string().optional(), text: z.string().optional() },
      annotations: { idempotentHint: true },
    },
    ({ canvas, id, props = {}, className, text: t }) =>
      edit(
        () => {
          const c = resolveCanvas(canvas);
          const keys = Object.keys(props).length;
          if (!keys && className === undefined && t === undefined) throw new Error("Nothing to set: pass props, className or text.");
          if (!keys && className === undefined) return { op: "set_text", canvas: c, id, text: t! };
          if (!keys && t === undefined) return { op: "set_class", canvas: c, id, className: className! };
          return { op: "set_props", canvas: c, id, props: { ...props, ...(className === undefined ? {} : { className: className.trim() || null }) }, text: t };
        },
        (cmd, doc) => {
          const node = findNode(doc, (cmd as { id: string }).id)?.node;
          const spec = node?.kind === "component" ? ws.catalog.get(node.name) : undefined;
          if (!spec) return undefined;
          const { invalid, unknown } = checkProps(spec, props);
          if (invalid.length) throw new Error(invalid.join(" "));
          // may be a DOM attribute the component passes on: allowed, but said
          return unknown.length ? `Note: ${spec.name} doesn't declare ${unknown.join(", ")}. It only works if the component passes it on.` : undefined;
        },
      ),
  );

  server.registerTool(
    "insert_jsx",
    {
      title: "Insert JSX",
      description: "Insert a JSX snippet as a child of a frame or node. Catalog components are imported automatically.",
      inputSchema: {
        ...canvasArg,
        parent: z.string().describe("Frame name or layer id."),
        index: z.number().int().optional().describe("Child index; omit to append."),
        jsx: z.string(),
      },
    },
    ({ canvas, parent, index, jsx }) => edit(() => ({ op: "insert_jsx", canvas: resolveCanvas(canvas), parent, index, jsx })),
  );

  server.registerTool(
    "replace_node",
    {
      title: "Replace node",
      description: "Replace a node (and its children) with a JSX snippet.",
      inputSchema: { ...canvasArg, id: z.string(), jsx: z.string() },
    },
    ({ canvas, id, jsx }) => edit(() => ({ op: "replace", canvas: resolveCanvas(canvas), id, jsx })),
  );

  server.registerTool(
    "delete_nodes",
    {
      title: "Delete",
      description: "Delete layers or frames.",
      inputSchema: { ...canvasArg, ids: z.array(z.string()).min(1).describe("Layer ids or frame names.") },
      annotations: { destructiveHint: true },
    },
    ({ canvas, ids }) => edit(() => ({ op: "delete", canvas: resolveCanvas(canvas), ids })),
  );

  server.registerTool(
    "move_node",
    {
      title: "Move node",
      description: "Move a node to another parent (frame or node) at an index.",
      inputSchema: { ...canvasArg, id: z.string(), parent: z.string(), index: z.number().int().optional() },
    },
    ({ canvas, id, parent, index }) => edit(() => ({ op: "move", canvas: resolveCanvas(canvas), id, parent, index })),
  );

  server.registerTool(
    "create_frame",
    {
      title: "Create frame",
      description: "Add a frame (artboard). Placed right of existing frames unless x/y are given. Omit height to hug content.",
      inputSchema: {
        ...canvasArg,
        name: z.string(),
        width: z.number().optional().describe("Default 1024."),
        height: z.number().nullable().optional(),
        x: z.number().optional(),
        y: z.number().optional(),
        theme: z.enum(["light", "dark"]).nullable().optional(),
        device: z.enum(deviceIds).optional().describe(`Device preset; sets width/height. ${DEVICES.map((d) => `${d.id} ${d.width}×${d.height}`).join(", ")}`),
        jsx: z.string().optional().describe("Initial content."),
      },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "create_frame", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "update_frame",
    {
      title: "Update frame",
      description: "Rename, move, resize or theme a frame. height: null = hug content; theme: null = inherit.",
      inputSchema: {
        ...canvasArg,
        frame: z.string().describe("Frame name or id."),
        name: z.string().optional(),
        x: z.number().optional(),
        y: z.number().optional(),
        width: z.number().optional(),
        height: z.number().nullable().optional(),
        theme: z.enum(["light", "dark"]).nullable().optional(),
        device: z.enum(deviceIds).nullable().optional().describe("Device preset (sets size); null removes it."),
      },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "update_frame", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "create_variants_frame",
    {
      title: "Variants frame",
      description: "New frame showing a component once per value of a union/boolean prop. Great for reviewing states.",
      inputSchema: { ...canvasArg, component: z.string(), prop: z.string(), props: z.record(z.string(), literal).optional() },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "create_variants", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "import_page",
    {
      title: "Link an app page",
      description:
        "Add a frame showing one of the app's real pages, with its layouts. By default the frame is LINKED: its layers are the page's own JSX and editing them edits the page and layout files directly (git tracks it). Pages with data or logic are view only when linked. Pass copy=true for a detached copy in the canvas file instead.",
      inputSchema: {
        ...canvasArg,
        route: z.string().describe('URL path like "/" or "/pricing", or the page file'),
        name: z.string().optional(),
        width: z.number().optional().describe("Default 1440."),
        copy: z.boolean().optional().describe("Copy the page's JSX into the canvas instead of linking. Default false."),
      },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "import_route", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "explore_copy",
    {
      title: "Explore a copy of a page",
      description:
        "Copy a linked frame into a new exploration frame next to it. The copy lives in the canvas file, so you can try bold changes without touching the real page. When it's good, apply_to_page writes it back.",
      inputSchema: { ...canvasArg, frame: z.string().describe("Name or id of a linked frame."), name: z.string().optional() },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "explore_copy", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "apply_to_page",
    {
      title: "Apply exploration to page",
      description:
        "Write an exploration frame (made with explore_copy) back to its page file: the page's returned JSX is replaced with the frame's content, needed imports are added and unused ones removed. The page's layouts are not changed. Undoable.",
      inputSchema: { ...canvasArg, frame: z.string().describe("Name or id of the exploration frame.") },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "apply_to_page", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "create_component",
    {
      title: "Create a component",
      description:
        "Create a new component file in the project's components folder. With `from` (a node id), the selected layers move into it and are replaced by <Name />, imports included. Without it, a starter component is created and, with `parent`, inserted there. Then use open_component to design it.",
      inputSchema: {
        ...canvasArg,
        name: z.string().describe('PascalCase, e.g. "PricingCard"'),
        from: z.string().optional().describe("Node id to turn into the component."),
        parent: z.string().optional(),
        index: z.number().optional(),
      },
    },
    ({ canvas, ...rest }) => edit(() => ({ op: "create_component", canvas: resolveCanvas(canvas), ...rest })),
  );

  server.registerTool(
    "open_component",
    {
      title: "Open a main component",
      description:
        "Add a main component frame for a project component (Figma's main component): its layers are the component's own JSX, edits go to its file, and every instance in the app follows. Expressions inside it (props, {children}) are read-only; className={cn(\"…\", className)} edits the static classes. Reuses the frame if it's already open.",
      inputSchema: { ...canvasArg, component: z.string().describe("Component name from list_components.") },
    },
    ({ canvas, component }) => edit(() => ({ op: "add_component_frame", canvas: resolveCanvas(canvas), component })),
  );

  server.registerTool(
    "create_canvas",
    {
      title: "Create canvas",
      description: "Create a new canvas file with a starter frame.",
      inputSchema: { name: z.string().describe("kebab-case, e.g. onboarding") },
    },
    async ({ name }) => {
      try {
        ws.createCanvas(name, actor());
        return text(`✓ Created canvas ${name} (${ws.relFile(name)}). The app picks it up in a second.`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "list_comments",
    {
      title: "Read comments",
      description: "Comments people left on the canvas (pinned to frames/layers), with the source of the commented layer. Address them, then reply_comment.",
      inputSchema: { ...canvasArg, include_resolved: z.boolean().optional() },
      annotations: { readOnlyHint: true },
    },
    async ({ canvas, include_resolved }) => {
      try {
        const c = resolveCanvas(canvas);
        const threads = ws.comments.list(c).filter((t) => include_resolved || !t.resolved);
        presence(c, "reading", `Reading ${threads.length} comment${threads.length === 1 ? "" : "s"}`);
        if (!threads.length) return text(include_resolved ? "No comments on this canvas." : "No open comments. (include_resolved: true shows resolved ones.)");
        const doc = ws.doc(c);
        const source = ws.read(c);
        const ref = agentIds(doc);
        const parts = threads.map((t) => {
          // find the commented layer in the current tree by path + name
          let where = "";
          if (t.node) {
            const node = findByPath(doc, t.node.path.split(".").map(Number));
            if (node && node.name === t.node.name) where = `\non [${ref(node.id)}] ${node.name}:\n\`\`\`tsx\n${source.slice(node.start, node.end)}\n\`\`\``;
            else where = `\non a ${t.node.name} (it may have moved)`;
          }
          const msgs = t.messages.map((m) => `  ${m.author.name}${m.author.kind === "agent" ? " (agent)" : m.author.kind === "client" ? " (client)" : ""}: ${m.text}`).join("\n");
          const shared = t.share ? " [from a client on the share link: replies and resolving are sent to the client]" : "";
          return `thread ${t.id}${t.resolved ? " [resolved]" : ""}${shared} in frame "${t.frame}" at ${t.x},${t.y}${where}\n${msgs}`;
        });
        return text(parts.join("\n\n"));
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "reply_comment",
    {
      title: "Reply to a comment",
      description: "Reply in a comment thread, resolve it once you've addressed it, or both: a short note of what you changed, with resolve.",
      inputSchema: { ...canvasArg, thread: z.string(), text: z.string().optional(), resolve: z.boolean().optional() },
    },
    async ({ canvas, thread, text: body, resolve }) => {
      try {
        if (!body?.trim() && !resolve) throw new Error("Nothing to do: pass text, resolve, or both.");
        const c = resolveCanvas(canvas);
        const a = actor();
        const author = { name: a.kind === "agent" ? a.name : "agent", kind: "agent" as const };
        let t = body?.trim() ? ws.comments.reply(c, thread, body, author) : null;
        if (resolve) t = ws.comments.resolve(c, thread, true, author);
        ws.commentsChanged(c);
        presence(c, "editing", resolve ? "Resolved a comment" : "Replied to a comment", [], t!.frame);
        return text(`✓ ${resolve ? "Resolved" : "Replied in"} thread ${t!.id}.`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "share_canvas",
    {
      title: "Share canvas",
      description:
        "Share a canvas with a client as a link: every frame is rendered by the app and frozen into static HTML (no scripts, no API calls), then published to the studio's review site as a new version of the canvas's link. Without a review site set up, returns a local preview instead. Data the app showed while rendering is in the snapshot: use sample data, never real client data.",
      inputSchema: {
        ...canvasArg,
        frames: z.array(z.string()).optional().describe("Frame names to share; omit for all."),
        title: z.string().optional().describe("Title the client sees, e.g. \"Homepage, round 2\"."),
        live: z
          .string()
          .optional()
          .describe("Another real site to use: the https URL where the app runs, or a static build folder (Next `out/`, Vite `dist/`, relative to the project). Usually omitted: the app is built as static pages automatically."),
        frozen: z.boolean().optional().describe("Leave the real site out (frozen frames only). By default the app is built as static pages so clients scroll and click the actual pages."),
        invite: z
          .array(z.string())
          .optional()
          .describe("Emails of people to invite (the client). Each gets an email with a link that signs them in and opens the design. Only invite addresses the user gave you."),
        access: z
          .enum(["invited", "password", "public"])
          .optional()
          .describe("Who can open the link: invited people (the default for new links on review sites with sign-in), a password (the user gives it to you), or anyone with the link. Existing links keep theirs unless this is set."),
        password: z.string().optional().describe("The link's password, with access \"password\"."),
      },
    },
    async ({ canvas, frames, title, live, frozen, invite, access, password }) => {
      try {
        const c = resolveCanvas(canvas);
        presence(c, "looking", "Preparing a share link");
        const { dir, manifest } = await createSnapshot(ws, shots, c, { frames });
        const preview = `http://localhost:${ws.config.port}/share/${encodeURIComponent(c)}/${manifest.id}/`;
        const notes = [
          manifest.external.length ? `While rendering, the app called ${manifest.external.join(", ")}: whatever it showed is in the snapshot.` : "",
          manifest.missing.length ? `${manifest.missing.length} asset(s) couldn't be fetched.` : "",
        ].filter(Boolean);
        const site = reviewSite();
        if (!site) return text([`✓ Snapshot ready (${manifest.frames.length} frames). No review site is set up, so this is a local preview: ${preview}`, "To get client links, the user runs `npx truecanvas share setup`.", ...notes].join("\n"));
        let liveSite: LiveSite | undefined = live ? (/^https?:\/\//.test(live) ? { url: live } : { dir: path.resolve(ws.config.root, live) }) : undefined;
        // the real site: the app built as static pages, when the review site hosts them
        let built: Awaited<ReturnType<typeof exportSite>> | null = null;
        if (!liveSite && !frozen && canExport(ws.config) && (await siteFeatures(site).catch((): string[] => [])).includes("live-files")) {
          presence(c, "looking", "Building the real site");
          try {
            built = await exportSite(ws.config);
            liveSite = { dir: built.dir };
          } catch (err) {
            notes.push(`The real site couldn't be built, so this version has frozen frames only: ${(err as Error).message}`);
          }
        }
        const published = await publishSnapshot(site, dir, manifest, { title, live: liveSite, access, password, invite: invite?.length ? parseEmails(invite) : undefined }).finally(() => built?.cleanup());
        const who =
          published.access === "invited" ? ", invited people only" : published.access === "public" ? ", anyone with the link" : published.password ? ", password protected" : "";
        return text(
          [
            `✓ Shared ${manifest.frames.length} frame(s): ${published.url}`,
            `Version ${published.versions} of this link${who}.`,
            published.live ? "The real site is included: clients scroll and click the actual pages." : "",
            ...published.invited.map((i) => (i.error ? `Couldn't email ${i.email}: ${i.error}` : `Invited ${i.email} (emailed a sign-in link).`)),
            published.access === "invited" && !published.invited.length ? "Only invited people and the studio can open it: share again with `invite` to invite the client." : "",
            ...notes,
          ]
            .filter(Boolean)
            .join("\n"),
        );
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "screenshot_frame",
    {
      title: "Screenshot frame",
      description: "PNG of a frame rendered by the real app. Use it to check your work.",
      inputSchema: {
        ...canvasArg,
        frame: z.string().describe("Frame name or id."),
        theme: z.enum(["light", "dark"]).optional().describe("Override for frames that inherit."),
        scale: z.number().min(0.5).max(2).optional().describe("Device pixel ratio, default 1."),
      },
      annotations: { readOnlyHint: true },
    },
    async ({ canvas, frame, theme, scale }) => {
      try {
        const c = resolveCanvas(canvas);
        const f = resolveFrame(ws.doc(c), frame);
        presence(c, "looking", "Taking a screenshot", [], f.frameName);
        const device = findDevice(f.device);
        const png = await shots.frame({ canvas: c, frame: f.frameName, width: f.width, height: f.height, theme: f.theme ?? theme ?? "light", scale, mobile: device ? device.kind !== "desktop" : false });
        return { content: [{ type: "image" as const, data: png.toString("base64"), mimeType: "image/png" }, { type: "text" as const, text: `Frame "${f.frameName}" ${f.width}×${f.height ?? "hug"}` }] };
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "focus",
    {
      title: "Show in editor",
      description: "Select and zoom to nodes or frames in the user's editor, to show them what you did.",
      inputSchema: { ...canvasArg, ids: z.array(z.string()).min(1) },
      annotations: { readOnlyHint: true },
    },
    async ({ canvas, ids }) => {
      try {
        const a = actor();
        const c = resolveCanvas(canvas);
        const doc = ws.doc(c);
        const layers = ids.map((id) => resolveRef(doc, id));
        presence(c, "looking", "Look here", layers);
        ws.emit({ type: "focus", canvas: c, ids: layers, actor: a.kind === "agent" ? a.name : "agent" });
        return text("✓ Shown in the editor.");
      } catch (e) {
        return fail(e);
      }
    },
  );

  server.registerTool(
    "undo",
    { title: "Undo", description: "Undo the last change on a canvas (yours or the user's). The user can redo it in the editor.", inputSchema: { ...canvasArg } },
    async ({ canvas }) => {
      try {
        return text(`✓ ${(await ws.undo(resolveCanvas(canvas), actor())).label}`);
      } catch (e) {
        return fail(e);
      }
    },
  );

  return server;
}

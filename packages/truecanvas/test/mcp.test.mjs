// The agent's tools, over a real MCP connection to a running server.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

let root, child, client;

before(async () => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "truecanvas-mcp-"));
  for (const d of ["canvas", "components", "app/about"]) fs.mkdirSync(path.join(root, d), { recursive: true });
  fs.writeFileSync(path.join(root, "package.json"), "{}");
  fs.writeFileSync(path.join(root, "tsconfig.json"), JSON.stringify({ compilerOptions: { jsx: "react-jsx", strict: true, paths: { "@/*": ["./*"] } } }));
  fs.writeFileSync(
    path.join(root, "components/button.tsx"),
    `export function Button({ variant = "primary", disabled, children }: { variant?: "primary" | "ghost"; disabled?: boolean; children?: React.ReactNode }) {\n  return <button data-variant={variant} disabled={disabled}>{children}</button>;\n}\n`,
  );
  fs.writeFileSync(path.join(root, "app/about/page.tsx"), `export default function About() {\n  return (\n    <main>\n      <h1>About</h1>\n      <p>Us</p>\n    </main>\n  );\n}\n`);
  fs.writeFileSync(path.join(root, "canvas/demo.canvas.tsx"), `"use client";\nimport { Canvas, Frame } from "truecanvas";\n\nexport default function Demo() {\n  return <Canvas></Canvas>;\n}\n`);
  fs.symlinkSync(fs.realpathSync(path.resolve("../../examples/playground/node_modules")), path.join(root, "node_modules"), "junction");
  const port = 4900 + Math.floor(Math.random() * 40);
  child = spawn(process.execPath, [path.resolve("dist/cli.js"), "dev", "--no-next", "--no-open", "--port", String(port)], { cwd: root, stdio: "ignore" });
  for (let i = 0; i < 100; i++) {
    if (await fetch(`http://127.0.0.1:${port}/api/state`).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  client = new Client({ name: "test", version: "1" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${port}/mcp`)));
});

after(async () => {
  await client?.close();
  child?.kill();
});

const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: { canvas: "demo", ...args } });
  return { text: r.content.map((c) => c.text ?? "").join(""), error: !!r.isError };
};
const ok = async (name, args) => {
  const r = await call(name, args);
  assert.equal(r.error, false, r.text);
  return r.text;
};
const tree = (frame) => ok("get_canvas", { frame });
/** The id on the first line that matches. */
const idOf = (text, re) => /\[([^\]\s]*\d+:\d+~[^\]]+)\]/.exec(text.split("\n").find((l) => re.test(l)) ?? "")?.[1] ?? assert.fail(`no ${re} in\n${text}`);
const fresh = async (name, jsx) => {
  await ok("create_frame", { name, width: 400, jsx });
  return tree(name);
};

test("the docs list exactly the tools there are", async () => {
  const names = (await client.listTools()).tools.map((t) => t.name).sort();
  const docs = fs.readFileSync("../../docs/agents.md", "utf8");
  const table = docs.slice(docs.indexOf("## Tools"), docs.indexOf("Layer ids"));
  assert.deepEqual([...table.matchAll(/`([a-z_]+)`/g)].map((m) => m[1]).sort(), names);
  assert.match(fs.readFileSync("../../README.md", "utf8"), new RegExp(`\\b${names.length} tools`));
});

test("an old id still means the layer it was read from, or fails", async () => {
  const t = await fresh("Old", `<div><Button>Save</Button><Button>Cancel</Button><p>Hello</p><i>Keep</i></div>`);
  await ok("delete_nodes", { ids: [idOf(t, /Cancel/)] });
  await ok("delete_nodes", { ids: [idOf(t, /Hello/)] }); // moved up a line
  const now = await tree("Old");
  assert.match(now, /Save/);
  assert.match(now, /Keep/);
  assert.doesNotMatch(now, /Cancel|Hello/);
  const gone = await call("set_props", { id: idOf(t, /Hello/), text: "x" });
  assert.ok(gone.error);
  assert.match(gone.text, /changed or was removed/);
  assert.ok((await call("delete_nodes", { ids: [idOf(t, /Save/).split("~")[0]] })).error, "a bare line:col is refused");
  assert.equal(await tree("Old"), now, "nothing else was touched");
});

test("calls sent together each reach their own layer", async () => {
  const t = await fresh("Together", `<div><b>one</b><b>two</b><b>three</b><b>four</b></div>`);
  await Promise.all([
    ok("delete_nodes", { ids: [idOf(t, /one/)] }),
    ok("insert_jsx", { parent: "Together", index: 0, jsx: "<header>\n<h1>Top</h1>\n</header>" }),
    ok("set_props", { id: idOf(t, /three/), text: "3" }),
    ok("delete_nodes", { ids: [idOf(t, /two/)] }),
    ok("set_props", { id: idOf(t, /four/), className: "font-bold" }),
  ]);
  const now = await tree("Together");
  assert.doesNotMatch(now, />one<|>two<|>three</);
  assert.match(now, /<b>3<\/b>/);
  assert.match(now, /<b className="font-bold">four<\/b>/);
});

test("identical layers are told apart by place, never guessed", async () => {
  const t = await fresh("Twins", `<div><i>x</i><i>x</i><i>x</i></div>`);
  const ids = t.split("\n").filter((l) => /<i>/.test(l)).map((l) => /\[(.*)\]/.exec(l)[1]);
  assert.equal(new Set(ids.map((i) => i.split("~")[1])).size, 3);
  // changing one leaves the others' ids good
  await Promise.all([ok("set_props", { id: ids[0], className: "a" }), ok("set_props", { id: ids[2], className: "c" })]);
  assert.match(await tree("Twins"), /className="a">x.*\n\s+<i>x.*\n\s+<i className="c">x/);
  const t2 = await fresh("Twins 2", `<div><u>x</u><u>x</u><u>x</u></div>`);
  const u = t2.split("\n").filter((l) => /<u>/.test(l)).map((l) => /\[(.*)\]/.exec(l)[1]);
  await ok("delete_nodes", { ids: [u[0]] });
  assert.ok((await call("set_props", { id: u[1], className: "b" })).error, "which twin is left is unknown");
});

test("set_props: one edit for props, classes and text, with values the types allow", async () => {
  const t = await fresh("Props", `<div><Button>Save</Button><Button /></div>`);
  const save = idOf(t, /Save/);
  const bad = await call("set_props", { id: save, props: { variant: "outline" } });
  assert.ok(bad.error);
  assert.match(bad.text, /"primary", "ghost"/);
  assert.ok((await call("set_props", { id: save, props: { disabled: "yes" } })).error);
  assert.match(await tree("Props"), /<Button>Save<\/Button>/, "a refused edit writes nothing");
  const done = await ok("set_props", { id: save, props: { variant: "ghost", disabled: true }, className: "mt-2", text: "Go" });
  assert.match(done, /<Button variant="ghost" disabled className="mt-2">Go<\/Button>/);
  assert.match(await ok("undo"), /Undid/);
  assert.match(await tree("Props"), /<Button>Save<\/Button>/, "one undo step");
  assert.match(await ok("set_props", { id: idOf(t, /<Button \/>/), props: { variant: "ghost" }, text: "New" }), /<Button variant="ghost">New<\/Button>/);
  assert.match(await ok("set_props", { id: save, props: { title: "Hi" } }), /doesn't declare title/);
  assert.match(await ok("insert_jsx", { parent: "Props", jsx: `<Button variant="outline">Odd</Button>` }), /Warning: variant="outline" is not valid/);
});

test("an edit answers with the layer it changed, not the whole frame", async () => {
  const t = await fresh("Big", `<div>${Array.from({ length: 40 }, (_, i) => `<p>row ${i}</p>`).join("")}</div>`);
  const out = await ok("set_props", { id: idOf(t, /row 7</), text: "seven" });
  assert.match(out, /seven/);
  assert.doesNotMatch(out, /row 8/);
  assert.ok(out.length < 200, out);
  // and the id it gives works
  await ok("set_props", { id: idOf(out, />seven</), text: "7" });
});

test("frames go by name, linked pages by their own ids", async () => {
  await fresh("Bye", `<p>bye</p>`);
  await ok("focus", { ids: ["Bye"] });
  await ok("delete_nodes", { ids: ["Bye"] });
  assert.ok((await call("get_canvas", { frame: "Bye" })).error);
  const page = await ok("import_page", { route: "/about", name: "About" });
  await ok("set_props", { id: idOf(page, /<h1>/), text: "About us" });
  await ok("delete_nodes", { ids: [idOf(page, /<p>/)] });
  const src = fs.readFileSync(path.join(root, "app/about/page.tsx"), "utf8");
  assert.match(src, /<h1>About us<\/h1>/);
  assert.doesNotMatch(src, /<p>/);
  await ok("explore_copy", { frame: "About", name: "About 2" });
  await ok("apply_to_page", { frame: "About 2" });
  assert.match(await ok("list_components", { query: "Button" }), /- variant\?: "primary" \| "ghost"/);
});

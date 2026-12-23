/*
 * Layer ids for agents. A plain id is line:col, so any edit above a layer
 * leaves an old id pointing at another one. Agents get `24:10~k3f9` instead:
 * the part after ~ is a fingerprint of the layer itself. Resolving looks for
 * that layer, not that position: a layer that only moved is still found, and
 * one that changed or disappeared is an error, never a neighbour.
 */
import { EditError } from "./edit.js";
import type { CanvasDoc, CanvasFrame, CanvasNode } from "./types.js";

function hash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36).padStart(4, "0").slice(-4);
}

interface Entry {
  id: string;
  shape: string;
  /** where it sits: only used to tell identical layers apart */
  place: string;
}

/** Fingerprints of every layer. Its own tag, props and text count, not its descendants. */
function entries(doc: CanvasDoc): Entry[] {
  const out = new Map<string, Entry>();
  const visit = (n: CanvasNode, place: string) => {
    const file = n.id.includes("#") ? n.id.slice(0, n.id.lastIndexOf("#")) : "";
    const text = n.children.filter((c) => c.kind === "text").map((c) => c.text);
    // a page linked in two frames gives the same ids twice: one layer
    if (!out.has(n.id)) out.set(n.id, { id: n.id, shape: hash(JSON.stringify([file, n.kind, n.name, n.props, n.spreads, n.text, text])), place });
    n.children.forEach((c, i) => visit(c, `${place}/${i}:${n.children.length}`));
  };
  for (const f of doc.frames) {
    out.set(f.id, { id: f.id, shape: hash(`frame ${f.frameName}`), place: "" });
    f.children.forEach((c, i) => visit(c, `${f.frameName}/${i}:${f.children.length}`));
  }
  return [...out.values()];
}

/** plain id → the id to show an agent */
export function agentIds(doc: CanvasDoc): (id: string) => string {
  const all = entries(doc);
  const count = new Map<string, number>();
  for (const e of all) count.set(e.shape, (count.get(e.shape) ?? 0) + 1);
  const map = new Map(all.map((e) => [e.id, `${e.id}~${e.shape}${count.get(e.shape)! > 1 ? `.${hash(e.place)}` : ""}`]));
  return (id) => map.get(id) ?? id;
}

/** An id from agentIds (or a frame's name) → the layer's id in the document as it is now. */
export function resolveRef(doc: CanvasDoc, ref: string): string {
  const named = doc.frames.find((f) => f.frameName === ref);
  if (named) return named.id;
  const m = /^(.*\d+:\d+)~([a-z0-9]{4})(?:\.([a-z0-9]{4}))?$/.exec(ref);
  if (!m) {
    if (/\d+:\d+$/.test(ref)) throw new EditError(`"${ref}" is not a full id. Use ids exactly as get_canvas prints them, like 24:10~k3f9.`);
    throw new EditError(`No layer or frame "${ref}". Frames: ${doc.frames.map((f) => `"${f.frameName}"`).join(", ") || "none"}.`);
  }
  const [, , shape, place] = m;
  const same = entries(doc).filter((e) => e.shape === shape && (!place || hash(e.place) === place));
  if (same.length === 1) return same[0].id;
  throw new EditError(
    same.length ? `${ref} now matches ${same.length} identical layers. Read the canvas again and pick one.` : `The layer ${ref} changed or was removed since you read it. Read the canvas again.`,
  );
}

export function resolveFrame(doc: CanvasDoc, ref: string): CanvasFrame {
  const id = resolveRef(doc, ref);
  const frame = doc.frames.find((f) => f.id === id);
  if (!frame) throw new EditError(`${ref} is a layer, not a frame.`);
  return frame;
}

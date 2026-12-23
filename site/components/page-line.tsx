"use client";

import { useEffect, useRef } from "react";
import { getButton, useButton } from "@/lib/shared-button";
import { LINE_EVENT } from "@/lib/use-reached";

/**
 * The coral line that carries one change through the whole page.
 *
 * Its route is measured from the real elements (anything with `data-line`), so
 * it stays connected at every width. Scrolling down draws it and scrolling up
 * takes it back. `data-on` is on an element while the line is there, and a
 * `line` event says it changed: that is what makes a button change colour or a
 * number roll, and what undoes it on the way up.
 */
const WAKE_EVENT = "line-wake";

/** Lets the line go on from an element that was holding it back. */
export function releaseLine(el: Element | null) {
  el?.setAttribute("data-go", "");
  window.dispatchEvent(new Event(WAKE_EVENT));
}

type Point = [x: number, y: number];
interface Segment {
  id: string;
  points: Point[];
  /** Starts once this segment is fully drawn */
  after?: string;
  /** Starts once this segment has been drawn down to `y` */
  branch?: { from: string; y: number };
  /** Waits until releaseLine() was called on this element */
  hold?: Element;
  startPort?: boolean;
  target?: Element;
}
interface Drawn extends Segment {
  path: SVGPathElement;
  ports: { start?: SVGCircleElement; end?: SVGCircleElement };
  length: number;
  /** The y reached at every STEP px of the path. It never goes back up. */
  depth: number[];
  drawn: number;
}

const STEP = 8;
const RADIUS = 20;
/** How far to scroll back before the line lets go, so a small movement never flickers */
const SLACK = 40;
const SVG = "http://www.w3.org/2000/svg";

/** An svg path through the points, with round corners. */
function route(points: Point[]) {
  const last = points.length - 1;
  let d = `M${points[0]}`;
  for (let i = 1; i < last; i++) {
    const [before, corner, after] = [points[i - 1], points[i], points[i + 1]];
    const lengthIn = Math.hypot(corner[0] - before[0], corner[1] - before[1]);
    const lengthOut = Math.hypot(after[0] - corner[0], after[1] - corner[1]);
    const r = Math.min(RADIUS, i === 1 ? lengthIn : lengthIn / 2, i === last - 1 ? lengthOut : lengthOut / 2);
    if (!r) continue;
    const toward = (p: Point, length: number): Point => [corner[0] + ((p[0] - corner[0]) * r) / length, corner[1] + ((p[1] - corner[1]) * r) / length];
    d += `L${toward(before, lengthIn)}Q${corner} ${toward(after, lengthOut)}`;
  }
  return `${d}L${points[last]}`;
}

function plan(root: HTMLElement): Segment[] {
  const origin = root.getBoundingClientRect();
  const find = (name: string) => {
    const el = root.querySelector(`[data-line="${name}"]`);
    const box = el?.getBoundingClientRect();
    if (!el || !box?.width) return null;
    const left = box.left - origin.left;
    const top = box.top - origin.top;
    return { el, left, right: left + box.width, top, y: top + box.height / 2, width: box.width, height: box.height };
  };

  const content = find("content");
  const mark = find("mark");
  if (!content || !mark) return [];
  const rail = content.left - Math.min(60, content.left / 2);
  const farRail = content.right + Math.min(60, (origin.width - content.right) / 2);
  // Where the thread starts in the logo: the line meets it at the thread's own angle.
  const entry: Point = [mark.left + mark.width * 0.2297, mark.top + mark.height * 0.2262];
  const ending: Point[] = [[rail, entry[1] - (entry[0] - rail)], entry];

  const segments: Segment[] = [];
  const hook = (name: string, trunk: string, extra?: Partial<Segment>) => {
    const to = find(name);
    if (to) segments.push({ id: name, points: [[rail, to.y - RADIUS], [rail, to.y], [to.left, to.y]], branch: { from: trunk, y: to.y - RADIUS }, target: to.el, ...extra });
  };
  const link = (from: string, to: string, gap = 0, id = to) => {
    const [a, b] = [find(from), find(to)];
    if (a && b) segments.push({ id, points: [[a.right, a.y], [b.left - gap, a.y]], after: from, startPort: true, target: b.el });
  };

  const row = find("row");
  if (window.matchMedia("(min-width: 1200px)").matches) {
    const [out, agent, phone, dark, client, diff] = ["out", "agent", "phone", "dark", "client-section", "diff"].map(find);
    if (!out || !agent || !row || !phone || !dark || !client) return [];
    const firstTurn = agent.top + 34;
    const secondTurn = client.top - 14;
    const middle = row.right + Math.min(53, (phone.left - row.right) / 2);
    segments.push(
      { id: "row", points: [[out.left, out.top], [out.left, firstTurn], [rail, firstTurn], [rail, row.y], [row.left, row.y]], target: row.el },
      { id: "phone", points: [[row.right, row.y], [middle, row.y], [middle, phone.y], [phone.left, phone.y]], after: "row", hold: row.el, startPort: true, target: phone.el },
    );
    link("phone", "dark");
    segments.push({ id: "trunk", points: [[dark.right, dark.y], [farRail, dark.y], [farRail, secondTurn], [rail, secondTurn], ...ending], after: "dark", startPort: true, target: mark.el });
    if (diff) segments.push({ id: "diff", points: [[farRail, diff.y - RADIUS], [farRail, diff.y], [diff.right, diff.y]], branch: { from: "trunk", y: diff.y - RADIUS }, target: diff.el });
  } else {
    const code = find("code");
    if (!code) return [];
    segments.push({ id: "trunk", points: [[code.left, code.y], [rail, code.y], ...ending], target: mark.el });
    hook("small-phone", "trunk");
    link("small-phone", "small-french");
    hook("small-laptop", "trunk");
    hook("row", "trunk");
    hook("phone", "trunk", { hold: row?.el });
    link("phone", "dark");
    hook("diff", "trunk");
  }

  hook("client", "trunk");
  hook("npm", "trunk");
  hook("claude", "trunk");
  link("claude", "cursor");
  link("cursor", "codex");
  if (window.matchMedia("(min-width: 1200px)").matches) {
    link("npm", "downloads", 20);
    link("codex", "tools", 20);
  }
  hook("canvas", "trunk");
  hook("command", "trunk");
  return segments;
}

export function PageLine() {
  const ref = useRef<SVGSVGElement>(null);
  const { settled } = useButton();

  useEffect(() => {
    if (settled) window.dispatchEvent(new Event(WAKE_EVENT));
  }, [settled]);

  useEffect(() => {
    const svg = ref.current;
    const root = svg?.parentElement;
    if (!svg || !root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let segments: Drawn[] = [];
    let frame = 0;
    let lastTime = 0;

    const port = (at: Point) => {
      const circle = document.createElementNS(SVG, "circle");
      circle.setAttribute("cx", String(at[0]));
      circle.setAttribute("cy", String(at[1]));
      circle.setAttribute("r", "4.5");
      circle.setAttribute("class", "port");
      return circle;
    };

    const paint = (s: Drawn) => {
      s.path.style.strokeDashoffset = String(s.length - s.drawn);
      s.path.style.visibility = s.drawn > 0 ? "visible" : "hidden";
      s.ports.start?.toggleAttribute("data-on", s.drawn > 0);
      s.ports.end?.toggleAttribute("data-on", s.drawn >= s.length);
    };

    const build = () => {
      const progress = new Map(segments.map((s) => [s.id, s.drawn / s.length]));
      svg.replaceChildren();
      segments = plan(root).map((segment) => {
        const path = document.createElementNS(SVG, "path");
        path.setAttribute("d", route(segment.points));
        svg.append(path);
        const length = path.getTotalLength();
        const depth: number[] = [];
        for (let at = 0; at < length; at += STEP) depth.push(path.getPointAtLength(at).y);
        depth.push(segment.points[segment.points.length - 1][1]);
        path.style.strokeDasharray = `${length} ${length + 10}`;
        const start = segment.startPort ? port(segment.points[0]) : undefined;
        const end = port(segment.points[segment.points.length - 1]);
        const done = progress.get(segment.id) ?? 0;
        return { ...segment, path, ports: { start, end }, length, depth, drawn: done >= 1 ? length : done * length };
      });
      // Ports sit above every line.
      for (const s of segments) {
        if (s.ports.start) svg.append(s.ports.start);
        if (s.ports.end) svg.append(s.ports.end);
        paint(s);
      }
      wake();
    };

    const open = (s: Segment) => {
      if (s.hold && !s.hold.hasAttribute("data-go")) return false;
      const parent = segments.find((other) => other.id === (s.after ?? s.branch?.from));
      if (!parent) return true;
      if (s.branch) return parent.drawn > 0 && parent.depth[Math.floor(parent.drawn / STEP)] >= s.branch.y;
      return parent.drawn >= parent.length;
    };

    /** How much of a segment lies above `tip`. */
    const above = (s: Drawn, tip: number) => {
      const steps = s.depth.findIndex((y) => y > tip);
      return steps < 0 ? s.length : Math.max(0, steps - 1) * STEP;
    };

    /** A segment cannot be taken back past the ones that still hang from it. */
    const held = (s: Drawn) => {
      let least = 0;
      for (const child of segments) {
        if (child.drawn <= 0) continue;
        if (child.after === s.id) return s.length;
        if (child.branch?.from === s.id) {
          const y = child.branch.y;
          least = Math.max(least, Math.min(s.length, (s.depth.findIndex((at) => at >= y) + 1) * STEP));
        }
      }
      return least;
    };

    const draw = (time: number) => {
      const elapsed = Math.min(time - lastTime, 48);
      lastTime = time;
      frame = 0;
      if (!getButton().settled) return;
      const view = window.innerHeight;
      // The end of the line sits low in the footer, so the tip runs ahead over the last stretch.
      const left = document.documentElement.scrollHeight - window.scrollY - view;
      const ahead = 0.28 * Math.max(0, 1 - left / (view * 0.6));
      const tip = left <= 2 ? Infinity : view * (0.72 + ahead) - root.getBoundingClientRect().top;
      let moving = false;
      for (const s of segments) {
        const canGo = open(s);
        const forward = canGo ? above(s, tip) : 0;
        let goal = s.drawn;
        if (s.drawn < forward) goal = forward;
        else if (!reduced.matches) goal = Math.min(s.drawn, Math.max(held(s), canGo ? above(s, tip + SLACK) : 0));
        const way = goal - s.drawn;
        if (!way) continue;
        moving = true;
        const wasThere = s.drawn >= s.length;
        // Follows the scroll closely, and still visibly runs along the horizontal parts.
        const distance = Math.abs(way);
        const step = Math.min(distance, Math.max(elapsed * 1.1, distance * elapsed * 0.006));
        s.drawn = reduced.matches || step === distance ? goal : s.drawn + Math.sign(way) * step;
        paint(s);
        const isThere = s.drawn >= s.length;
        if (s.target && isThere !== wasThere) {
          s.target.toggleAttribute("data-on", isThere);
          s.target.dispatchEvent(new Event(LINE_EVENT));
        }
      }
      if (moving) frame = requestAnimationFrame(draw);
    };

    const wake = () => {
      if (frame) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(build);
    observer.observe(root);
    root.querySelectorAll(".figure").forEach((figure) => observer.observe(figure)); // a live number can change width
    void document.fonts?.ready.then(() => svg.isConnected && build());
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener(WAKE_EVENT, wake);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener(WAKE_EVENT, wake);
      svg.replaceChildren();
    };
  }, []);

  return <svg ref={ref} aria-hidden className="page-line pointer-events-none absolute inset-0 z-10 size-full overflow-visible" />;
}

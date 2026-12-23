import { DurableObject } from "cloudflare:workers";
import type { ReviewEnv } from "./env";

/*
 * A link's room: one Durable Object per link, holding everyone looking at it
 * through WebSockets (hibernation API, so an idle room costs nothing).
 *
 * - Presence: each participant has a name, a kind and a color; cursors are
 *   broadcast in canvas coordinates.
 * - Comments: the Worker tells the room when a link's comments change; the
 *   room tells everyone, so viewers update right away.
 *
 * Only the Worker reaches the room: it checks access first and says who is
 * joining in the x-tc-who header.
 */

export interface Person {
  id: string;
  name: string;
  kind: "client" | "studio";
  color: string;
}

/** A participant's cursor is relayed at most this often. */
const CURSOR_EVERY = 45;
const MAX_TEXT = 4096;

const COLORS = ["#ea6a3c", "#3b82f6", "#16a34a", "#9333ea", "#db2777", "#0891b2", "#ca8a04", "#4f46e5", "#dc2626", "#059669"];

export class Room extends DurableObject<ReviewEnv> {
  private lastCursor = new WeakMap<WebSocket, number>();

  constructor(ctx: DurableObjectState, env: ReviewEnv) {
    super(ctx, env);
    // keep-alives get their answer without waking the room
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/join") return this.join(req);
    if (url.pathname === "/notify" && req.method === "POST") {
      const event = (await req.json().catch(() => null)) as { t?: string } | null;
      if (event?.t) this.broadcast(event);
      return new Response("ok");
    }
    if (url.pathname === "/state") return Response.json({ people: this.people() });
    return new Response("Not found", { status: 404 });
  }

  // ---------- participants ----------

  private join(req: Request): Response {
    if (req.headers.get("upgrade")?.toLowerCase() !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
    let who: { name?: string; kind?: string };
    try {
      who = JSON.parse(req.headers.get("x-tc-who") ?? "{}");
    } catch {
      return new Response("Bad request", { status: 400 });
    }
    const id = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
    const person: Person = { id, name: String(who.name || "Guest").slice(0, 60), kind: who.kind === "studio" ? "studio" : "client", color: colorOf(id) };
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, ["p"]);
    server.serializeAttachment(person);
    server.send(JSON.stringify({ t: "hello", you: person, people: this.people() }));
    this.broadcast({ t: "join", person }, server);
    return new Response(null, { status: 101, webSocket: client });
  }

  private people(): Person[] {
    const out: Person[] = [];
    for (const ws of this.ctx.getWebSockets("p")) {
      if (ws.readyState !== WebSocket.OPEN) continue;
      const a = ws.deserializeAttachment() as Person | null;
      if (a) out.push({ id: a.id, name: a.name, kind: a.kind, color: a.color });
    }
    return out;
  }

  private broadcast(event: unknown, except?: WebSocket) {
    const data = JSON.stringify(event);
    for (const ws of this.ctx.getWebSockets("p")) {
      if (ws === except) continue;
      try {
        ws.send(data);
      } catch {
        // closing: its close handler tidies up
      }
    }
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    const a = ws.deserializeAttachment() as Person | null;
    if (!a || typeof message !== "string") return;
    if (message.length > MAX_TEXT) return;
    let msg: { t?: string; x?: unknown; y?: unknown };
    try {
      msg = JSON.parse(message);
    } catch {
      return;
    }
    if (msg.t === "cursor") {
      const now = Date.now();
      if (now - (this.lastCursor.get(ws) ?? 0) < CURSOR_EVERY) return;
      this.lastCursor.set(ws, now);
      const on = typeof msg.x === "number" && typeof msg.y === "number" && Number.isFinite(msg.x) && Number.isFinite(msg.y);
      this.broadcast({ t: "cursor", id: a.id, x: on ? Math.round(msg.x as number) : null, y: on ? Math.round(msg.y as number) : null }, ws);
    }
  }

  async webSocketClose(ws: WebSocket, code: number, reason: string): Promise<void> {
    this.closed(ws, code, reason);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.closed(ws, 1011, "error");
  }

  private closed(ws: WebSocket, code: number, reason: string) {
    const a = ws.deserializeAttachment() as Person | null;
    safeClose(ws, code === 1005 || code === 1006 ? 1000 : code, reason);
    if (a) this.broadcast({ t: "leave", id: a.id }, ws);
  }
}

function colorOf(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

/** Close codes a socket may be closed with (1005, 1006 and 1015 are reserved). */
const validCode = (code: number) => (code === 1000 || (code >= 3000 && code <= 4999) ? code : 1000);

function safeClose(ws: WebSocket, code: number, reason: string) {
  try {
    ws.close(validCode(code), reason);
  } catch {
    // already closed
  }
}

import type { ReviewEnv } from "./env";

/** The link's room (room.ts): one Durable Object per link. */
const room = (env: ReviewEnv, slug: string) => env.ROOM.get(env.ROOM.idFromName(slug));

/** Someone joins the room, once the Worker has checked they may. */
export function joinRoom(env: ReviewEnv, slug: string, who: { name: string; kind: "client" | "studio" }): Promise<Response> {
  return room(env, slug).fetch("https://room/join", { headers: { upgrade: "websocket", "x-tc-who": JSON.stringify(who) } });
}

/** Tell everyone in the room (the link's comments changed, say). Best effort: the poll catches up. */
export async function notifyRoom(env: ReviewEnv, slug: string, event: { t: string; [k: string]: unknown }): Promise<void> {
  try {
    await room(env, slug).fetch("https://room/notify", { method: "POST", body: JSON.stringify(event) });
  } catch (err) {
    console.error("room notify", err);
  }
}

export async function roomState(env: ReviewEnv, slug: string): Promise<unknown> {
  return (await room(env, slug).fetch("https://room/state")).json();
}

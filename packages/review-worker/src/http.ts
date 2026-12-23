import type { ReviewEnv } from "./env";

/** Review links are private: never indexed, whatever the response. */
const NOINDEX = { "x-robots-tag": "noindex, nofollow" };

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "cache-control": "no-store", ...NOINDEX } });

export const notFound = () => new Response("Not found", { status: 404, headers: { "content-type": "text/plain", ...NOINDEX } });

export function brand(env: ReviewEnv) {
  return { name: env.BRAND_NAME || "Design review", logo: env.BRAND_LOGO || null };
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** The studio's pages (links, members): who's signed in and where they are. */
export interface AppNav {
  email: string;
  active: "links" | "members";
}

const ICON = {
  lock: '<path d="M12 14.5V17.5M13 14.5C13 15.0523 12.5523 15.5 12 15.5C11.4477 15.5 11 15.0523 11 14.5C11 13.9477 11.4477 13.5 12 13.5C12.5523 13.5 13 13.9477 13 14.5Z"/><path d="M16.5 9V6.5C16.5 4.01472 14.4853 2 12 2C9.51471 2 7.49999 4.01472 7.49999 6.5V9"/><path d="M4.2678 18.8447C4.49268 20.515 5.87612 21.8235 7.55965 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.8789 17.7547 20 16.6376 20 15.5C20 14.3624 19.8789 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55965 9.09909C5.87612 9.17649 4.49268 10.485 4.2678 12.1553C4.12104 13.2453 3.99999 14.3624 3.99999 15.5C3.99999 16.6376 4.12104 17.7547 4.2678 18.8447Z"/>',
  users: '<path d="M18.4995 20.5C18.2663 17.5685 15.8417 15.2477 12.808 15.0521L11.9995 15C11.7107 15.0076 11.4416 15.0178 11.1877 15.0298C8.18075 15.1723 5.7304 17.5974 5.49951 20.5"/><path d="M15.2495 9.25C15.2495 11.0449 13.7944 12.5 11.9995 12.5C10.2046 12.5 8.74952 11.0449 8.74952 9.25C8.74952 7.45507 10.2046 6 11.9995 6C13.7944 6 15.2495 7.45507 15.2495 9.25Z"/><path d="M5.50249 8.5C5.17908 7.99485 4.99158 7.39432 4.99158 6.75C4.99158 4.95507 6.44665 3.5 8.24157 3.5C8.68752 3.5 9.1125 3.58982 9.49939 3.75235"/><path d="M18.4963 8.5C18.8197 7.99485 19.0072 7.39432 19.0072 6.75C19.0072 4.95507 17.5521 3.5 15.7572 3.5C15.3113 3.5 14.8863 3.58982 14.4994 3.75235"/><path d="M22.0007 17.9996C21.8208 15.7374 19.9995 13.5 17.9995 13"/><path d="M1.99927 17.9996C2.17923 15.7374 4.00049 13.5 6.00049 13"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M8 12C8 18 12 22 12 22C12 22 16 18 16 12C16 6 12 2 12 2C12 2 8 6 8 12Z"/><path d="M21 15H3"/><path d="M21 9H3"/>',
  message: '<path d="M12 21.5C17.2467 21.5 21.5 17.2467 21.5 12C21.5 6.75329 17.2467 2.5 12 2.5C6.75329 2.5 2.5 6.75329 2.5 12C2.5 13.3377 2.66372 14.5604 3.1189 15.6954C3.81756 17.4374 3.68195 18.9241 2.5 20.5C3.86146 21.1644 5.86811 21.1419 7 20.0725C8.45323 20.9748 10.1636 21.5 12 21.5Z"/><path d="M12.2 12.0002H12M7.69961 11.9999H7.49961M16.6996 11.9999H16.4996M12.4 12.0002C12.4 12.2212 12.2209 12.4002 12 12.4002C11.7791 12.4002 11.6 12.2212 11.6 12.0002C11.6 11.7793 11.7791 11.6002 12 11.6002C12.2209 11.6002 12.4 11.7793 12.4 12.0002ZM7.89961 11.9999C7.89961 12.2208 7.72052 12.3999 7.49961 12.3999C7.2787 12.3999 7.09961 12.2208 7.09961 11.9999C7.09961 11.7789 7.2787 11.5999 7.49961 11.5999C7.72052 11.5999 7.89961 11.7789 7.89961 11.9999ZM16.8996 11.9999C16.8996 12.2208 16.7205 12.3999 16.4996 12.3999C16.2787 12.3999 16.0996 12.2208 16.0996 11.9999C16.0996 11.7789 16.2787 11.5999 16.4996 11.5999C16.7205 11.5999 16.8996 11.7789 16.8996 11.9999Z"/>',
  copy: '<path d="M7.5 14.5C7.5 11.2002 7.5 9.55025 8.52513 8.52513C9.55025 7.5 11.2002 7.5 14.5 7.5C17.7998 7.5 19.4497 7.5 20.4749 8.52513C21.5 9.55025 21.5 11.2002 21.5 14.5C21.5 17.7998 21.5 19.4497 20.4749 20.4749C19.4497 21.5 17.7998 21.5 14.5 21.5C11.2002 21.5 9.55025 21.5 8.52513 20.4749C7.5 19.4497 7.5 17.7998 7.5 14.5Z"/><path d="M7.5 16.5C6.10355 16.5 5.40533 16.5 4.84402 16.3036C3.83866 15.9518 3.0482 15.1613 2.69641 14.156C2.5 13.5947 2.5 12.8964 2.5 11.5V9.5C2.5 6.20017 2.5 4.55025 3.52513 3.52513C4.55025 2.5 6.20017 2.5 9.5 2.5H11.5C12.8964 2.5 13.5947 2.5 14.156 2.69641C15.1613 3.0482 15.9518 3.83866 16.3036 4.84402C16.5 5.40533 16.5 6.10355 16.5 7.5"/>',
  check: '<path d="M5 14L8.5 17.5L19 6.5"/>',
  search: '<path d="M17 17L21 21"/><path d="M19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19C15.4183 19 19 15.4183 19 11Z"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 8V12L14 14"/>',
} as const;

/** A small inline icon (Hugeicons, drawn inline: these pages load no scripts for them). */
export const icon = (name: keyof typeof ICON, size = 14) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

const STYLE = `
:root { --bg:#f3f2ef; --dot:rgba(0,0,0,.075); --card:#fff; --raised:#fbfaf8; --text:#1c1b19; --muted:#77756f; --faint:#a3a19b; --line:rgba(0,0,0,.08); --line-strong:rgba(0,0,0,.14);
  --accent:#ea6a3c; --accent-soft:rgba(234,106,60,.12); --accent-text:#c2410c; --field:#f3f2ef;
  --shadow:0 1px 2px rgba(0,0,0,.05), 0 8px 24px -12px rgba(0,0,0,.12); --frame-shadow:0 1px 2px rgba(0,0,0,.08), 0 10px 28px -10px rgba(0,0,0,.25);
  --ease:cubic-bezier(.23,1,.32,1); color-scheme: light; }
@media (prefers-color-scheme: dark) { :root { --bg:#151514; --dot:rgba(255,255,255,.06); --card:#1e1e1c; --raised:#232321; --text:#ecebe8; --muted:#9a9892; --faint:#6f6d68; --line:rgba(255,255,255,.09); --line-strong:rgba(255,255,255,.16);
  --accent-soft:rgba(234,106,60,.2); --accent-text:#f59e72; --field:#2a2a28; --shadow:0 1px 2px rgba(0,0,0,.4), 0 10px 30px -12px rgba(0,0,0,.6); --frame-shadow:0 1px 2px rgba(0,0,0,.4), 0 12px 32px -10px rgba(0,0,0,.7); color-scheme: dark; } }
* { box-sizing: border-box; }
html { background:var(--bg); }
body { margin:0; min-height:100dvh; color:var(--text); font:14px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; -webkit-font-smoothing:antialiased;
  background:var(--bg) radial-gradient(var(--dot) 1px, transparent 1px) 0 0/22px 22px; }
a { color:inherit; }
input:focus-visible, button:focus-visible, a:focus-visible { outline:2px solid #3b82f6; outline-offset:2px; }
.brand { display:flex; align-items:center; gap:10px; font-weight:600; letter-spacing:-.01em; text-decoration:none; }
.brand img { height:24px; width:auto; display:block; }
.brand .mark { width:24px; height:24px; border-radius:7px; background:var(--text); color:var(--bg); display:grid; place-items:center; font-size:12px; font-weight:700; }
h1 { font-size:20px; line-height:1.25; margin:0 0 6px; letter-spacing:-.015em; font-weight:620; }
p, label { color:var(--muted); margin:0; display:block; }
form { display:flex; flex-direction:column; gap:12px; margin:0; }
input { font:inherit; font-size:15px; padding:10px 12px; border-radius:10px; border:1px solid var(--line-strong); background:var(--card); color:inherit; transition:border-color .15s ease, box-shadow .15s ease; }
input:focus { outline:none; border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-soft); }
input::placeholder { color:var(--faint); }
button, .button { font:inherit; font-weight:560; padding:10px 14px; border-radius:10px; border:0; background:var(--text); color:var(--bg); cursor:pointer; text-decoration:none;
  display:inline-flex; align-items:center; justify-content:center; gap:7px; transition:transform .12s var(--ease), opacity .15s ease, background-color .15s ease; }
button:hover, .button:hover { opacity:.9; }
button:active, .button:active { transform:scale(.97); }
.err { color:#dc2626; font-size:13.5px; }
.stack { display:flex; flex-direction:column; gap:14px; }
.alt { margin-top:18px; font-size:13.5px; color:var(--muted); }
.alt form { display:inline; }
.link-btn { background:none; color:var(--muted); padding:0; font-weight:450; text-decoration:underline; text-underline-offset:2px; border-radius:4px; }
.link-btn:hover { color:var(--text); opacity:1; }
.dev { font-size:13px; word-break:break-all; padding:10px 12px; border-radius:10px; border:1px dashed var(--line-strong); }
.inline { flex-direction:row; }
.inline input { flex:1; min-width:0; }
.made { color:var(--faint); font-size:12px; text-decoration:none; }
.made:hover { color:var(--muted); }

/* a single card: sign-in, password, messages */
.solo { min-height:100dvh; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:22px; padding:24px 16px; }
.solo .brand { font-size:15px; }
.solo .brand img, .solo .brand .mark { height:30px; width:auto; min-width:30px; border-radius:8px; }
.solo main { width:100%; max-width:400px; background:var(--card); border:1px solid var(--line); border-radius:16px; padding:28px; box-shadow:var(--shadow); animation:rise .35s var(--ease) both; }
.solo main > p:first-of-type, .solo main > div > p:first-child, .solo main label:first-child { margin-bottom:4px; }
@keyframes rise { from { opacity:0; transform:translateY(6px); } }

/* the studio's pages */
.top { position:sticky; top:0; z-index:5; display:flex; align-items:center; gap:18px; height:56px; padding:0 max(16px, calc((100vw - 1128px) / 2));
  background:color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); border-bottom:1px solid var(--line); }
.tabs { display:flex; gap:2px; }
.tabs a { padding:6px 10px; border-radius:8px; text-decoration:none; color:var(--muted); font-weight:500; transition:background-color .15s ease, color .15s ease; }
.tabs a:hover { color:var(--text); background:var(--line); }
.tabs a[aria-current="page"] { color:var(--text); background:var(--card); box-shadow:0 0 0 1px var(--line), 0 1px 2px rgba(0,0,0,.04); }
.me { margin-left:auto; display:flex; align-items:center; gap:10px; color:var(--muted); font-size:13px; min-width:0; }
.me .who { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.avatar { flex:none; width:26px; height:26px; border-radius:50%; display:grid; place-items:center; background:var(--accent); color:#fff; font-size:11.5px; font-weight:650; }
.me form { display:inline; }
.wrap { max-width:1160px; margin:0 auto; padding:28px 16px 64px; }
.head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:20px; }
.head h1 { font-size:24px; margin:0; display:flex; align-items:baseline; gap:10px; }
.head h1 .n { font-size:14px; font-weight:500; color:var(--faint); font-variant-numeric:tabular-nums; }
.head p { margin-top:4px; max-width:560px; }
.search { position:relative; width:min(280px, 100%); }
.search svg { position:absolute; left:11px; top:50%; transform:translateY(-50%); color:var(--faint); }
.search input { width:100%; padding:8px 12px 8px 33px; font-size:14px; border-color:var(--line); }
.grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(260px, 1fr)); gap:16px; }
.card { position:relative; display:flex; flex-direction:column; background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; text-decoration:none;
  transition:transform .2s var(--ease), box-shadow .2s var(--ease), border-color .2s ease; }
.card:hover { transform:translateY(-2px); box-shadow:var(--shadow); border-color:var(--line-strong); }
/* the whole card opens the link; buttons and the invite form sit above it */
.title::after { content:""; position:absolute; inset:0; border-radius:14px; }
.title { text-decoration:none; color:inherit; }
.card:hover .title { text-decoration:underline; text-underline-offset:3px; text-decoration-color:var(--line-strong); }
.copy, .invite { position:relative; z-index:1; }
.invite { margin-top:10px; }
.invite summary { list-style:none; display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 10px; border-radius:8px; font-size:12.5px; font-weight:540; color:var(--text);
  box-shadow:inset 0 0 0 1px var(--line-strong); cursor:pointer; user-select:none; transition:background-color .15s ease; }
.invite summary::-webkit-details-marker { display:none; }
.invite summary:hover, .invite[open] summary { background:var(--field); }
.invite form { flex-direction:row; gap:6px; margin-top:8px; }
.invite input { flex:1; min-width:0; font-size:13.5px; padding:7px 10px; }
.invite button { padding:7px 12px; font-size:13px; }
.invite .hint { font-size:12px; margin-top:6px; }
.notice { display:flex; align-items:center; gap:8px; margin-bottom:18px; padding:10px 14px; border-radius:12px; background:var(--card); border:1px solid var(--line); box-shadow:var(--shadow); animation:rise .35s var(--ease) both; }
.notice svg { color:#16a34a; flex:none; }
.card.revoked { opacity:.6; }
.thumb { position:relative; aspect-ratio:16/10; overflow:hidden; border-bottom:1px solid var(--line);
  background:var(--raised) radial-gradient(var(--dot) 1px, transparent 1px) 0 0/14px 14px; }
.thumb img { position:absolute; left:50%; top:16%; width:72%; transform:translateX(-50%); border-radius:3px; box-shadow:var(--frame-shadow); background:#fff;
  transition:transform .35s var(--ease); }
.card:hover .thumb img { transform:translateX(-50%) translateY(-3%); }
.thumb .none { position:absolute; inset:0; display:grid; place-items:center; color:var(--faint); font-size:13px; }
.copy { position:absolute !important; top:10px; right:10px; padding:0; width:30px; height:30px; border-radius:8px; background:var(--card); color:var(--text); box-shadow:0 0 0 1px var(--line), 0 2px 6px rgba(0,0,0,.08);
  opacity:0; transform:translateY(-2px); transition:opacity .15s ease, transform .2s var(--ease); }
.card:hover .copy, .copy:focus-visible { opacity:1; transform:none; }
.copy.done { color:#16a34a; opacity:1; }
.body { padding:12px 14px 14px; display:flex; flex-direction:column; gap:3px; min-width:0; }
.title { font-weight:600; letter-spacing:-.005em; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.sub { color:var(--muted); font-size:12.5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.chips { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
.chip { display:inline-flex; align-items:center; gap:5px; height:22px; padding:0 8px; border-radius:999px; font-size:12px; color:var(--muted); background:var(--field); white-space:nowrap; max-width:100%; overflow:hidden; text-overflow:ellipsis; }
.chip.hot { background:var(--accent-soft); color:var(--accent-text); font-weight:560; }
.chip.off { background:transparent; box-shadow:inset 0 0 0 1px var(--line-strong); }
.empty { display:grid; place-items:center; text-align:center; gap:6px; padding:64px 16px; border:1px dashed var(--line-strong); border-radius:16px; background:color-mix(in srgb, var(--card) 60%, transparent); }
.empty b { color:var(--text); font-weight:600; }
.empty code, .head code { font:12.5px ui-monospace, SFMono-Regular, Menlo, monospace; background:var(--field); padding:2px 6px; border-radius:6px; color:var(--text); }
.panel { background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; }
.panel-add { padding:14px; border-bottom:1px solid var(--line); background:var(--raised); }
.panel-add .inline button { flex:none; }
.rows { list-style:none; margin:0; padding:0; }
.rows li { display:flex; align-items:center; gap:12px; padding:12px 14px; border-bottom:1px solid var(--line); }
.rows li:last-child { border-bottom:0; }
.rows .grow { flex:1; min-width:0; display:flex; flex-direction:column; }
.rows .grow > span:first-child { font-weight:540; overflow:hidden; text-overflow:ellipsis; }
.ghost { background:transparent; color:var(--muted); padding:6px 10px; font-weight:500; }
.ghost:hover { background:var(--line); color:#dc2626; opacity:1; }
.hidden { display:none !important; }
@media (max-width: 640px) {
  .top { gap:10px; }
  .top .brand > span:last-child { display:none; }
  .me .who { display:none; }
  .head h1 { font-size:21px; }
  .search { width:100%; }
  .grid { grid-template-columns:1fr; }
  .copy { opacity:1; transform:none; }
}
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation:none !important; transition:none !important; } }
`;

const brandHtml = (env: ReviewEnv, href?: string) => {
  const b = brand(env);
  const inner = `${b.logo ? `<img alt="" src="${esc(b.logo)}">` : `<span class="mark">${esc(b.name.slice(0, 1).toUpperCase())}</span>`}<span>${esc(b.name)}</span>`;
  return href ? `<a class="brand" href="${href}">${inner}</a>` : `<div class="brand">${inner}</div>`;
};

/**
 * A branded page. On its own, a centered card (errors, the password and
 * sign-in forms, the live site's gate). With `app`, the studio's pages
 * (links, members): a top bar and a wide area. `body` is HTML when it starts
 * with a tag, plain text otherwise.
 */
export function page(env: ReviewEnv, title: string, body: string, status = 200, headers: HeadersInit = {}, opts: { app?: AppNav; head?: string } = {}) {
  const b = brand(env);
  const content = body.startsWith("<") ? body : `<p>${body}</p>`;
  const signOut = (next: string) =>
    `<form method="post" action="/signout"><input type="hidden" name="next" value="${esc(next)}"><button class="link-btn" type="submit">Sign out</button></form>`;
  const main = opts.app
    ? `<header class="top">${brandHtml(env, "/links")}<nav class="tabs"><a href="/links"${opts.app.active === "links" ? ' aria-current="page"' : ""}>Links</a><a href="/members"${opts.app.active === "members" ? ' aria-current="page"' : ""}>Members</a></nav>
<div class="me"><span class="avatar" aria-hidden="true">${esc(opts.app.email.slice(0, 1).toUpperCase())}</span><span class="who">${esc(opts.app.email)}</span>${signOut("/signin")}</div></header>
<div class="wrap">${content}</div>`
    : `<div class="solo">${brandHtml(env)}<main><h1>${title}</h1>${content}</main><a class="made" href="https://truecanvas.dev" target="_blank" rel="noopener">Made with Truecanvas</a></div>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">${b.logo ? `<link rel="icon" href="${esc(b.logo)}">` : ""}<title>${title} · ${esc(b.name)}</title>
<style>${STYLE}</style>${opts.head ?? ""}</head><body>${main}</body></html>`;
  const h = new Headers(headers);
  h.set("content-type", "text/html; charset=utf-8");
  h.set("cache-control", "no-store");
  h.set("x-robots-tag", NOINDEX["x-robots-tag"]);
  return new Response(html, { status, headers: h });
}

/** State-changing forms only count when they come from this site. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  return !!origin && origin === new URL(req.url).origin;
}

/** A path on this site to come back to after signing in (never another site). */
export function safeNext(next: string | null | undefined, fallback = "/links"): string {
  return next && /^\/(?![/\\])[^\s]*$/.test(next) ? next : fallback;
}

/** The studio's own home: nothing to browse, every design has its private link. */
export function home(env: ReviewEnv) {
  const b = brand(env);
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${esc(b.name)}</title>${b.logo ? `<link rel="icon" href="${esc(b.logo)}">` : ""}</head>
<body style="margin:0;min-height:100dvh;display:grid;place-items:center;padding:16px;background:#f3f2ef;color:#1c1b19;font-family:ui-sans-serif,system-ui,sans-serif"><div style="display:flex;align-items:center;gap:10px;font-weight:600">${b.logo ? `<img alt="" src="${esc(b.logo)}" style="height:24px">` : ""}<span>${esc(b.name)}</span></div></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", ...NOINDEX } });
}

/** Cookies sent with the request. */
export function cookie(req: Request, name: string): string | null {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

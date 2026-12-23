/**
 * Answers /numbers.json with what npm says today. Every other address is a
 * plain file and never gets here (`run_worker_first` in wrangler.jsonc).
 */
const HOUR = 3600;

async function read(url: string, seconds: number) {
  const init: RequestInit & { cf: object } = { cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": seconds, "300-599": 0 } } };
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response;
}

/** The last 30 days npm has counted. */
async function downloads() {
  const { downloads, start, end } = (await (await read("https://api.npmjs.org/downloads/point/last-month/truecanvas", HOUR)).json()) as { downloads: number; start: string; end: string };
  return { downloads, start, end };
}

/** The tools an agent gets from the version `npx truecanvas` installs, counted in its own code. */
async function tools() {
  const { version } = (await (await read("https://registry.npmjs.org/truecanvas/latest", HOUR / 4)).json()) as { version: string };
  const file = (name: string) => read(`https://cdn.jsdelivr.net/npm/truecanvas@${version}/dist/${name}`, HOUR * 24 * 30).then((response) => response.text());
  const cli = await file("cli.js");
  // The bundler may move the tools into one of the files cli.js imports.
  const chunks = cli.includes("registerTool(") ? [] : await Promise.all([...new Set(cli.match(/chunk-\w+\.js/g))].map(file));
  const names = [cli, ...chunks].flatMap((code) => [...code.matchAll(/registerTool\(\s*["']([\w-]+)["']/g)].map((match) => match[1]));
  if (!names.length) throw new Error(`No tools found in ${version}`);
  return { version, tools: new Set(names).size };
}

const worker = {
  async fetch(request: Request) {
    if (new URL(request.url).pathname !== "/numbers.json") return new Response("Not found", { status: 404 });
    // One failing leaves the other. The page keeps its last known number for whatever is missing.
    const answers = await Promise.allSettled([downloads(), tools()]);
    const found = answers.flatMap((answer) => (answer.status === "fulfilled" ? [answer.value] : []));
    for (const answer of answers) if (answer.status === "rejected") console.error(String(answer.reason));
    return Response.json(Object.assign({}, ...found), {
      headers: { "Cache-Control": found.length === answers.length ? `public, max-age=${HOUR / 4}` : "no-store", "X-Robots-Tag": "noindex" },
    });
  },
};
export default worker;

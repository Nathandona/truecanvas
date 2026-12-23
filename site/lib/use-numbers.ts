import { useEffect, useState } from "react";

/** Shown until /numbers.json answers (see worker/), and kept for whatever it leaves out. */
const LAST_KNOWN = { downloads: 1497, start: "2026-11-22", end: "2026-12-21", tools: 26 };

const day = (date: string, year: boolean) =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: year ? "numeric" : undefined, timeZone: "UTC" });

/** Downloads of the last month, and the tools in the latest release, both read from npm. */
export function useNumbers() {
  const [{ downloads, start, end, tools }, setNumbers] = useState(LAST_KNOWN);
  useEffect(() => {
    if (process.env.NODE_ENV === "development") return; // the dev server has no Worker
    const leaving = new AbortController();
    fetch("/numbers.json", { signal: leaving.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((now: Partial<typeof LAST_KNOWN>) =>
        setNumbers((known) => ({
          ...(now.downloads && now.start && now.end ? { downloads: now.downloads, start: now.start, end: now.end } : known),
          tools: now.tools || known.tools,
        })),
      )
      .catch(() => {}); // the last known numbers stay
    return () => leaving.abort();
  }, []);
  return {
    downloads: downloads.toLocaleString("en-US"),
    period: `From ${day(start, start.slice(0, 4) !== end.slice(0, 4))} to ${day(end, true)}.`,
    tools: String(tools),
  };
}

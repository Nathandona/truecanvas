/*
 * The panel at rest: what changed on this canvas since the last commit, and
 * every version of the page each change reached. Then the commit, the pull
 * request, and the commits before it.
 */
import { useEffect, useMemo, useState } from "react";
import { GitPullRequest } from "./icons";
import { api, type GitCommit, type PageReview } from "../lib/api";
import { agentLabel, useStore } from "../lib/store";
import { zoomToSelection } from "../lib/actions";
import { frameLabels } from "../lib/review";
import { ago, useClock } from "../lib/time";
import { loadGit, loadPr } from "../lib/sync";
import { CommitBox, isDesignFile, PrCard, PrDialog, startCompare, useCommitMessage } from "./GitPanel";
import { Tip } from "./controls";

interface Change {
  key: string;
  label: string;
  actor: string | null;
  at: number | null;
  frames: { name: string; removed: boolean }[];
}

/** One entry per edit, newest first: frames that show the same page got it together. */
function groupChanges(page: PageReview): Change[] {
  const out = new Map<string, Change>();
  const add = (label: string, frame: { name: string; removed: boolean }, actor: string | null, at: number | null) => {
    const c = out.get(label) ?? { key: label, label, actor, at, frames: [] };
    if (at && (!c.at || at > c.at)) Object.assign(c, { at, actor });
    if (!c.frames.some((f) => f.name === frame.name)) c.frames.push(frame);
    out.set(label, c);
  };
  for (const f of page.frames) {
    const frame = { name: f.name, removed: f.status === "removed" };
    const labels = f.status === "changed" ? frameLabels(f.changes) : [];
    if (f.status === "added") add("New frame", frame, f.changes[0]?.actor ?? null, f.changes[0]?.at ?? null);
    else if (f.status === "removed") add("Removed", frame, null, null);
    else if (!labels.length) add("Edited in code", frame, null, null);
    for (const label of labels) for (const c of f.changes) if (c.label === label) add(label, frame, c.actor, c.at);
  }
  return [...out.values()].sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
}

const who = (actor: string | null) => (!actor || actor === "code editor" ? null : actor === "you" ? "You" : agentLabel(actor));

function goToFrame(name: string) {
  const s = useStore.getState();
  const frame = s.doc?.frames.find((f) => f.frameName === name);
  if (!frame) return;
  s.select([frame.id]);
  zoomToSelection();
}

const SHOWN = 6;

const reach = (frames: string[]) => useStore.setState({ reached: frames });

export function ChangesPanel() {
  useEffect(() => () => reach([]), []);
  useClock();
  const canvas = useStore((s) => s.canvas);
  const git = useStore((s) => s.git);
  const review = useStore((s) => s.review);
  const pr = useStore((s) => s.pr?.pr ?? null);
  const onGithub = useStore((s) => !!s.pr?.github);
  const canvasDir = useStore((s) => s.doc?.file.split("/").slice(0, -1).join("/") ?? "canvas");
  const [message, setMessage] = useCommitMessage();
  const [scope, setScope] = useState<"canvas" | "all">("canvas");
  const [busy, setBusy] = useState<string | null>(null);
  const [prDialog, setPrDialog] = useState(false);
  const [all, setAll] = useState(false);
  const [log, setLog] = useState<GitCommit[]>([]);
  const page = review.find((p) => p.canvas === canvas);
  const others = review.filter((p) => p.canvas !== canvas);
  const changes = useMemo(() => (page ? groupChanges(page) : []), [page]);

  const reloadLog = () => {
    if (!canvas) return;
    void api
      .gitLog(canvas)
      .then(({ commits }) => setLog(commits))
      .catch(() => setLog([]));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reloadLog, [canvas, git?.branch, git?.repo]);

  if (!git) return null;
  if (!git.repo)
    return (
      <div className="changes">
        <h2 className="changes-title">Changes</h2>
        <p className="changes-note">
          This project isn’t a git repository yet. Run <span className="mono">git init</span> in it, and every edit made here or by an agent is listed in this panel until you commit it.
        </p>
      </div>
    );

  const pageFiles = git.files.filter((f) => isDesignFile(f.path, canvasDir, git.linked)).length;
  const onDefault = !!git.branch && git.branch === git.defaultBranch;
  const canOpenPr = onGithub && !!git.branch && !onDefault && !pr && !git.unborn && pageFiles === 0;
  const shown = all ? changes : changes.slice(0, SHOWN);

  return (
    <div className="changes">
      <div className="changes-head">
        <h2 className="changes-title">{changes.length ? "Changed since the last commit" : "No changes since the last commit"}</h2>
        {page && page.frames.length > 0 && (
          <button className="link" onClick={() => useStore.setState({ reviewing: { canvas: page.canvas, frame: null } })}>
            Review
          </button>
        )}
      </div>

      {changes.length > 0 && (
        <ol className="changes-list">
          {shown.map((c) => {
            const by = who(c.actor);
            const all = c.frames.map((f) => f.name);
            return (
              <li key={c.key} className="change" onPointerEnter={() => reach(all)} onPointerLeave={() => reach([])}>
                <span className="change-knot" aria-hidden />
                <span className="change-label" title={c.label}>
                  {c.label}
                </span>
                {(by || c.at) && (
                  <span className="change-by">
                    {by}
                    {by && c.at ? ", " : ""}
                    {c.at ? ago(c.at, "long") : ""}
                  </span>
                )}
                <span className="change-frames">
                  {c.frames.map((f) => (
                    <button
                      key={f.name}
                      disabled={f.removed}
                      onPointerEnter={() => reach([f.name])}
                      onPointerLeave={() => reach(all)}
                      onFocus={() => reach([f.name])}
                      onBlur={() => reach([])}
                      onClick={() => goToFrame(f.name)}
                    >
                      {f.name}
                    </button>
                  ))}
                </span>
              </li>
            );
          })}
          {changes.length > SHOWN && (
            <li className="change more">
              <button className="link" onClick={() => setAll(!all)}>
                {all ? "Show fewer" : `${changes.length - SHOWN} more`}
              </button>
            </li>
          )}
        </ol>
      )}
      {others.length > 0 && (
        <p className="changes-note">
          Also changed:{" "}
          {others.map((p, i) => (
            <span key={p.canvas}>
              {i > 0 && ", "}
              <button className="link inline" onClick={() => useStore.setState({ canvas: p.canvas })}>
                {p.canvas}
              </button>
            </span>
          ))}
        </p>
      )}

      {pageFiles > 0 && (
        <CommitBox
          message={message}
          setMessage={setMessage}
          scope={scope}
          setScope={setScope}
          toCommit={scope === "canvas" ? pageFiles : git.files.length}
          pageCount={pageFiles}
          allCount={git.files.length}
          busy={busy}
          setBusy={setBusy}
          after={() => {
            reloadLog();
            loadGit(0);
            loadPr(true);
          }}
          unborn={git.unborn}
        />
      )}
      {pr && <PrCard pr={pr} ahead={git.ahead} />}
      {canOpenPr && (
        <button className="btn outline changes-pr" onClick={() => setPrDialog(true)}>
          <GitPullRequest size={14} /> Open pull request
        </button>
      )}

      {log.length > 0 && (
        <>
          <h2 className="changes-title earlier">Earlier commits</h2>
          <ol className="changes-list past">
            {log.slice(0, 6).map((c) => (
              <li key={c.hash} className="change">
                <span className="change-knot" aria-hidden />
                <Tip label="Compare with this version" side="left">
                  <button className="change-label" onClick={() => void startCompare(c.hash, c.short)}>
                    {c.subject}
                  </button>
                </Tip>
                <span className="change-by">
                  {c.author}, {ago(c.at, "long")}
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
      {prDialog && <PrDialog defaultTitle={log[0]?.subject ?? ""} onClose={() => setPrDialog(false)} />}
    </div>
  );
}

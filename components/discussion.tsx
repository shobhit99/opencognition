"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ChevronIcon, VoteIcon } from "./icons";

export type Comment = { id: number; parent: number | null; body: string; score: number; when: string; author: string | null; mine: boolean; deleted: boolean };
type Me = { username: string } | null;
/** Threads stop moving to the right after this many levels. */
const DEEP = 6;
const FRESH = 1e9;

/** Comments with replies and votes. Text is always shown as plain text. */
export function Discussion({ problem, slug, postedBy, me, moderator, comments, votes }: { problem: number; slug: string; postedBy: string | null; me: Me; moderator: boolean; comments: Comment[]; votes: Record<number, number> }) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  // rank is the score when the page opened, so a comment does not jump away while you vote on it.
  const [list, setList] = useState(() => comments.map((c) => ({ ...c, rank: c.score })));
  const [cast, setCast] = useState(votes);
  const [sort, setSort] = useState<"top" | "new">("top");
  const [replying, setReplying] = useState<number | null>(null);
  const [folded, setFolded] = useState<Record<number, boolean>>(() => Object.fromEntries(comments.filter((c) => c.score <= -4).map((c) => [c.id, true])));
  const [error, setError] = useState("");
  const pending = useRef(new Set<number>());
  const login = `/login?next=${encodeURIComponent(`/problems/${slug}?tab=discussion`)}`;

  const under = useMemo(() => {
    const ids = new Set(list.map((c) => c.id));
    const m = new Map<number, typeof list>();
    for (const c of list) {
      const key = c.parent !== null && ids.has(c.parent) ? c.parent : 0;
      m.set(key, [...(m.get(key) ?? []), c]);
    }
    for (const [key, all] of m) all.sort((a, b) => (sort === "top" ? b.rank - a.rank || a.id - b.id : key ? a.id - b.id : b.id - a.id));
    return m;
  }, [list, sort]);
  const repliesUnder = (id: number): number => (under.get(id) ?? []).reduce((n, c) => n + 1 + repliesUnder(c.id), 0);
  const count = list.filter((c) => !c.deleted).length;

  async function post(body: string, parent: number | null) {
    const { data, error } = await supabase.from("comments").insert({ problem_id: problem, parent_id: parent, body }).select("id").single();
    if (error) return error.code === "54000" ? error.message : error.code === "23503" ? "That comment was deleted, so you cannot reply to it." : "Your comment could not be posted. Try again.";
    setList((l) => [...l, { id: data.id, parent, body, score: 0, rank: FRESH, when: "just now", author: me!.username, mine: true, deleted: false }]);
    setReplying(null);
  }
  async function vote(c: Comment, value: number) {
    if (!me) return router.push(login);
    if (pending.current.has(c.id)) return;
    pending.current.add(c.id);
    setError("");
    const before = cast[c.id] ?? 0;
    const next = before === value ? 0 : value;
    const show = (v: number, score: number) => {
      setCast((x) => ({ ...x, [c.id]: v }));
      setList((l) => l.map((x) => (x.id === c.id ? { ...x, score } : x)));
    };
    show(next, c.score - before + next);
    const { data, error } = await supabase.rpc("vote_comment", { p_comment: c.id, p_value: next });
    if (error || typeof data !== "number") {
      show(before, c.score);
      setError("Your vote was not counted. Try again.");
    } else show(next, data);
    pending.current.delete(c.id);
  }
  async function remove(c: Comment) {
    if (!confirm(c.mine ? "Delete this comment?" : `Delete this comment by ${c.author ?? "someone who left"}? You can do this because you are a moderator.`)) return;
    setError("");
    const { error } = await supabase.rpc("delete_comment", { p_comment: c.id });
    if (error) return setError("The comment could not be deleted. Try again.");
    setList((l) => (l.some((x) => x.parent === c.id) ? l.map((x) => (x.id === c.id ? { ...x, body: "Deleted", author: null, score: 0, mine: false, deleted: true } : x)) : l.filter((x) => x.id !== c.id)));
  }

  const thread = (c: (typeof list)[number], depth: number): React.ReactNode => {
    const kids = under.get(c.id) ?? [];
    const shut = Boolean(folded[c.id]);
    const v = cast[c.id] ?? 0;
    const name = c.deleted ? "Deleted" : c.author ?? "Someone who left";
    const hidden = shut ? repliesUnder(c.id) : 0;
    return (
      <li className={`cmt ${shut ? "shut" : ""}`} key={c.id} id={`c${c.id}`}>
        <div className="who1">
          <button className="fold" aria-expanded={!shut} aria-label={shut ? `Open the thread by ${name}` : `Close the thread by ${name}`} onClick={() => setFolded({ ...folded, [c.id]: !shut })}><ChevronIcon /></button>
          <b>{name}</b>{c.author && c.author === postedBy && <span className="op">Posted this problem</span>}<small>{c.when}{hidden > 0 && `, ${hidden} ${hidden === 1 ? "reply" : "replies"}`}</small>
        </div>
        {!shut && (
          <div className="in">
            {!c.deleted && <p className="say">{c.body}</p>}
            {!c.deleted && (
              <div className="bar1">
                <span className="vote" role="group" aria-label="Vote">
                  <button aria-pressed={v === 1} aria-label="Upvote" title={c.mine ? "You cannot vote on your own comment" : "Upvote"} disabled={c.mine} onClick={() => vote(c, 1)}><VoteIcon /></button>
                  <output aria-label={`Score ${c.score}`}>{c.score}</output>
                  <button className="dn" aria-pressed={v === -1} aria-label="Downvote" title={c.mine ? "You cannot vote on your own comment" : "Downvote"} disabled={c.mine} onClick={() => vote(c, -1)}><VoteIcon /></button>
                </span>
                {me ? <button className="lk" onClick={() => setReplying(replying === c.id ? null : c.id)}>Reply</button> : <Link className="lk" href={login}>Reply</Link>}
                {(c.mine || moderator) && <button className="lk" onClick={() => remove(c)}>Delete</button>}
              </div>
            )}
            {replying === c.id && <Box label={`Reply to ${name}`} button="Reply" focus send={(t) => post(t, c.id)} cancel={() => setReplying(null)} />}
            {kids.length > 0 && depth < DEEP && <ul>{kids.map((k) => thread(k, depth + 1))}</ul>}
          </div>
        )}
        {!shut && kids.length > 0 && depth >= DEEP && <ul className="flat">{kids.map((k) => thread(k, depth + 1))}</ul>}
      </li>
    );
  };

  return (
    <section className="talk">
      <div className="ph1"><h1>Discussion</h1></div>
      {me ? <Box label="Add a comment" button="Comment" send={(t) => post(t, null)} /> : <p className="note"><Link href={login}>Log in</Link> to comment and vote.</p>}
      {error && <p className="panelerr" role="alert">{error}</p>}
      {list.length > 0 ? (
        <>
          <div className="sort1" role="group" aria-label="Sort comments"><span>{count} {count === 1 ? "comment" : "comments"}</span><button aria-pressed={sort === "top"} onClick={() => setSort("top")}>Top</button><button aria-pressed={sort === "new"} onClick={() => setSort("new")}>New</button></div>
          <ul className="cmts">{(under.get(0) ?? []).map((c) => thread(c, 1))}</ul>
        </>
      ) : <p className="mut empty">No comments yet. Ask a question, or say what you would try first.</p>}
    </section>
  );
}

function Box({ label, button, focus, send, cancel }: { label: string; button: string; focus?: boolean; send: (text: string) => Promise<string | undefined>; cancel?: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    if (!text.trim() || busy) return;
    setBusy(true);
    const bad = await send(text.trim());
    setBusy(false);
    setError(bad ?? "");
    if (!bad) setText("");
  }
  return (
    <form className="box" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <textarea aria-label={label} placeholder={label} value={text} maxLength={5000} rows={2} autoFocus={focus} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void submit(); } }} />
      <div>{error && <p className="panelerr" role="alert">{error}</p>}{cancel && <button type="button" className="lk" onClick={cancel}>Cancel</button>}<button className="btn" disabled={busy || !text.trim()}>{busy ? "Posting" : button}</button></div>
    </form>
  );
}

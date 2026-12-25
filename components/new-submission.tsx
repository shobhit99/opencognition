"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { withdrawSubmission } from "@/app/actions";
import { ACCEPT, attach, filesProblem, size } from "@/lib/files";
import { createClient } from "@/lib/supabase/client";

const KINDS = [["partial", "Partial result"], ["solution", "Full solution"], ["dead_end", "Dead end"]] as const;

/** Someone's own work on a problem, with files. user is null when nobody is logged in. */
export function NewSubmission({ problem, slug, user, ownsProblem }: { problem: number; slug: string; user: string | null; ownsProblem: boolean }) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [sent, setSent] = useState<File[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  // Saved as a draft first. If an upload fails, trying again goes on from here instead of starting over.
  const draft = useRef<number | null>(null);

  async function pick(list: File[]) {
    const bad = await filesProblem(list, files.length, "submission");
    setError(bad ?? "");
    if (!bad) setFiles((x) => [...x, ...list]);
  }
  async function save(form: FormData) {
    const text = (k: string) => String(form.get(k) ?? "").trim();
    const row = { kind: text("kind"), title: text("title"), body: text("body"), how_to_check: text("check"), made_with: text("made") || "By hand" };
    if (!row.title || !row.body || !row.how_to_check) throw new Error("Fill in the title, the work and how to check it.");
    const saved = draft.current
      ? await supabase.from("submissions").update(row).eq("id", draft.current).select("id").single()
      : await supabase.from("submissions").insert({ ...row, problem_id: problem, status: "draft" }).select("id").single();
    if (saved.error) throw new Error(saved.error.code === "54000" ? saved.error.message : "The submission could not be saved. Try again.");
    draft.current = saved.data.id as number;
    for (const f of files) {
      if (sent.includes(f)) continue;
      setBusy(`Uploading ${f.name}`);
      await attach(supabase, user!, { submission_id: draft.current }, f);
      setSent((x) => [...x, f]);
    }
    const { error } = await supabase.from("submissions").update({ status: "published" }).eq("id", draft.current);
    if (error) throw new Error("The submission could not be posted. Try again.");
    setDone(files.length && !ownsProblem ? "Posted. Your files show up for everyone once the person who posted this problem has checked them." : "Posted.");
    draft.current = null;
    setFiles([]);
    setSent([]);
    setOpen(false);
    router.refresh();
  }

  const heading = (
    <div className="ph1">
      <h1>Submissions</h1>
      {!open && (user ? <button className="btn" onClick={() => { setDone(""); setOpen(true); }}>Add a submission</button> : <Link className="btn line" href={`/login?next=${encodeURIComponent(`/problems/${slug}?tab=submissions`)}`}>Log in to submit</Link>)}
    </div>
  );
  if (!open) return <>{heading}{done && <p className="note" role="status">{done}</p>}</>;
  return (
    <>
      {heading}
      <form
        className="newp"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          setBusy("Posting");
          try {
            await save(new FormData(e.currentTarget));
          } catch (x) {
            setError((x as Error).message);
          }
          setBusy("");
        }}
      >
        <fieldset><legend>What is it?</legend>{KINDS.map(([v, t], i) => <label key={v}><input type="radio" name="kind" value={v} defaultChecked={i === 0} /><span>{t}</span></label>)}</fieldset>
        <label className="f"><span>Title</span><input name="title" required maxLength={140} placeholder="What you found, in one line" /></label>
        <label className="f"><span>The work</span><textarea name="body" required minLength={40} maxLength={100000} rows={8} placeholder="What you did, what came out, and where it stops." /></label>
        <label className="f"><span>How to check it</span><textarea name="check" required minLength={10} maxLength={5000} rows={3} placeholder="Steps someone else can follow." /></label>
        <label className="f"><span>Made with, optional</span><input name="made" maxLength={80} placeholder="By hand" /></label>
        <div className="f">
          <span>Files, optional</span><small>Up to 5, 10 MB each. Images, PDF, CSV, JSON or text. Programs, archives and web pages are refused.</small>
          <input type="file" aria-label="Files" multiple accept={ACCEPT} disabled={Boolean(busy)} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; if (l.length) void pick(l); }} />
        </div>
        {files.length > 0 && <ul className="picked">{files.map((f, i) => <li key={i}><span>{f.name}</span><small>{size(f.size)}</small>{!busy && !sent.includes(f) && <button type="button" className="lk" onClick={() => setFiles(files.filter((x) => x !== f))}>Remove</button>}</li>)}</ul>}
        {error && <p className="panelerr" role="alert">{error}</p>}
        <div className="acts"><button className="btn" disabled={Boolean(busy)}>{busy || "Post submission"}</button><button type="button" className="btn line" disabled={Boolean(busy)} onClick={() => setOpen(false)}>Cancel</button></div>
        <p className="fine">It is public under your username as soon as you post it.{files.length > 0 && !ownsProblem && " Your files stay hidden until the person who posted this problem has checked them."}</p>
      </form>
    </>
  );
}

export function Withdraw({ id }: { id: number }) {
  const [busy, start] = useTransition();
  return <button className="lk" disabled={busy} onClick={() => { if (confirm("Withdraw this submission? It disappears from the page for good.")) start(() => withdrawSubmission(id)); }}>{busy ? "Withdrawing" : "Withdraw"}</button>;
}

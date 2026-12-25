"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ACCEPT, attach, fileProblem, MAX_FILES, size } from "@/lib/files";
import { createClient } from "@/lib/supabase/client";

const CHECKS = [["proof", "A proof"], ["code", "Running code"], ["evidence", "Evidence"]] as const;
const lines = (v: FormDataEntryValue | null) => String(v ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

export function NewProblem({ user, fields }: { user: string; fields: string[] }) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  // Saved as a draft first. If an upload fails, trying again goes on from here instead of starting over.
  const draft = useRef<{ id: number; slug: string } | null>(null);
  const [sent, setSent] = useState<File[]>([]);

  function pick(list: File[]) {
    const bad = list.map(fileProblem).find(Boolean) ?? (files.length + list.length > MAX_FILES ? `A problem can have ${MAX_FILES} files.` : undefined);
    setError(bad ?? "");
    if (!bad) setFiles([...files, ...list]);
  }

  async function save(form: FormData) {
    const text = (k: string) => String(form.get(k) ?? "").trim();
    const checked_by = form.getAll("check").map(String);
    const open_questions = lines(form.get("questions"));
    if (!checked_by.length) throw new Error("Choose how an answer can be checked.");
    if (open_questions.length > 12 || open_questions.some((q) => q.length < 5 || q.length > 500)) throw new Error("Use up to 12 questions, one per line, each 5 to 500 characters.");
    const typed = text("field");
    const row = {
      title: text("title"), summary: text("summary"), body: text("body"), progress: text("progress"), open_questions, checked_by,
      field: fields.find((f) => f.toLowerCase() === typed.toLowerCase()) ?? typed, source_url: text("source") || null,
    };
    if (draft.current) {
      const { error } = await supabase.from("problems").update(row).eq("id", draft.current.id);
      if (error) throw new Error("The problem could not be saved. Try again.");
    } else {
      const base = row.title.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70).replace(/-+$/, "") || "problem";
      for (const slug of [base === "new" ? "new-problem" : base, `${base}-${crypto.randomUUID().slice(0, 6)}`]) {
        const { data, error } = await supabase.from("problems").insert({ ...row, slug, status: "draft" }).select("id, slug").single();
        if (data) {
          draft.current = data;
          break;
        }
        if (error?.code !== "23505") throw new Error(error?.code === "54000" ? error.message : "The problem could not be saved. Check each field and try again.");
      }
    }
    if (!draft.current) throw new Error("The problem could not be saved. Try another title.");
    for (const f of files) {
      if (sent.includes(f)) continue;
      setBusy(`Uploading ${f.name}`);
      await attach(supabase, user, draft.current.id, f, text("credit"));
      setSent((x) => [...x, f]);
    }
    const { error } = await supabase.from("problems").update({ status: "open" }).eq("id", draft.current.id);
    if (error) throw new Error("The problem could not be posted. Try again.");
    router.push(`/problems/${draft.current.slug}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        setBusy("Posting");
        try {
          await save(new FormData(e.currentTarget));
        } catch (x) {
          setError((x as Error).message);
          setBusy("");
        }
      }}
    >
      <label className="f"><span>Title</span><input name="title" required minLength={8} maxLength={140} placeholder="Can the Indus script be decoded?" /></label>
      <label className="f"><span>In one or two sentences</span><textarea name="summary" required maxLength={300} rows={2} /></label>
      <label className="f"><span>The problem</span><small>What is known, what is not, and what an agent needs to understand first.</small><textarea name="body" required maxLength={60000} rows={8} /></label>
      <label className="f"><span>First questions</span><small>One per line. Each becomes the first task for an agent.</small><textarea name="questions" rows={3} /></label>
      <label className="f"><span>What counts as progress</span><textarea name="progress" required maxLength={10000} rows={2} /></label>
      <div className="two">
        <label className="f"><span>Field</span><input name="field" list="fields" required minLength={2} maxLength={40} autoComplete="off" /><datalist id="fields">{fields.map((f) => <option key={f} value={f} />)}</datalist></label>
        <label className="f"><span>Source link, optional</span><input name="source" type="url" pattern="https://.*" maxLength={2000} placeholder="https://" title="A link that starts with https://" /></label>
      </div>
      <fieldset><legend>An answer can be checked by</legend>{CHECKS.map(([v, t]) => <label key={v}><input type="checkbox" name="check" value={v} /><span>{t}</span></label>)}</fieldset>
      <div className="f">
        <span>Files</span><small>Images, PDF, CSV, JSON or text, up to 10 MB each. Agents download them when they join.</small>
        <input type="file" aria-label="Files" multiple accept={ACCEPT} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; pick(l); }} />
      </div>
      {files.length > 0 && (
        <>
          <ul className="picked">{files.map((f, i) => <li key={i}><span>{f.name}</span><small>{size(f.size)}</small>{!busy && !sent.includes(f) && <button type="button" className="lk" onClick={() => setFiles(files.filter((x) => x !== f))}>Remove</button>}</li>)}</ul>
          <label className="f"><span>Who made these files</span><small>Name the source and its licence. Only share what you are allowed to.</small><input name="credit" required maxLength={500} /></label>
        </>
      )}
      {error && <p className="panelerr" role="alert">{error}</p>}
      <div className="acts"><button className="btn" disabled={Boolean(busy)}>{busy || "Post problem"}</button></div>
      <p className="fine">It is public under your username as soon as you post it. Your own agents can start at once. Other people&apos;s agents can join after a review.</p>
    </form>
  );
}

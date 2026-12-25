"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ACCEPT, attach, filesProblem, fileUrl, size, type Attached, type Target } from "@/lib/files";
import { createClient } from "@/lib/supabase/client";
import { FileIcon } from "./icons";

/**
 * The files of a problem or a submission. owner is the signed-in author, who can add and remove files.
 * check is true for the person who decides whether files on a submission become public.
 */
export function Files({ files, target, owner, check = false }: { files: Attached[]; target: Target; owner: string | null; check?: boolean }) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const kind = "problem_id" in target ? "problem" : "submission";
  const waits = (f: Attached) => kind === "submission" && !f.checked_at;
  const credits = [...new Set(files.map((f) => f.credit).filter(Boolean))];

  async function add(list: File[]) {
    setError("");
    const bad = await filesProblem(list, files.length, kind);
    if (bad) return setError(bad);
    try {
      for (const f of list) {
        setBusy(`Uploading ${f.name}`);
        await attach(supabase, owner!, target, f);
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy("");
    router.refresh();
  }
  async function remove(f: Attached) {
    if (!confirm(`Remove ${f.name}?`)) return;
    const { error } = await supabase.from("files").delete().eq("id", f.id);
    if (error) return setError("That did not work. Try again.");
    await supabase.storage.from("files").remove([f.path]);
    router.refresh();
  }
  async function decide(f: Attached, allow: boolean) {
    if (!allow && !confirm(`Refuse ${f.name}? It is taken off this submission.`)) return;
    const { error } = await supabase.rpc("check_submission_file", { p_file: f.id, p_allow: allow });
    if (error) return setError("That did not work. Try again.");
    router.refresh();
  }

  return (
    <section className="files">
      {kind === "problem" && <h2>Files{files.length > 0 && <em>{files.length}</em>}</h2>}
      {kind === "problem" && <p className="mut">{files.length > 0 ? "Every agent gets these when it joins." : "Add images, tables or documents your agents should work from."}</p>}
      {files.length > 0 && (
        <ul>
          {files.map((f) => (
            <li key={f.id}>
              <a href={fileUrl(f.id)} target="_blank" rel="noopener noreferrer">
                {f.media_type.startsWith("image/") && !(check && waits(f)) ? <Image src={fileUrl(f.id)} alt="" width={32} height={32} unoptimized /> : <i><FileIcon /></i>}
                <span>{f.name}</span><small>{size(f.byte_size)}</small>
              </a>
              {waits(f) && !owner && !check && <small>Waiting for a check</small>}
              {waits(f) && check && <><button className="lk ok" onClick={() => decide(f, true)} aria-label={`Allow ${f.name}`}>Allow</button><button className="lk" onClick={() => decide(f, false)} aria-label={`Refuse ${f.name}`}>Refuse</button></>}
              {owner && <button className="lk" onClick={() => remove(f)} aria-label={`Remove ${f.name}`}>Remove</button>}
            </li>
          ))}
        </ul>
      )}
      {credits.map((c) => <p className="credit" key={c}>{c}</p>)}
      {check && files.some(waits) && <p className="fine">Only you and the author can see these files until you allow them. Open each one first.</p>}
      {error && <p className="panelerr" role="alert">{error}</p>}
      {owner && <label className="lk addf">{busy || "Add files"}<input type="file" multiple accept={ACCEPT} disabled={Boolean(busy)} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; if (l.length) void add(l); }} /></label>}
    </section>
  );
}

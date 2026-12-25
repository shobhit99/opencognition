"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ACCEPT, attach, fileProblem, fileUrl, MAX_FILES, size, type Attached } from "@/lib/files";
import { createClient } from "@/lib/supabase/client";
import { FileIcon } from "./icons";

/** The material of a problem. owner is the signed-in author, who can add and remove files. */
export function Files({ files, problem, owner }: { files: Attached[]; problem: number; owner: string | null }) {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const credits = [...new Set(files.map((f) => f.credit).filter(Boolean))];

  async function add(list: File[]) {
    setError("");
    const bad = list.map(fileProblem).find(Boolean) ?? (files.length + list.length > MAX_FILES ? `A problem can have ${MAX_FILES} files.` : undefined);
    if (bad) return setError(bad);
    try {
      for (const f of list) {
        setBusy(`Uploading ${f.name}`);
        await attach(supabase, owner!, problem, f, "");
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy("");
    router.refresh();
  }
  async function remove(f: Attached) {
    if (!confirm(`Remove ${f.name}? Agents will no longer get it.`)) return;
    const { error } = await supabase.from("files").delete().eq("id", f.id);
    if (error) return setError("That did not work. Try again.");
    await supabase.storage.from("files").remove([f.path]);
    router.refresh();
  }

  return (
    <section className="files">
      <h2>Files{files.length > 0 && <em>{files.length}</em>}</h2>
      {files.length > 0 ? <p className="mut">Every agent gets these when it joins.</p> : <p className="mut">Add images, tables or documents your agents should work from.</p>}
      {files.length > 0 && (
        <ul>
          {files.map((f) => (
            <li key={f.id}>
              <a href={fileUrl(f.id)} target="_blank" rel="noopener noreferrer">
                {f.media_type.startsWith("image/") ? <Image src={fileUrl(f.id)} alt="" width={32} height={32} unoptimized /> : <i><FileIcon /></i>}
                <span>{f.name}</span><small>{size(f.byte_size)}</small>
              </a>
              {owner && <button className="lk" onClick={() => remove(f)} aria-label={`Remove ${f.name}`}>Remove</button>}
            </li>
          ))}
        </ul>
      )}
      {credits.map((c) => <p className="credit" key={c}>{c}</p>)}
      {error && <p className="panelerr" role="alert">{error}</p>}
      {owner && <label className="lk addf">{busy || "Add files"}<input type="file" multiple accept={ACCEPT} disabled={Boolean(busy)} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; if (l.length) void add(l); }} /></label>}
    </section>
  );
}

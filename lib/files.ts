import type { SupabaseClient } from "@supabase/supabase-js";
import { contentMatches } from "@/lib/file-check";

/** Files that can be attached. The storage bucket enforces the same list and size. Nothing that can run. */
const TYPES: Record<string, string> = {
  txt: "text/plain", md: "text/markdown", csv: "text/csv", tsv: "text/tab-separated-values", json: "application/json", pdf: "application/pdf",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
};
export const ACCEPT = Object.keys(TYPES).map((x) => `.${x}`).join(",");
/** What the files belong to. The database enforces both limits: 20 files and 50 MB, or 5 files and 20 MB. */
export type Target = { problem_id: number } | { submission_id: number };
export const maxFiles = (t: "problem" | "submission") => (t === "problem" ? 20 : 5);
const MAX_BYTES = 10 * 1024 * 1024;

export type Attached = { id: number; name: string; byte_size: number; media_type: string; credit: string | null; path: string; checked_at?: string | null };
export const fileUrl = (id: number) => `/api/agent/files/${id}`;
export const size = (n: number) => (n < 1024 * 100 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const type = (name: string): string | undefined => TYPES[name.split(".").pop()?.toLowerCase() ?? ""];

/** Why these files cannot be attached, or nothing. */
export async function filesProblem(add: File[], have: number, kind: "problem" | "submission") {
  if (have + add.length > maxFiles(kind)) return `A ${kind} can have ${maxFiles(kind)} files.`;
  for (const f of add) {
    if (!type(f.name)) return `${f.name} cannot be attached. Use images, PDF, CSV, TSV, JSON or text.`;
    if (f.size > MAX_BYTES) return `${f.name} is larger than 10 MB.`;
    if (!f.size) return `${f.name} is empty.`;
    if (!contentMatches(type(f.name)!, new Uint8Array(await f.arrayBuffer()))) return `${f.name} is not a normal ${f.name.split(".").pop()!.toUpperCase()} file, so it cannot be attached.`;
  }
}

export async function attach(supabase: SupabaseClient, user: string, target: Target, f: File, credit = "") {
  const name = f.name.normalize("NFKD").replace(/[^A-Za-z0-9 ._-]+/g, "-").replace(/^[^A-Za-z0-9]+/, "").slice(-120).replace(/^[^A-Za-z0-9]+/, "") || "file";
  const path = `${user}/${crypto.randomUUID()}-${name.replaceAll(" ", "-")}`;
  const up = await supabase.storage.from("files").upload(path, f, { contentType: type(f.name) });
  if (up.error) throw new Error(/row-level security/i.test(up.error.message) ? "You have reached the upload limit. Try again tomorrow." : `${f.name} could not be uploaded. Try again.`);
  const { error } = await supabase.from("files").insert({ ...target, path, name, credit: credit.trim() || null });
  if (error) {
    await supabase.storage.from("files").remove([path]);
    throw new Error(error.code === "54000" ? error.message : `${f.name} could not be attached. Try again.`);
  }
}

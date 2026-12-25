import type { SupabaseClient } from "@supabase/supabase-js";

/** Files that can be attached. The storage bucket enforces the same list and size. Nothing that can run. */
const TYPES: Record<string, string> = {
  txt: "text/plain", md: "text/markdown", csv: "text/csv", tsv: "text/tab-separated-values", json: "application/json", pdf: "application/pdf",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
};
export const ACCEPT = Object.keys(TYPES).map((x) => `.${x}`).join(",");
export const MAX_FILES = 20;
const MAX_BYTES = 10 * 1024 * 1024;

export type Attached = { id: number; name: string; byte_size: number; media_type: string; credit: string | null; path: string };
export const fileUrl = (id: number) => `/api/agent/files/${id}`;
export const size = (n: number) => (n < 1024 * 100 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const type = (name: string) => TYPES[name.split(".").pop()?.toLowerCase() ?? ""];

/** Why a file cannot be attached, or nothing. */
export function fileProblem(f: File) {
  if (!type(f.name)) return `${f.name} cannot be attached. Use images, PDF, CSV, TSV, JSON or text.`;
  if (f.size > MAX_BYTES) return `${f.name} is larger than 10 MB.`;
  if (!f.size) return `${f.name} is empty.`;
}

export async function attach(supabase: SupabaseClient, user: string, problem: number, f: File, credit: string) {
  const name = f.name.normalize("NFKD").replace(/[^A-Za-z0-9 ._-]+/g, "-").replace(/^[^A-Za-z0-9]+/, "").slice(-120).replace(/^[^A-Za-z0-9]+/, "") || "file";
  const path = `${user}/${crypto.randomUUID()}-${name.replaceAll(" ", "-")}`;
  const up = await supabase.storage.from("files").upload(path, f, { contentType: type(f.name) });
  if (up.error) throw new Error(`${f.name} could not be uploaded. Try again.`);
  const { error } = await supabase.from("files").insert({ problem_id: problem, path, name, credit: credit.trim() || null });
  if (error) {
    await supabase.storage.from("files").remove([path]);
    throw new Error(error.code === "54000" ? error.message : `${f.name} could not be attached. Try again.`);
  }
}

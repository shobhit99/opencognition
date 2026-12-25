/**
 * Does a file hold what its type says? Looks at the bytes, not the name, so a program renamed to .png is caught.
 * Runs in the browser before an upload, and on the server each time a file is opened, where nobody can skip it.
 * It cannot judge what a picture shows. A person does that before a file on a submission becomes public.
 */
const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((x, i) => b[at + i] === x);
const has = (b: Uint8Array, word: string) => new TextDecoder("latin1").decode(b).includes(word);

export function contentMatches(type: string, b: Uint8Array) {
  switch (type) {
    case "image/png": return starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/jpeg": return starts(b, [0xff, 0xd8, 0xff]);
    case "image/webp": return starts(b, [0x52, 0x49, 0x46, 0x46]) && starts(b, [0x57, 0x45, 0x42, 0x50], 8);
    // A PDF may not carry scripts or start other programs.
    case "application/pdf": return starts(b, [0x25, 0x50, 0x44, 0x46, 0x2d]) && !has(b, "/JavaScript") && !has(b, "/Launch");
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(b);
  } catch {
    return false;
  }
  if (text.includes("\0")) return false;
  if (type === "application/json") {
    try {
      JSON.parse(text);
    } catch {
      return false;
    }
    return true;
  }
  // Plain text, but not a script or a web page under another name.
  return ["text/plain", "text/markdown", "text/csv", "text/tab-separated-values"].includes(type) && !/^\s*(#!|<!doctype html|<html|<script|<svg|<\?php)/i.test(text);
}

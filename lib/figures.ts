// The picture of each problem. Drawings are computed from the problem itself, never made up.

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, w: number, h: number, big: boolean, ink: Inks) => void;
export type Inks = { ink: string; acc: string; fig: string; figacc: string; sub: string; hair: string; font: string };

const TAU = Math.PI * 2;
const gcd = (a: number, b: number) => {
  while (b) [a, b] = [b, a % b];
  return a;
};

/** One number's walk to 1, drawn backwards from 1: turn one way for odd, the other for even. */
function path(start: number) {
  const orbit = [start];
  for (let v = start; v > 1; orbit.push(v)) v = v % 2 ? 3 * v + 1 : v / 2;
  let x = 0, y = 0, a = -1.35;
  const p: [number, number][] = [[0, 0]];
  for (const k of orbit.reverse()) {
    a += k % 2 ? -0.29 : 0.151;
    p.push([(x += Math.cos(a)), (y += Math.sin(a))]);
  }
  return p;
}

/** The five-state program that runs longest before it stops. Each row is the tape after one more step. */
const PROGRAM: Record<string, [string, string]> = { A: ["1RB", "1LC"], B: ["1RC", "1RB"], C: ["1RD", "0LE"], D: ["1LA", "1LD"], E: ["1RZ", "0LA"] };
function tape(rows: number) {
  const cells = new Map<number, number>();
  const out: [on: number[], at: number][] = [];
  let x = 0, state = "A";
  for (let i = 0; i < rows && state !== "Z"; i++) {
    out.push([[...cells].filter((e) => e[1]).map((e) => e[0]), x]);
    const r = PROGRAM[state][cells.get(x) ?? 0];
    cells.set(x, +r[0]);
    x += r[1] === "R" ? 1 : -1;
    state = r[2];
  }
  return out;
}

/** In how many ways 4/n is a sum of three fractions with 1 on top. */
function ways(n: number) {
  let k = 0;
  for (let x = Math.floor(n / 4) + 1; x <= (3 * n) / 4; x++) {
    const g = gcd(4 * x - n, n * x), a = (4 * x - n) / g, b = (n * x) / g;
    for (let y = Math.max(x, Math.floor(b / a) + 1); y <= (2 * b) / a; y++) if ((b * y) % (a * y - b) === 0) k++;
  }
  return k;
}
let allWays: number[] | null = null;
const prime = (n: number) => {
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
};

const collatz: Draw = (c, w, h, big, C) => {
  const paths = Array.from({ length: big ? 2600 : 1100 }, (_, i) => path(1 + (((i + 1) * 7919) % (big ? 90000 : 30000))));
  const one = big ? path(27) : null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of one ? [...paths, one] : paths) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const s = Math.min((w - 28) / (x1 - x0), (h - 28) / (y1 - y0)), ox = (w - (x1 - x0) * s) / 2 - x0 * s, oy = (h - (y1 - y0) * s) / 2 - y0 * s;
  const line = (p: [number, number][]) => { c.beginPath(); p.forEach(([x, y]) => c.lineTo(ox + x * s, oy + y * s)); c.stroke(); };
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = C.hair;
  c.lineWidth = big ? 1.3 : 0.9;
  paths.forEach(line);
  if (!one) return;
  c.strokeStyle = c.fillStyle = C.acc;
  c.lineWidth = 3;
  line(one);
  const [ex, ey] = one[one.length - 1];
  c.beginPath(); c.arc(ox + ex * s, oy + ey * s, 5, 0, TAU); c.fill();
};

// Joining points by these distances leaves no four in one colour.
const NEAR = new Set([1, 2, 4, 8, 9, 13, 15, 16]);
const ramsey: Draw = (c, w, h, big, C) => {
  const R = Math.min(w, h) / 2 - (big ? 22 : 8), P = Array.from({ length: 17 }, (_, i) => [w / 2 + R * Math.sin((i * TAU) / 17), h / 2 - R * Math.cos((i * TAU) / 17)] as const);
  c.globalAlpha = 0.72;
  c.lineWidth = big ? 1.3 : 0.7;
  for (let i = 0; i < 17; i++) for (let j = i + 1; j < 17; j++) { c.strokeStyle = NEAR.has(j - i) ? C.ink : C.acc; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); }
  c.globalAlpha = 1;
  c.fillStyle = C.ink;
  P.forEach((p) => { c.beginPath(); c.arc(...p, big ? 6 : 2.2, 0, TAU); c.fill(); });
};

const wow: Draw = (c, w, h, big, C) => {
  const v = [1, 2, 1, 1, 6, 14, 26, 30, 19, 5, 1, 2, 1, 1], m = big ? 56 : 8, bw = (w - m * 2) / v.length, H = h - (big ? 92 : 24);
  c.textAlign = "center";
  c.font = `680 24px ${C.font}`;
  v.forEach((k, i) => {
    const on = i > 3 && i < 10, y = (k / 30) * (H - (big ? 20 : 4));
    c.fillStyle = on ? C.ink : C.fig;
    c.fillRect(m + i * bw + bw * 0.12, H + (big ? 26 : 14) - y, bw * 0.76, y);
    if (on && big) { c.fillStyle = C.acc; c.fillText("6EQUJ5"[i - 4], m + (i + 0.5) * bw, H + 56); }
  });
};

const cell: Draw = (c, w, h, big, C) => {
  const R = Math.min(w, h) / 2 - (big ? 14 : 6), r = R * 0.7, unknown = new Set<number>();
  for (let i = 0; i < 473; i++) if (Math.floor(((i + 1) * 149) / 473) > Math.floor((i * 149) / 473)) unknown.add((i * 211) % 473);
  c.lineWidth = big ? 2.3 : 0.8;
  for (let i = 0; i < 473; i++) {
    const a = (i / 473) * TAU - Math.PI / 2, u = unknown.has(i), from = u ? r * 0.86 : r;
    c.strokeStyle = u ? C.acc : C.fig;
    c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * from, h / 2 + Math.sin(a) * from); c.lineTo(w / 2 + Math.cos(a) * R, h / 2 + Math.sin(a) * R); c.stroke();
  }
  c.textAlign = "center";
  c.fillStyle = C.ink;
  c.font = `700 ${big ? 58 : 15}px ${C.font}`;
  c.fillText("149", w / 2, h / 2 + (big ? 12 : 5));
  if (big) { c.fillStyle = C.sub; c.font = `500 16px ${C.font}`; c.fillText("unknown in 2016", w / 2, h / 2 + 40); }
};

const beaver: Draw = (c, w, h, big, C) => {
  const R = tape(big ? 900 : 300);
  let a = 1e9, b = -1e9;
  for (const [on, at] of R) for (const x of [...on, at]) { a = Math.min(a, x); b = Math.max(b, x); }
  const m = big ? 26 : 8, u = (w - 2 * m) / (b - a + 1), v = (h - 2 * m) / R.length;
  R.forEach(([on, at], i) => {
    c.fillStyle = C.ink;
    on.forEach((x) => c.fillRect(m + (x - a) * u, m + i * v, u + 0.3, v + 0.3));
    c.fillStyle = C.acc;
    c.fillRect(m + (at - a) * u, m + i * v, Math.max(u, 2), v + 0.6);
  });
};

const matrix: Draw = (c, w, h, big, C) => {
  for (let k = 0; k < 27; k++) {
    c.fillStyle = k < 23 ? C.ink : C.fig;
    if (big) {
      const s = Math.min(w / 11.5, h / 5), g = s * 0.16, i = k % 9;
      c.beginPath(); c.roundRect(w / 2 + (Math.floor(k / 9) - 1) * s * 3.6 - s * 1.5 + (i % 3) * s + g / 2, h / 2 - s * 1.5 + Math.floor(i / 3) * s + g / 2, s - g, s - g, s * 0.12); c.fill();
    } else {
      const u = w / 7.4;
      c.fillRect(w / 2 - u * 2.75 + (k % 6) * u * 0.93, h / 2 - u * 2.3 + Math.floor(k / 6) * u * 0.93, u * 0.75, u * 0.75);
    }
  }
};

const sudoku: Draw = (c, w, h, big, C) => {
  const s = (Math.min(w, h) * (big ? 0.86 : 0.8)) / 9, x = (w - s * 9) / 2, y = (h - s * 9) / 2;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `${big ? 500 : 600} ${s * 0.62}px ${C.font}`;
  c.fillStyle = C.ink;
  for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) c.fillText(String(((r * 3 + Math.floor(r / 3) + k) % 9) + 1), x + (k + 0.5) * s, y + (r + 0.54) * s);
  for (let i = 0; i <= 9; i++) {
    c.strokeStyle = i % 3 ? C.fig : C.ink;
    c.lineWidth = i % 3 ? 0.6 : big ? 1.8 : 1;
    c.beginPath(); c.moveTo(x + i * s, y); c.lineTo(x + i * s, y + 9 * s); c.moveTo(x, y + i * s); c.lineTo(x + 9 * s, y + i * s); c.stroke();
  }
};

const straus: Draw = (c, w, h, big, C) => {
  allWays ??= Array.from({ length: 79 }, (_, i) => ways(i + 2));
  const most = Math.max(...allWays), m = big ? 40 : 9;
  allWays.forEach((k, i) => {
    const x = m + (i / 78) * (w - 2 * m), y = h - m - (Math.log(k + 1) / Math.log(most + 1)) * (h - 2 * m), p = prime(i + 2);
    c.strokeStyle = p ? C.figacc : C.fig;
    c.lineWidth = big ? 2 : 0.7;
    c.beginPath(); c.moveTo(x, h - m); c.lineTo(x, y); c.stroke();
    c.fillStyle = p ? C.acc : C.ink;
    c.beginPath(); c.arc(x, y, big ? 4.5 : 1.3, 0, TAU); c.fill();
  });
};

export type Picture = { alt: string; caption: string } & ({ draw: Draw } | { src: string; w: number; h: number; credit?: [text: string, url: string][] });

/** By problem slug. A problem without a picture shows the icon of its field in lists. */
export const PICTURES: Record<string, Picture> = {
  collatz: { draw: collatz, alt: "Branching paths of thousands of numbers, all meeting at 1", caption: "Each line is one number on its way to 1. Orange is 27, which needs 111 steps." },
  "ramsey-numbers": { draw: ramsey, alt: "17 points, every pair joined by a dark or orange line", caption: "17 points, every pair joined in one of two colours. No four points share a single colour. With 18 points, some four always do." },
  "wow-signal": { draw: wow, alt: "Signal strength rising to a peak and falling, labelled 6EQUJ5", caption: "The characters are signal strength, 1 to 9 and then A to Z. U is the peak. Background bars are illustrative." },
  "minimal-cell": { draw: cell, alt: "Ring of 473 genes with 149 marked as unknown", caption: "Each line is one gene. Orange marks the 149 with unknown functions. Positions are illustrative." },
  "busy-beaver": { draw: beaver, alt: "First 900 steps of a five-state program, one row per step", caption: "The first 900 steps of the longest-running five-state program. Each row is the tape after one more step. Orange marks where the program is." },
  "matrix-multiplication": { draw: matrix, alt: "27 squares, 23 of them dark", caption: "One square for each of the 27 multiplications in the school method. The best known method does without the 4 pale ones." },
  "p-versus-np": { draw: sudoku, alt: "A finished sudoku grid", caption: "A finished sudoku. Checking it takes seconds: every row, column and box holds 1 to 9." },
  "erdos-straus": { draw: straus, alt: "Number of ways to split 4 over n, for n from 2 to 80", caption: "How many ways 4/n splits into three, for n from 2 to 80. Higher means more ways. Orange marks prime numbers." },
  "voynich-manuscript": { src: "/problems/voynich.jpg", w: 744, h: 1000, alt: "Page of handwritten script around a plant drawing", caption: "A page of the Voynich manuscript. Public domain, via Wikimedia Commons." },
  rongorongo: {
    src: "/problems/rongo.jpg", w: 823, h: 1000, alt: "Wooden tablet covered in rows of small carved figures", caption: "Tablet B, Aruku Kurenga. Photo: Trocad\u00e9ro Museum, in Chauvet, 1935. Resized.",
    credit: [["Wikimedia Commons", "https://commons.wikimedia.org/wiki/File:Rongorongo_B-v_Aruku-Kurenga_(end).jpg"], ["CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0"]],
  },
};

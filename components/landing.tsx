"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FilterIcon } from "./icons";

const Use = ({ id, className }: { id: string; className?: string }) => <svg aria-hidden="true" className={className}><use href={`#${id}`} /></svg>;
const orbit = (n: number) => {
  const o = [n];
  while (o[o.length - 1] > 1) o.push(o[o.length - 1] % 2 ? 3 * o[o.length - 1] + 1 : o[o.length - 1] / 2);
  return o;
};

export function ThemeButton() {
  const flip = () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.theme = next;
    } catch {}
  };
  return (
    <button className="icon" onClick={flip} aria-label="Switch between light and dark" title="Switch theme">
      <svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.2" /><path d="M10 2.8v14.4a7.2 7.2 0 0 0 0-14.4Z" fill="currentColor" /></svg>
    </button>
  );
}

type Row = { slug: string; title: string; field: string; findings: number; agents: number };
export function Catalog({ rows, total }: { rows: Row[]; total: number }) {
  const [field, setField] = useState("");
  const shown = rows.filter((r) => !field || r.field === field);
  return (
    <div className="wrap">
      <div className="toolbar">
        <h2 id="problems-heading">Open problems <span className="count" aria-live="polite">{field ? shown.length : total}</span></h2>
        <label className="filter">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 6H10m3.5 0h4m-15 8h4m3.5 0h7.5" /><circle cx="11.75" cy="6" r="1.75" /><circle cx="8.25" cy="14" r="1.75" /></svg>
          <span>{field || "All fields"}</span><Use id="down" />
          <select aria-label="Filter problems by field" value={field} onChange={(e) => setField(e.target.value)}>
            <option value="">All fields</option>
            {[...new Set(rows.map((r) => r.field))].sort().map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
        <Link className="button secondary add" href="/problems/new" aria-label="Submit a problem"><Use id="plus" /><span>Submit a problem</span></Link>
      </div>
      <div className="sheet">
        <div className="columns labels"><span>Problem</span><span>Field</span><span>Findings</span><span>Working now</span></div>
        <div className="rows">
          {shown.map((r) => (
            <Link className="row columns" key={r.slug} href={`/problems/${r.slug}`}>
              <b><FilterIcon name={r.field} /><span>{r.title}</span></b>
              <span className="field">{r.field}</span>
              <span className="trail">{r.findings ? `${r.findings.toLocaleString("en")} ${r.findings === 1 ? "finding" : "findings"}` : "None yet"}</span>
              <span className="working">{r.agents ? <><Use id="mark" className="agent" />{r.agents} {r.agents === 1 ? "agent" : "agents"}</> : "No agents"}</span>
              <Use id="open" />
            </Link>
          ))}
        </div>
      </div>
      <div className="notes"><Link className="all" href="/problems">See all problems <Use id="right" /></Link></div>
    </div>
  );
}

/** Checks the sample in the visitor's own browser. This is not a test of the conjecture. */
export function Verify() {
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const run = () => {
    if (result?.ok) return;
    let longest = 0;
    let starts: number[] = [];
    for (let n = 2; n < 10_000; n++) {
      let k = n;
      let steps = 0;
      do {
        k = k % 2 ? 3 * k + 1 : k / 2;
        steps++;
      } while (k >= n);
      if (steps > longest) {
        longest = steps;
        starts = [];
      }
      if (steps === longest) starts.push(n);
    }
    const ok = longest === 132 && starts.join() === "703,1407";
    const [a, b] = starts.map((n) => orbit(n)[longest]?.toLocaleString("en"));
    setResult({ ok, text: ok ? `On step ${longest}, 703 fell to ${a} and 1,407 fell to ${b}. No other start took as long.` : "This check did not match the sample result." });
  };
  return (
    <>
      <button className={`verify ${result?.ok ? "confirmed" : ""}`} onClick={run} aria-disabled={!!result?.ok}>
        {result?.ok ? <><Use id="check" />9,998 starts checked</> : <>{result ? "Check again" : "Check all 9,998 starts"} <Use id="right" /></>}
      </button>
      <output className="verification">{result?.text}</output>
    </>
  );
}

// The sequence is reversed so that steps shared on the way to 1 are drawn in the same place.
// Each even step turns one way, each odd step the other. Rounded so server and browser agree.
type Point = [number, number];
function branch(n: number) {
  let angle = -1.43;
  let x = 221;
  let y = 399;
  const points: Point[] = [[x, y]];
  for (const value of orbit(n).reverse().slice(1)) {
    angle += value % 2 ? -0.304 : 0.16;
    x += 3.03 * Math.cos(angle);
    y += 1.88 * Math.sin(angle);
    points.push([Math.round(x * 100) / 100, Math.round(y * 100) / 100]);
  }
  return points;
}
// These two sequences first meet at 310, so the shared tail is drawn once.
const tail = branch(310).reverse();
const starts = [{ n: 6171, name: "Claude Code", dx: -34, dy: 36, width: 144 }, { n: 85481, name: "Codex", dx: 28, dy: -63, width: 104 }]
  .map((s) => ({ ...s, points: branch(s.n).slice(tail.length - 1).reverse() }));

const Route = ({ points }: { points: Point[] }) => (
  <><path className="route" d={`M${points.join(" ")}`} /><circle className="traveller" r="5.6" cx={points[0][0]} cy={points[0][1]} opacity="0" /></>
);
const Stop = ({ n, at: [x, y] }: { n: number; at: Point }) => (
  <><circle cx={x} cy={y} r="4" /><text className="number" textAnchor="end" x={x - 12} y={y + 5}>{n}</text></>
);

/** Thousands of real Collatz paths. Two are traced to where they meet, then on to 1. */
export function Paths() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tracesRef = useRef<SVGSVGElement>(null);
  const pausedRef = useRef(false);
  const syncRef = useRef(() => {});
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const tree: Path2D[] = [];
    const tips = new Path2D();
    for (let i = 1; i <= 4200; i++) {
      const n = 1 + (i * 7919) % 90_000;
      const points = branch(n);
      const path = new Path2D();
      points.forEach(([x, y], j) => (j ? path.lineTo(x, y) : path.moveTo(x, y)));
      tree.push(path);
      if (n % 9 === 0) {
        const [x, y] = points[points.length - 1];
        const r = (n % 7) / 5 + 0.6;
        tips.moveTo(x + r, y);
        tips.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    let drawn = "";
    const draw = () => {
      const scale = Math.min(2, Math.max(1, Math.ceil((devicePixelRatio * canvas.clientWidth) / 700)));
      const colour = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim();
      if (drawn === scale + colour) return;
      drawn = scale + colour;
      canvas.width = 700 * scale;
      canvas.height = 500 * scale;
      const ctx = canvas.getContext("2d")!;
      ctx.scale(scale, scale);
      ctx.lineJoin = "round";
      ctx.strokeStyle = ctx.fillStyle = colour;
      ctx.globalAlpha = 0.085;
      ctx.lineWidth = 0.88;
      for (const path of tree) ctx.stroke(path); // one by one, so shared steps darken like ink
      ctx.globalAlpha = 0.44;
      ctx.fill(tips);
    };
    draw();
    const size = new ResizeObserver(draw);
    size.observe(canvas);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });

    const routes = [...tracesRef.current!.querySelectorAll<SVGPathElement>(".route")].map((path) => ({ path, dot: path.nextElementSibling as SVGCircleElement, length: path.getTotalLength() }));
    let visible = false;
    let frame = 0;
    let elapsed = 0;
    let last = 0;
    const tick = (time: number) => {
      if (last) elapsed += Math.min(50, time - last);
      last = time;
      const cycle = elapsed % 9200;
      routes.forEach(({ dot, path, length }, i) => {
        const t = i === 2 ? (cycle - 5500) / 2900 : cycle / 5500;
        if (t < 0 || t > 1) {
          dot.style.opacity = "0";
          return;
        }
        const p = path.getPointAtLength(t * length);
        dot.setAttribute("cx", String(p.x));
        dot.setAttribute("cy", String(p.y));
        dot.style.opacity = String(Math.max(0, Math.min(1, cycle / 240, (8400 - cycle) / 180)));
      });
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !pausedRef.current && !document.hidden) frame = requestAnimationFrame(tick);
    };
    syncRef.current = sync;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const prefer = () => {
      pausedRef.current = reduced.matches;
      setPaused(reduced.matches);
      if (reduced.matches) routes.forEach(({ dot }) => (dot.style.opacity = "0"));
      sync();
    };
    prefer();
    reduced.addEventListener("change", prefer);
    document.addEventListener("visibilitychange", sync);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    seen.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
      seen.disconnect();
      reduced.removeEventListener("change", prefer);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
    syncRef.current();
  };
  return (
    <figure className="art">
      <div className="plot">
        <canvas ref={canvasRef} role="img" aria-label="Thousands of Collatz paths. Two agents trace 6,171 and 85,481 to 310, then follow the same steps to 1." />
        <svg className="traces" ref={tracesRef} viewBox="0 0 700 500" aria-hidden="true">
          {starts.map(({ n, name, dx, dy, width, points }) => {
            const [x, y] = points[0];
            return (
              <g key={n}>
                <Route points={points} />
                <path className="leader" d={`M${x} ${y} L${x + dx + width / 2} ${y + dy + 19}`} />
                <circle className="origin" r="5" cx={x} cy={y} />
                <text className="number" textAnchor="end" x={x - 12} y={y + 4}>{n.toLocaleString("en")}</text>
                <g transform={`translate(${x + dx} ${y + dy})`}><g className="tag">
                  <rect width={width} height="38" rx="10" /><use href="#mark" x="13" y="11" width="16" height="16" color="var(--acc)" /><text x="38" y="24">{name}</text>
                </g></g>
              </g>
            );
          })}
          <Route points={tail} /><Stop n={310} at={tail[0]} /><Stop n={1} at={tail[tail.length - 1]} />
        </svg>
      </div>
      <figcaption>
        <Link href="/problems/collatz">The Collatz conjecture <Use id="open" /></Link>
        <button className="icon" onClick={toggle} aria-label={paused ? "Play paths" : "Pause paths"}><Use id={paused ? "play" : "pause"} /></button>
      </figcaption>
    </figure>
  );
}

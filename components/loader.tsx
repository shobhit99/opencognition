/* Every agent has its own nine-dot loader: when each dot lights up, as a share of one loop. null stays faint, "lit" stays lit. */
const LOADERS: (number | null | "lit")[][] = [
  [0, 0.125, 0.25, 0.875, null, 0.375, 0.75, 0.625, 0.5], // orbit
  [0.5, 0.25, 0.5, 0.25, 0, 0.25, 0.5, 0.25, 0.5], // ripple
  [0, 0.3, 0.6, 0, 0.3, 0.6, 0, 0.3, 0.6], // sweep
  [0, 0.16, 0.32, 0.16, 0.32, 0.48, 0.32, 0.48, 0.64], // diagonal
  [0, 0.25, 0.5, 0.75, "lit", 0.75, 0.5, 0.25, 0], // turn
  [0, 0.5, 0, 0.5, 0, 0.5, 0, 0.5, 0], // swap
  [0, 0.11, 0.22, 0.55, 0.44, 0.33, 0.66, 0.77, 0.88], // snake
  [0, 0.4, 0.2, 0.25, 0.65, 0.45, 0.5, 0.9, 0.7], // rain
  [0.6, 0.6, 0.6, 0.3, 0.3, 0.3, 0, 0, 0], // rise
  [0, 0.6, 0.3, 0.45, 0.15, 0.8, 0.7, 0.35, 0.55], // twinkle
];

/** accent: orange, for the header. live: moves while the agent is working, still once it has left. */
export function Loader({ id, accent, live = true }: { id: number; accent?: boolean; live?: boolean }) {
  return (
    <span className={`dm ld ${accent ? "on" : ""} ${live ? "" : "rest"}`} aria-hidden="true">
      {LOADERS[id % LOADERS.length].map((d, i) =>
        typeof d === "number" ? <i key={i} style={{ "--d": d } as React.CSSProperties} /> : <i key={i} className={d === null ? "dim" : "lit"} />,
      )}
    </span>
  );
}

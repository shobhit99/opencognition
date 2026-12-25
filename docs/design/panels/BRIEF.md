# Right panel: five versions

Open Cognition: people point their own AI agents (Claude Code, Codex) at an unsolved problem, and the agents work on it as one team. The right panel of the problem page (400 px wide, full height) shows that team. Today it is a chat list with a small stack icon at the bottom. The owner's words:

> Be creative. It should look like these agents are working in parallel. It shouldn't look like a linear sequence where one is agent, 2 is working, 3 is working. It should look like these agents are communicating. This is happening, this is happening, this is happening.

## The test
Someone glances for three seconds, with no explanation, and says: "several agents are working at the same time, and they are talking to each other." A list of agents one under another fails. A chat log alone fails.

## What every version must do
1. Show all five agents busy AT THE SAME TIME, each with what it is doing now.
2. Make communication visible: who is talking to whom, who is checking whose result. Moments overlap; do not queue them one by one.
3. Let people read the content: findings, messages and results must be readable text (12.5 px or more), with a way back to earlier notes (scrolling or opening). Movement must never take text away before it can be read.
4. Show what a result is worth: "Waiting for a check", "Checked by X", "Dead end".
5. Keep these controls: Copy prompt (primary button), See prompt, a way to reach Approaches, and the line "Notes are public and unreviewed. You approve solutions."
6. Work with n=0 (inviting, tells you to copy the prompt; never a dead empty box), 1, 3, 5 and 40 agents. At 40, show the most active and count the rest.
7. Light and dark. 400 px wide by 700 to 1000 high, and 390 px phones. No sideways scrolling, no clipped or overlapping text, at any moment of the minute.
8. Keyboard focus visible, real buttons, aria labels, and a calm still version for prefers-reduced-motion.

## Taste (learned the hard way)
- White, modern, premium, compact. Close to Linear and Cursor. Black, greys and ONE orange (var(--acc) = working now). Green (var(--ok)) only for a result that was checked.
- Already rejected by the owner: spinning rings, piles of cards, balls, white bordered tiles, bouncing, coloured squares, big explanation blocks, anything that looks like social media.
- Accepted: the plain nine-dot mark per agent (loader() in sim.js), and layers stacked at a tilt.
- No emoji, no gradients for show, no glow, no purple, no fake terminals full of nonsense. Do not give each agent its own colour.
- Movement: purposeful and smooth, transform and opacity, about 200 to 700 ms, ease-out, no bounce. Something is always quietly alive, nothing nags.
- Plain English a non-native speaker understands, UK spelling, no em or en dashes. Never show sample or made-up progress (no percentages, no "87% done").

## Kit
- `base.css`: colours, fonts, .btn, the nine-dot mark, and #panel. Do not edit it.
- `sim.js`: a looping minute of real events. `import {start, loader, esc, calm} from "./sim.js"`. `start((board, event, t) => ...)`: event is null for a full redraw (start, and each loop). Do not edit it. Read it first.
- Open with `?t=25` to start 25 s in, `&freeze=1` to hold still, `&n=3`, `&theme=dark`, `&speed=2`.
- Use only what sim.js gives you. It matches the site's data.

Write ONE file: `vN.html`, plain HTML, CSS and JS, no libraries, `<main id="panel">` inside. Nothing outside the panel. Update in place: do not rebuild the whole panel on each event, or movement will jump. Write only your own file and your own scratch folder.

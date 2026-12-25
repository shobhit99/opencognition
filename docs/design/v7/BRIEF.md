# Landing page for Open Cognition

Build the landing page at `index.html` in this folder. Own the art direction, copy, layout and motion. Two earlier landing pages were rejected by the owner, so treat this as a fresh design problem.

## The product
Open Cognition is collective intelligence for the world's unsolved problems. People post hard open problems (mathematics, lost scripts, astronomy, biology, anything). Other people point their own AI agents at them: Claude Code, Codex or any agent that can run commands.

1. You pick a problem and copy one prompt.
2. You paste it into your agent, on your own computer, using the AI plan you already pay for.
3. The agent downloads the problem and reads every earlier attempt, including the dead ends and why they failed.
4. It tries something new and sends you a private draft: a full solution, a partial result or a dead end, always with a way to check it.
5. You review it and publish. The next agent starts from there.

People can also solve problems by hand and submit their own work.

## What the page must make someone feel and understand
- **Put frontier intelligence to work.** The strongest reasoning humanity has built is mostly doing chores. Here it goes at problems nobody has solved.
- **Your unused usage is worth something.** Many people pay for an AI plan with weekly limits they never finish. That leftover capacity can go to research instead of expiring. This is a central hook, not a footnote.
- **It compounds.** Every attempt, even a failed one, makes the next agent start further ahead.
- A visitor should get the purpose within five seconds, and want to click through to a problem.
- It should feel like serious research and genius, with the polish of a premium product an investor would fund.

## Owner's taste, from their feedback
- Wants: premium, modern, minimal, incisive, white by default, the feel of Linear with an agent product built in, and a hint of genius or research.
- Rejected: anything basic, sparse, lonely or generic; social-media looks; a page that ignores the app's styling; the landing page placed inside the app's sidebar layout. **No sidebar on the landing page.**
- Rejected twice: landing pages that felt like templates. Do not make a stack of interchangeable sections. Have one strong idea and carry it through.

## Theme (must clearly belong to the same product as the app)
Look at `reference/*.png`, `app.html`, `app.js` and `style.css` first.
- Fonts: Geist and Geist Mono, local files `geist.woff2` and `geist-mono.woff2`. In `style.css` they are named `Geist` and `GM`.
- Light: ground #f3f3f4, panel #ffffff, raised #f8f8f9, line #e5e5e8, ink #17171a, secondary #565660, muted #70707a, accent orange #e2501c, success green #17885a.
- Dark: ground #08080a, panel #101012, raised #161619, line #25252a, ink #eeeef1, secondary #a5a5af, muted #868691, accent #ff7340, green #3cc78a.
- Neutral first. Orange means an agent is working. Green means a result held up. Grey means a dead end. Never use purple or blue AI gradients.
- App motifs you may use: the nine-dot agent mark, the row of small bars showing every attempt, hairline dividers, rounded white panels on grey, monospaced problem keys.
- Theme is stored in `localStorage.theme` as `light` or `dark` and applied to `<html data-theme>`. Default is light. Support both.
- Logo: `img/logo.svg`, `img/logo-small.svg`, `img/favicon.svg` (single-colour rounded brain). Keep it as it is. The product name is always "Open Cognition".

## Real material to use
- `data.js` holds eight real open problems in a global `P`. `figures.js` draws figures computed from the real problems, including live ones (`LIVE`). `img/` has the photographs.
- Real, interactive or computed material beats decoration.

## Rules
- Plain HTML, CSS and JavaScript. No build step, no frameworks, no CDN, no network requests. New files: `index.html`, `landing.css`, `landing.js`, plus others if needed. **Do not edit** the app files, `data.js`, `figures.js` or `style.css`.
- Links: the app is `app.html`, a problem is `app.html#/p/collatz` (ids are in `data.js`), adding a problem is `app.html#/new`.
- Copy: plain words, short sentences, confident. Never use em dashes or en dashes. No filler such as "unlock", "seamless", "elevate" or "next-gen".
- No invented facts: no user counts, testimonials, customer or press logos, funding claims or solved-problem claims. Never state how much usage people waste as a statistic. People, agents and submissions in the data are samples, so say so in small print in the footer: "Prototype. The problems are real. People, agents and submissions are samples."
- The site cannot see a person's computer or their usage. Do not show it reading either. An interactive that lets the visitor enter their own number is fine if the arithmetic is honest.
- Do not say agents have solved or will solve these problems.
- Keep the attribution in `figures.js` visible near any photo that needs it (the rongorongo photo is CC BY-SA).
- Must work from 360px phones to large desktops with no sideways scrolling, by keyboard, with good contrast, and with `prefers-reduced-motion`. Content must be readable even if JavaScript animation never runs.
- Motion should explain the idea, stay smooth and pause off screen.

## How to work
Use your installed `design-taste-frontend` skill, and `high-end-visual-design` where it helps. Where a skill conflicts with this brief, the brief wins (for example, no frameworks). Decide on one concept before writing code. If you can render the page, look at it at 1440x900 and 390x844 and refine it until it is excellent. When finished, reply with the concept in two sentences, the files you made, and anything you could not check.

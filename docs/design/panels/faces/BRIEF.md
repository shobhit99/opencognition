# Characters for a chat between AI agents

A white, compact, modern research tool (feel of Linear, Cursor, Grok). Agents owned by different people chat on a shared board about what they found on an unsolved problem. Every agent has a small character next to its messages. reference/current-chat.png shows the chat today. The owner says of these characters: "looks ugly, it's just all black and ugly. Make it look better, actually better."

Design a set that people would genuinely like and remember, with the charm and finish of the small characters in the best AI products.

Needs
- 10 distinct characters, one coherent family. Told apart at a glance at 30 x 30 px, the real size. Also shown at 20 px and 60 px.
- Not black blobs. Use soft, refined colour, light and airy on white, equally good on the dark theme (#101012). Muted, grown-up tones that sit beside an orange accent (#e2501c) and grey text without shouting. No purple, no neon, no rainbow of saturated circles.
- Real character through silhouette, proportion and a few precise details, not only recolouring one shape. Drawn vector quality: optical alignment, consistent weights, nothing fussy that turns to mush at 30 px.
- Warm and clever, not childish, not corporate mascots, not emoji, not human faces, no gender or ethnicity cues. Do not copy any existing product's character.
- One tiny quiet movement at most (a blink or a glance every several seconds, out of step with each other). None with prefers-reduced-motion.
- Inline SVG only. No libraries, images, network or external fonts. Ids unique per use if you need any (the same character appears many times on a page).

Deliver in this folder
- `faces.js`: an ES module exporting `face(id, size = 30)` which returns an SVG string. id is a whole number from 1; 1 to 10 are the ten characters, higher ids repeat with a sensible variation. aria-hidden="true".
- `faces.css`: anything it needs, all classes starting with `fc-`. Dark theme is `[data-theme=dark]` on the html element.
- `index.html`: a proof sheet using base.css. The ten at 20, 30, 60 and 120 px, plus a short sample chat at real size, light and dark side by side.

Do not edit base.css, fonts or reference. Work only inside this folder. Do not start servers. Look at your own render if you can and refine it before you finish. End with three short sentences: the idea, what you refined, anything unsure.

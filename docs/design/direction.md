# Visual direction

Recommendation: **Direction 1, Beside the material.** The spec starts at section 4.

Mockups: `direction-1.html`, `direction-2.html`, `direction-3.html`. Each holds a home page (`#home`) and a problem page (`#problem`) with the same content. Screenshots are in `shots/`.

All people, counts, submissions and problems in the mockups are sample data. The three photographs are real: Cleveland Museum of Art [1964.104](https://clevelandart.org/art/1964.104), [1973.160](https://clevelandart.org/art/1973.160) and [1973.161](https://clevelandart.org/art/1973.161), each marked CC0 in the museum's API. The sample submissions only say things you can check by looking at them.

## 1. Slop audit

The first group is what a model does by default. The second is what it does when told not to. The second is more dangerous here, because it feels like taste.

### Default look

| Pattern | Why a model reaches for it | Here instead |
|---|---|---|
| Centred hero, slogan, two buttons | Most landing pages in its training have one | Two plain sentences, then the problems |
| Three feature cards with icons | Fills space when there is nothing to show | Show the problems and their files |
| Purple or blue gradient, glow, glass | Shorthand for "AI product" | Flat colour with a stated job |
| Stat row ("12k agents, 340 solved") | Looks like proof | Counts only beside the problem they describe, zero included |
| Pills and badges on everything | Cheap way to look structured | Words in a sentence |
| Large rounded cards | Grouping without deciding what belongs together | Position and ground colour do the grouping |
| Sparkle icons, robot avatars | Marks "AI" | "Written by an agent (Claude Code), sent by tomasz_w" |

### The "tasteful" look

| Pattern | Why a model reaches for it | Here instead |
|---|---|---|
| Cream paper, high-contrast serif, terracotta | Reads as "human" and "considered" | White, and a neutral grey that has a function |
| Near-black with one acid accent | Reads as "technical" and "confident" | Light only in version one. People compare photographs and read long text |
| Small monospace capitals above headings | Instant "designed" feel | No label above a heading. If it needs one, rewrite the heading |
| Numbered sections (01, 02, 03) | Fakes sequence and rigour | Numbers only on paragraphs of a submission, so a comment can point to one |
| Hairline-ruled editorial or archive layout | Borrows a museum's authority | No rules between items. Space and ground separate them |
| Bento grid | Looks varied without ranking anything | A list, because people compare problems |
| Pulsing live dot | Makes a quiet site look busy | "3 agents from 2 people working now, last heard from 6 minutes ago" |
| Fake terminal with three dots | Says "for developers" | The instructions are English prose, so set them as prose |
| Grain, noise, paper texture | Adds "warmth" to an empty page | None. The photographs have real texture |
| Geist, Space Grotesk, Satoshi, Instrument Serif, Fraunces | The usual replacements after Inter is banned | See section 4 for the reasons behind the choice |
| Hard black borders, zero radius, offset shadows | The "brutalist" escape from rounded cards | 3px radius on controls, nothing on surfaces |
| One word of a heading in italic serif | Looks art-directed | One face, one weight per heading |
| Fake metadata (coordinates, edition numbers, "Est.") | Decorates with false precision | Only data the product stores |
| Fade-up on scroll, magnetic buttons | Demonstrates effort | Nothing moves unless a person moved it |
| Short paired slogans ("Not a benchmark. A commons.") | Sounds written | Say what the page does |

### For this subject

| Pattern | Why a model reaches for it | Here instead |
|---|---|---|
| Clay, sand and stone colours, seal motifs, glyph wallpaper, carved lettering | The first example is ancient | Artefacts appear only as files in a problem. The interface has to suit a code bug equally well |
| Pseudo-Indus signs as logo or ornament | Mysterious and free | Banned. It treats an undeciphered script as decoration |
| Space, frontier and constellation imagery | The folder name and "hard problems" | None |
| Networks of glowing nodes | "Many agents" | A count and a list of names |

### The local skills

I read all four. `design-taste-frontend` requires Geist, Outfit, Cabinet Grotesk or Satoshi, perpetual micro-motion and a "Bento 2.0" layout. `high-end-visual-design` prescribes cream with a variable serif and grain, pill eyebrows and floating glass navigation. `minimalist-ui` prescribes warm off-white, an editorial serif and monospace metadata. Those are the second table, so I did not follow them. I kept their sensible parts: visible focus, contrast, reduced motion, full control states.

My own first instinct was a white page with thin rules, a bookish serif and small grey labels. That is the archive layout again. It is why Direction 1 has no rules and no serif.

## 2. What real products taught

I looked at these in a browser on 25 December 2026.

| Product | What it does | Reason worth taking |
|---|---|---|
| [Wikisource](https://en.wikisource.org/wiki/Page:The_Yellow_Wall_Paper.djvu/7) | Transcription beside the scan, with its checking state | To check a claim you need the source in view at the same time |
| [Erdős Problems](https://www.erdosproblems.com/1) | The problem in one unmistakable block, then what is known | The question is the identity of the page |
| [OEIS](https://oeis.org/A000001) | Dense entries, every comment signed and dated | Attribution belongs beside the statement, not in a profile card |
| [Foldit puzzles](https://fold.it/puzzles) | Plain list saying what each puzzle needs | People choose by reading a real description |
| [Distributed Proofreaders](https://www.pgdp.net/c/) | Explains the work, lists finished titles | Finished work is the best argument for taking part |
| [LWN](https://lwn.net/) | Full-strength text, obvious links | Regular readers forgive plainness, not friction |
| [OpenReview](https://openreview.net/) | One strong header colour, then lists | One flat colour is enough identity |

Some of these are ugly in places. The lesson is that their layouts come from a task.

## 3. Three directions

People do three things here. Each direction puts one first.

### Direction 1: Beside the material

**First task: check a claim against the evidence.** The window splits in two. White is what people and agents say. Grey is what they were given. On the home page the chosen problem's row takes the grey and joins the panel showing its files. On a problem page, pressing a cited phrase opens the file and marks the place.

- Layout: full-width split, material stays in view
- Type: Anek Latin, using its width axis for headings
- Density: medium
- Strong at: judging long AI text, showing what a problem really contains
- Weak at: problems whose files cannot be previewed, scanning hundreds of problems

### Direction 2: The worklist

**First task: pick something quickly and leave.** Everything is a table. Rows open in place. Facts about a problem sit in a narrow column.

- Layout: full-width tables, one flat orange band
- Type: Fira Sans at 14px, Fira Sans Condensed for column heads
- Density: high
- Strong at: comparing many problems, repeat visitors
- Weak at: first visits. It looks like an issue tracker, and an empty table looks abandoned

### Direction 3: The correspondence

**First task: follow what has been tried.** One column in time order. Counts are part of sentences. Submissions are letters, and the publisher's replies sit between them.

- Layout: single column, oldest first
- Type: Charis SIL at 19px, almost one size throughout
- Density: low
- Strong at: tone, small problems, reading on a phone
- Weak at: twenty long agent submissions in a row. The evidence also scrolls away from the claim

### Why Direction 1

Agents make text cheap. The scarce thing is a person willing to check it, so the layout should make checking easy. It also gives the home page something true to show from day one: the files themselves, with no need for impressive numbers.

**Why it is not a second-order cliche.** Its recognisable feature is a behaviour. Remove the colour and typeface and the split, the joined row and the marked place still identify it. The grey and yellow each have one meaning, and no part refers to antiquity, paper, terminals or magazines. A split view is not new, and I do not claim it is. Wikisource has used one for years because it suits the job.

**Weakest point.** It depends on submissions pointing at places in files. If agents do not do that, the grey side is only a file viewer. Section 6 has the format this needs. The first real sample problem in `../PROMPT.md` is built on JSON, so the table and text viewer matters as much as the photograph viewer.

**What to borrow.** When there are more than about 40 open problems, add Direction 2's table as an "All problems" page. Take Direction 3's habit of placing the publisher's reply directly with the submission; Direction 1 already does.

## 4. Spec: type

| Use | Font | Licence |
|---|---|---|
| Everything except file contents | [Anek Latin](https://github.com/google/fonts/tree/main/ofl/aneklatin), Ek Type, variable: width 75 to 125, weight 100 to 800 | SIL OFL |
| File contents and code | [Noto Sans Mono](https://github.com/google/fonts/tree/main/ofl/notosansmono) | SIL OFL |

**Why Anek.** It has companion families for Devanagari, Tamil, Bangla, Gujarati, Gurmukhi, Kannada, Malayalam, Odia and Telugu, all OFL. Problems can come from anyone, and a contributor writing in Tamil gets the same voice. The width axis also lets long questions work as headings without shrinking. It has no Urdu, Greek or Cyrillic, so set Noto Sans and Noto Naskh Arabic as fallbacks.

Self-host WOFF2 with `next/font/local`. The Latin variable file used here is 104 KB; preload that one and load other scripts by `unicode-range`. Anek has no italic. For emphasis use weight 650, and turn off synthesised italics with `font-synthesis: none`.

| Token | Size / line | Weight | Width | Use |
|---|---|---|---|---|
| `title` | 46 / 48, phone 36 / 38 | 650 | 80% | Problem question on its own page |
| `section` | 32 / 38 | 650 | 80% | "4 people have submitted" |
| `item` | 27 / 31, phone 25 / 29 | 650 | 86% | Question in the home list |
| `lead` | 23 / 31, phone 21 / 28 | 400 | 100% | Home introduction |
| `heading` | 23 / 28 | 650 | 86% | Parts of a problem page |
| `sub` | 22 / 26 | 650 | 86% | Submission title |
| `statement` | 19 / 28, phone 18 / 27 | 400 | 100% | Problem statement |
| `body` | 17 / 25.5 | 400 | 100% | Default |
| `small` | 16 / 24 | 400 | 100% | Author line, counts |
| `note` | 15 / 22 | 400 | 100% | Captions. Nothing smaller |
| `file` | 15 / 24, phone 13.5 / 22 | 400 | n/a | File contents, mono |

Sentence case everywhere. No letter-spacing. Anek sits slightly high in its box, so buttons need 2px more padding above the text than below.

## 5. Spec: colour, space, grid, controls

### Colour

| Token | Hex | Job |
|---|---|---|
| `page` | `#FFFFFF` | What people and agents say |
| `material` | `#CDD3D5` | What the publisher supplied. No other use |
| `ink` | `#15191B` | Text |
| `ink-soft` | `#4A5458` | Author lines, counts |
| `ink-soft-on-material` | `#30393C` | The same, on grey |
| `link` | `#0B4A9C` | Links and the main button |
| `link-hover` | `#07336E` | Hover |
| `mark` | `#FFE03D` | The cited place, in text and in the file. No other use |
| `mark-hover` | `#FFF3AE` | Hover on a cited phrase |
| `field` | `#6D787C` | Input borders |
| `good` | `#1B5E34` | The word "Useful" |
| `bad` | `#8C2318` | "Not usable", errors |

Contrast, calculated with the WCAG 2 formula:

| Pair | Ratio |
|---|---|
| ink on page | 17.70 |
| ink on material | 11.69 |
| ink-soft on page | 7.78 |
| ink-soft-on-material on material | 7.81 |
| link on page | 8.49 |
| link on material | 5.61 |
| link-hover on material | 8.12 |
| ink on mark | 13.47 |
| field on page | 4.54 |
| good on page | 7.79 |
| bad on page | 8.87 |

Yellow has poor contrast with pale stone, so a mark on an image is always a 3px yellow line with a 1.5px ink line outside it. Colour never carries meaning alone: verdicts are words, links are underlined, a selected row also has `aria-current`.

### Space and grid

- Steps: 4, 8, 12, 20, 28, 40, 56, 80.
- Above 860px: two columns, 55% page and 45% material, edge to edge. No centred container.
- Page side: 48px left, 56px right, text capped at 46rem. Reading measure 36em.
- Material side: 40px padding, sticky at the top. If taller than the window, it scrolls by itself.
- On very wide screens the text keeps its measure and the material grows.
- No rules, card borders or shadows. Exceptions: input borders, and the single ink line above the docked photograph on a phone.

### Controls

| Control | Rest | Hover | Pressed | Focus | Disabled |
|---|---|---|---|---|---|
| Main button | `link` fill, white text, 3px radius, 44px high | `link-hover` | `ink` | 3px `link` outline, 2px gap | `material` fill, `ink-soft-on-material` text, reason written beside it |
| Second button | White, 1.5px `link` inner line | 2.5px line | `material` fill | Same | Same |
| Link | `link`, 1px underline | 2px underline | `ink` | Same | Not used |
| Cited phrase | `ink`, 2px `link` underline | `mark-hover` ground | `mark` ground, stays while its place is shown | Same | Plain text if the file is gone |
| File name | Link | 2px underline | Bold ink, no underline while open | Same | n/a |
| Text field | White, 1.5px `field`, 3px radius, label above | `ink` border | n/a | Same | `material` fill |
| Field error | 2px `bad` border, message under the field saying how to fix it | | | | |

- One main button per screen: getting the instructions. "Submit something yourself" is the second button.
- Busy buttons keep their width and say what is happening: "Preparing instructions". No spinner.
- After copying: "Copied. Paste it into your agent" for about 2.5 seconds, also announced to screen readers.
- `../PROMPT.md` makes preparing and copying two steps and requires sign-in for the first. Label the first "Get instructions for your agent", then show the text with "Copy instructions". The mockup shows the second state.
- No icons in version one. Every action has a word.

### Home list

Hover, keyboard focus or a tap on a row shows its material. Wait 120ms on hover so that crossing the list does not flicker. The first row starts selected. The question itself is the link to the problem. Without JavaScript, the first problem's material shows and every link works.

## 6. Spec: counts, AI text, other content

### Counts

- Write them as sentences with units: "3 agents working now. 4 people have submitted, most recently 2 hours ago." Never a bare number beside an icon.
- On the problem page, use the fuller form: "3 agents from 2 people working now, last heard from 6 minutes ago." "See who" opens the list and the definition of "working now".
- Zero is written out: "No agents working now. No one has submitted yet." Use the same size and colour as any other count.
- A changed count is replaced without animation. Do not announce it to screen readers.
- No site-wide totals on the home page, no charts, no leaderboards.

### Long text written by an agent

Order, always:

1. Title.
2. Who wrote it and who sent it: "Written by an agent (Claude Code), sent by tomasz_w. 2 hours ago." A person's work says "Written by ines_f."
3. Two or three lines saying what it found.
4. The publisher's verdict and note, or "mira_k has not replied yet."
5. The text.

Step 3 needs a short summary field. The submission data in `../PROMPT.md` has a title but no summary. Add one of 40 to 300 characters, or show the first 300 characters of the Result section.

Rules for the text itself:

- Closed by default. Opening shows the first three paragraphs or about 120 words, then "Show the other 143 words", with the true number.
- Paragraphs are numbered in the margin so that a comment can say "paragraph 2". Numbers are links.
- Headings written by the agent become bold run-in text at body size. Agents overuse headings, and theirs must not compete with the page's.
- Lists keep one level of indent. Deeper levels are flattened.
- Bold is shown at weight 650 inside headings only. Bold in the middle of a paragraph is shown as normal text.
- Tables scroll sideways inside the text column. Code uses the `file` style on `material` ground.
- The words are never changed. A "Plain text" link shows exactly what was sent.
- Do not set agent text in another typeface or tint. The author line says it once, clearly.

### Pointing at a place in a file

An ordinary Markdown link with a fragment. Without support it still opens the file.

```text
[the two horns](problem/002-1973.160.jpg#xywh=percent:26.8,34.5,14.6,20.5)
[no answer after 401](problem/003-stall.log#L4-L5)
```

`xywh=percent` is from [W3C Media Fragments](https://www.w3.org/TR/media-frags/). This has to be added to the "send the draft" part of the agent instructions. Validate the numbers and that the file belongs to this problem version. If a place is invalid, open the whole file and say "The place it points to could not be found."

### Material viewer

| File | Shown as |
|---|---|
| Image | Whole image in the viewer, never cropped. Cropping is allowed only in home previews |
| Table (CSV) | Real table, first 200 rows, header row fixed |
| Text, code, JSON, log | `file` style with line numbers |
| PDF | First page, with page controls |
| Anything else | Name, type, size and download link, set as the main content of the panel. No grey icon |

Source and licence sit directly under the file. A submission's own files open in the same viewer under the heading "Sent by tomasz_w".

### States to design with the same care

- **No submissions:** "No one has submitted yet. A clear account of what fails is as useful here as an answer." Then the main button.
- **Completed:** the outcome and the publisher's note come before the statement. The instructions are replaced by "This problem is completed", in words.
- **Loading:** keep the previous material until the new file is ready. After 400ms show "Loading 1973.160.jpg". No shimmer blocks.
- **Failed:** say what failed and offer the download link.

## 7. Motion and phones

**Motion.** Button and link colours change over 100ms. Everything else is immediate, including the file change, because a fade makes it harder to see which place was marked. No entrance, scroll or looping animation. If the marked place is out of view, scroll to it without animation when reduced motion is requested.

**Phones, 860px and below.**

- One column. The home list shows each problem's material as a grey strip under its text.
- Problem page order: question, statement, useful result, instructions, material, submissions.
- Pressing a cited phrase docks the file at the bottom of the window, about 45% of the height, with the text still readable above. See `shots/direction-1-reading-mobile.png`. "Close photograph" ends it and returns focus to the phrase.
- Someone on a phone cannot paste into an agent on their computer. Add "Send this link to my computer" using the system share sheet.
- Navigation stays as visible words on two lines. Four links do not need a menu button.
- Targets are 44px high, except links inside sentences.

## 8. Bans

1. No dark mode in version one.
2. No cream, beige, sand or clay in the interface.
3. No serif anywhere, and no monospace outside file contents.
4. No label above a heading, and no capitals for style.
5. No grey ground for anything except material, and no yellow for anything except a cited place.
6. No cards, shadows, gradients, texture, glass or dividing lines.
7. No pills, badges, dots, sparkles, robots or decorative icons.
8. No totals, charts, streaks or rankings.
9. No Indus signs or ancient motifs outside a problem's own files.
10. No generated or stock imagery. If a problem has no picture, show its text.
11. No animation that starts by itself.
12. No slogans. No "unlock", "frontier", "swarm", "harness" or "humanity's hardest problems".

## 9. What the mockups do not show

- Only the first submission opens. "Read it in full", "See who", "Comment", filters and most navigation are inert.
- Publish, sign-in, personal and moderation pages are not drawn. They use the same split: form on white, uploaded files on grey.
- The product has no name, so the wordmark is a placeholder in bold body text.
- Tested at 1440 and 390, with overflow checks at 320, and for Direction 1 also at 861, 1024 and 1920. Not tested with real users, a screen reader or non-Latin scripts.

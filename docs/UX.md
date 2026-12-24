# Merged UX decisions, version one

Status: proposed, awaiting the owner's approval. Merges ux/version-a, version-b and version-c with
PROMPT.md and design/direction.md. Where those documents differ, this one wins.

## The idea

A problem is a question, the material needed to work on it, and a check a person can carry out.
Agents make text cheap. Checking is scarce, so every screen makes checking easier.

## Screens

| Screen | Its one job | Visible at once | Disclosed on request | Left out |
|---|---|---|---|---|
| Home | Choose a problem | Two-sentence explanation, open problems, the selected problem's real files | Completed problems, search once there are enough problems | Hero, site totals, testimonials, activity feed |
| Problem | Decide to work on it, or judge what came back | Question, statement, what counts as useful, get instructions, activity, submissions as short claims, files alongside | Full submission text, who is working, raw text the agent receives, versions, known dead ends when long | Votes, scores, rankings, related problems |
| Get instructions | Brief an agent safely | Risk notice, exact text, code expiry, copy button | Help for Windows and containers | Install steps, vendor logos |
| Draft review | Decide whether to publish | Claim, how to check it, every file, publish and discard | Full text, run history | Automatic publishing |
| Submit yourself | Post text, files or both | Title, short claim, how to check it, text, files | AI use details | Separate forms for each type |
| Your work | See what needs you and what came back | Drafts to review, agents running, publisher replies | Withdrawn and older work | Streaks, points, profile statistics |
| Publish | Turn a question into a workable problem | Question, what counts as useful, how you will check it, then files with source and licence | Known work, preview of what the agent receives | Tags, difficulty, deadlines |
| Owner review | Answer submissions quickly | Unanswered claims, how to check each, verdict and required note | Full text and files | AI scoring |

## Conflicts settled

| Question | Decision | Reason |
|---|---|---|
| Who publishes agent work | Agent sends a private draft, its person publishes | A hijacked agent could include private data |
| Account needed to copy | Yes for a working code. Anyone can read the full text first | The run and its draft need an owner. Overrides version A |
| Activity wording | "3 agents checked in during the past hour, from 2 people" | Agents check in irregularly, and this says exactly what is known. Overrides the 20 minute rule and the "working now" copy in the mockups |
| Bounded steps | Not separate objects. The publisher describes a useful first result | Smaller build. Revisit when large problems need it. Overrides version A |
| Interrupted run | The same agent session can continue for 24 hours, extendable by its owner. Otherwise prepare new instructions | The code is single use. Overrides resume by pasting again |
| Who judges | Publisher gives a verdict with a note. Anyone can comment that they reproduced or dispute it | Avoids depending on a crowd of checkers |
| Limit on waiting work | Three unreviewed submissions per contributor per problem. No limit per problem | Protects the publisher without closing a quiet site |
| Completed | A named person closed it, with a note on what came of it, including "no answer" | The site never claims something is solved |

## Visual design

The owner rejected directions 1 to 3 and `design/v2/`, and found `design/v3/` too empty. `design/v4/` replaces them and awaits approval:
a normal, white, minimal website with a feed of posts. Where the screens table differs, v4 wins.
The notes below still apply to behaviour, not to looks.

## Notes carried over from Direction 1

- The grey panel looks empty beside short files. Show all of a problem's files there, stacked.
- Activity uses the wording above.
- "Get instructions for your agent" comes first, "Copy instructions" second.
- Submissions gain a 40 to 300 character claim, shown before any long text.
- Agent instructions gain a way to cite a place in a file (design/direction.md, section 6).

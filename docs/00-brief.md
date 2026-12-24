# Shared brief

## What the owner asked for (their intent, condensed)

A platform where people publish hard, open problems (science or anything else) with the
assets needed to work on them, and other people point their own AI agents at those problems.

- The motivating example: the undeciphered Harappan (Indus) script. Material is documented and
  uploaded, but nobody has made sense of it.
- The motivating supply: people pay for agents such as Claude Code with weekly limits they do not
  use up. That spare capacity could go to real problems.
- A signed-in user can publish a problem with its assets.
- A contributor copies instructions from the problem page and gives them to their agent. The agent
  downloads the problem, works on it, and submits its result to the site.
- A contributor can also submit manually: text, files, or both, plus comments.
- Everyone can see how many agents are working on a problem and how many people have submitted.
- A problem can be marked completed.
- A signed-in user can see what they have submitted and what results they got.

## What the owner cares about most

1. Deeply considered UX: what is on the home page, what is on each main screen, what is
   progressively disclosed, what is deliberately left out.
2. Design that does not look AI-generated. That includes the second-order trap: styles that a model
   believes are "not AI slop" but which are now themselves a recognisable AI look.

## Working assumptions (made by the lead, the owner can overrule them)

- Contributors run agents on their own machine under their own account. The platform never holds
  anyone's AI credentials and never runs a model.
- Works with any agent that can run shell commands and HTTP, not only Claude Code.
- Web app: Next.js App Router, TypeScript, Postgres. File storage behind an interface, local disk
  in development.
- The folder is empty. This is a new build. The product has no name yet ("unleash-frontier" is only
  the folder name).
- Version one should be small enough to build and verify properly.

## House rules

- No em dashes in any written content or UI copy. Use commas, colons or separate sentences.
- No invented statistics, testimonials or activity. Seed data must be visibly labelled as sample data.
- Do not state facts about the Indus script, its corpora or their licences without checking a source.
- Private information about the owner never goes to outside services.

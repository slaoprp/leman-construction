---
name: fabrique--feedback
description: Close the loop after a piece of work — write what broke into the Fabrique (second brain), record the guard it produced, and say what the template still lacks
---

The work is done, or about to be. Before handing it back, close the loop that
used to stop at the repository.

There are three places, and each holds a different thing:

- **this repository** holds the *guard* (`scripts/audit-*.mjs`, a hook, a test);
- **the Fabrique** (`30_KNOWLEDGE/Fabrique/` in the Obsidian vault, path in
  `scripts/fabrique/vault.mjs`) holds the *reason* — the failure that made the
  guard necessary, its real status, and whether the template inherits it;
- **the template** (`TEMPLATE_NAME` in `scripts/fabrique/vault.mjs`) holds the *copy* the next projects start from.

A guard whose reason is written nowhere becomes folklore. A reason whose guard
is not in the template dies with this project. `pnpm audit:fabrique` and
`pnpm blueprint:export` are the two machines that keep this honest; this skill
is the human step between them.

## 1. Look back — was there anything worth recording?

Read what this session actually did: `git diff --stat`, `git log` since the
session started, and the conversation itself. Look for exactly two kinds of
events:

- **a failure**: something broke, a check went red for a real reason, a defect
  lived *between* two artifacts, a rule from `CLAUDE.md` was violated and
  caught late;
- **a guard**: a new or hardened `scripts/audit-*.mjs`, a change under
  `.claude/` or `scripts/hooks/`, a new line in `scripts/verify.mjs`, a
  `DEBT`/`EXCEPTIONS` entry with its reason.

If there is neither, say "rien à consigner" and stop. **Do not write a note
about an ordinary session.** The Fabrique's entry rule is "no guard without a
named failure"; a doctrine fed on every session turns into the recueil de
bonnes pratiques it was built to replace.

## 2. Write the failure note in `retours/`

One dated note, in French, `retours/YYYY-MM-DD-<slug>.md`, with the vault's
frontmatter:

```
---
tags: [fabrique, retour]
date: YYYY-MM-DD
projet: <the project name from .claude/project.json>
cout: "what it cost, in one line — screens down, a CI rerun, a lost afternoon"
---
```

Then the story: what was observed, what the actual cause was, why nothing
caught it earlier, and what now catches it. Name files and commands. Link the
guard note with `[[...]]`. If the day already has a note, extend it.

## 3. Write or update the guard note in `1. Garde-fous/`

One note per mechanism, French, with the frontmatter the vault's dashboard reads:

```
---
tags: [fabrique, garde-fou]
statut: exécutable | manuel | souhaité
branché: "where it runs by itself — pre-commit, CI, Stop hook, aucun"
commande: "pnpm audit:xxx"
panne_evitee: "one line"
template: "oui | non | souhaité — with a word on the state of the copy"
origine: "project and date"
---
```

`statut` is what a machine really holds, not what is intended. `commande`
must name a script that exists — `pnpm audit:fabrique` checks it, and a
`pnpm audit:dependances` that never existed is why. Body: what it verifies,
the failure it avoids, and **what it does not see** — that last part is the
most valuable line of the note.

## 4. Prove the two lists agree

Run `pnpm audit:fabrique`. It must be green on the machine that carries the
vault. If it is red, the note or the script is wrong — fix the one that lies.

## 5. Say what the template still lacks

Run `pnpm blueprint:export:dry`. Report what would be ported, and what the
Fabrique marks "template: oui/souhaité" that the manifest does not carry.

Opening the pull request (`pnpm blueprint:export`) is outward-facing: ask the
person before doing it, and never push directly to the template.

## Language

The notes go into the vault and are French prose, like the code comments. This
file and everything under `.claude/` is English; `pnpm audit:instructions`
enforces it.

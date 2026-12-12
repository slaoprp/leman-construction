---
description: Turn a failure into a permanent guard, and prove that it catches
argument-hint: <what just broke>
---

Something broke: **$ARGUMENTS**

Do not just repair it. A repair holds for one instance; what we are after is
that the whole **class** stops being possible.

Work through these six steps in order, and say what you found at each one.

## 1. Name the class, not the instance

What actually failed? Not "button X did nothing", but the shape of the defect:
*two artifacts each correct on its own, drifting apart*; *a wait watching the
wrong signal*; *a name declared twice*; *an instruction file in the wrong
language*.

If you cannot name the class, you cannot look for it elsewhere — and step 2 is
the one that pays.

## 2. Find EVERY other site of the same shape

This is the step that gets skipped, and it is the one that costs.

On 2026-09-04, `waitForTenant` was fixed in `invitation.spec.ts` in the morning.
The identical defect, word for word, stayed in `billing.spec.ts` and turned CI
red that afternoon. The lesson was already written in `CLAUDE.md`. It was not
applied to the second file because nobody looked.

Search for real — `grep`, `rg`, by shape rather than by name. Then **say how many
sites you found**, including zero.

## 3. Write the check

Pick the support that matches what is actually verifiable:

- a **test** when the defect lives inside one function;
- an **audit** (`scripts/audit-*.mjs`, `pnpm audit:*`) when it lives *between*
  two files — where nearly every defect in this repository lives;
- a **declared debt line** when fixing it is a project of its own, with the
  reason written out, as in the `DEBT` map of `audit-structure.mjs`.

If none of that is machine-checkable, say so plainly rather than adding one more
sentence to `CLAUDE.md` and hoping it gets read.

## 4. PROVE that it catches

An unproven guard does not count. Reintroduce the defect, run the check, **show
the red**, then restore and show the green.

This is not a formality. `audit:ux` shipped 4 false positives out of 24 in its
first version, and an audit that cries wrongly stops being read within weeks.

Check the other direction too, where it applies: that it does not stay green on
a case it should catch, and that it is not green **on nothing** — zero files
scanned is the most common false green there is.

## 5. Wire it where it cannot be forgotten

`pnpm verify` (the floor, run by the Stop hook — only if it costs under two
seconds), `.husky/pre-commit`, or `.github/workflows/core-tests.yml`.

And a `pnpm` shortcut at the root, always, as `CLAUDE.md` requires.

## 6. Write the reason INTO the file

In French, at the top of the check: the failure it came from, why it was not
caught earlier, and **what the guard does not see**.

That last part matters most. `audit:ux` states outright that it believes the
code, and that a `@click` pointing at a route returning 404 looks alive to it.
Without that, its green would come to read as "everything works", which is worse
than no guard at all.

## 7. Close the loop — `/fabrique--feedback`

A guard that lives only here dies with this project. Run `/fabrique--feedback`:
it writes the failure into the Fabrique (`retours/`), records the guard with
its real status (`1. Garde-fous/`), proves the two lists agree
(`pnpm audit:fabrique`), and says what the template still lacks
(`pnpm blueprint:export:dry`).

## Language

Code identifiers, file names and script names are English. Comments, commit
messages, PR descriptions and user-facing strings are French — see `CLAUDE.md`.
Instruction files themselves (`CLAUDE.md`, everything under `.claude/`) are
written in English; `pnpm audit:instructions` enforces that.

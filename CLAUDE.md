# Lower League — session context

Read this first, every session. It exists so a new agent session resumes with
the same product intent instead of re-deriving it.

## What this is

A casual browser-based football **squad-building roguelike**. Start with a weak
club in Division 10, climb to the Champions League. Matches are an *automated
evaluation of squad-building decisions*, not a match you control.

> Build the best team you can with the opportunities you're given, not the team
> you originally planned to build.

**This is not a Football Manager clone.** Do not add contracts, wages, morale,
injuries, training facilities, agents, tactical micromanagement, or multiplayer
unless a playtest demonstrates one is necessary.

## Required reading order

1. `docs/HANDOFF.md` — the comprehensive product/design handoff. Authoritative
   for **product intent**; *not* authority to overwrite newer repo decisions.
2. `AGENTS.md` — engineering and completion rules. Follow these.
3. `docs/DESIGN_PRINCIPLES.md` — the project constitution.
4. `docs/decisions/` — the decision log. `006` is the current assessment.
5. `docs/STRATEGIC_VALIDATION.md` + `docs/SIMULATION_BASELINE.md` — what the
   simulations actually measured.

The repository is authoritative for **what is implemented**. The handoff is
authoritative for **why**. When they disagree, trust the code and say so.

## Verify before you reason

```bash
git status && git log --oneline -5
npm test                  # expect: 51 passed (13 files)
npm run build             # tsc -b && vite build
npm run simulate:baseline  # Phase 2.1 engine baseline
npm run simulate:strategic # Phase 2.2 strategy experiments
npm run dev               # play it
```

## Current state (2026-12-26)

Phase 1, 2, 2.1 and 2.2 are implemented on `feature/phase-1-playable-squad`.
`main` holds only the documentation bootstrap. A full Division 10 season is
playable end to end.

**The validated core problem:** `src/game/match.ts` collapses an entire team
into two scalars — `attackStrength` and `defenceStrength` — then resolves the
match as 8 identical Bernoulli chances per side. Consequently:

- Manager philosophy is **never read** by the engine. The three philosophies
  produce byte-identical match-by-match results.
- All five synergy recipes apply the **same** `+2.4 attack / +1.8 defence`.
  They have no distinct tactical signature.
- The three formations differ by ≤1pp win rate, and that gap is confounded by
  `formationSynergyEaseByFormationId` only having 5-3-2 entries.
- Youth investment is inert; there is no aging or development loop.

And from the 2026-12-26 verification:

- Four of five recipes need only **two** roles, so the default starting XI
  begins with **three of five recipes already Activated** — there is no
  chemistry left to discover.
- `evaluateSynergies` matches on a `Set` of roles, so **position is irrelevant
  to chemistry**: a Target Forward at centre-back still completes Direct Outlet.
- Elite rarity is **unreachable** — weighted in config, but no Elite player
  exists in `players.ts`.

Nothing that makes a squad *feel* distinct has anywhere to express itself. The
next milestone is **2.3**, specified in
`docs/decisions/006-match-engine-situational-channels.md` — **proposed, not
approved. Do not start building it unasked.**

Read `docs/HANDOFF.md` §0 first: it reconciles every claim in the handoff body
against the real code, and the body is stale in ways that matter (role names,
recipe sizes, test counts, which phase is next).

## Working protocol

- **Inspect before assuming.** Never trust a reported state you have not run.
- **Label your claims:** established decision / provisional mechanic /
  implemented behavior / observed result / unverified assumption /
  recommendation.
- **Small, testable vertical slices.** Define the smallest useful milestone with
  acceptance criteria before writing code. No giant one-shot implementations.
- **Do not rebalance from intuition.** Use the seeded harnesses, report sample
  sizes and confidence intervals, and separate statistical effect from fun.
- **Own the granular work.** The founder explicitly wants the agent to own role
  libraries, provisional content, and initial balance values. Bring back only
  decisions that change the game's foundational identity.
- **Teach as you go.** The founder is learning agentic SDLC. Explain the
  architecture and workflow choices in plain language.
- Ask for approval before `main`, merges, deploys, or new external resources.
  Committing and pushing to the working feature branch is pre-authorized.

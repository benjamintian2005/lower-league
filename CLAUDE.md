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
4. `docs/decisions/` — the decision log. `006` is the Phase 2.3 record:
   the diagnosis, the acceptance criteria, and what actually came out.
5. `docs/STRATEGIC_VALIDATION.md` + `docs/SIMULATION_BASELINE.md` — what the
   simulations actually measured.

The repository is authoritative for **what is implemented**. The handoff is
authoritative for **why**. When they disagree, trust the code and say so.

## Verify before you reason

```bash
git status && git log --oneline -5
npm test                  # expect: 62 passed (14 files)
npm run build             # tsc -b && vite build
npm run simulate:baseline  # Phase 2.1 engine baseline
npm run simulate:strategic # Phase 2.2 strategy experiments
npm run dev               # play it
```

## Current state (2026-12-26)

Phases 1, 2, 2.1, 2.2 and **2.3** are implemented on
`feature/phase-1-playable-squad` (PR #1). `main` holds only the documentation
bootstrap. A full Division 10 season is playable end to end.

**Phase 2.3 fixed the problem that blocked the game's identity.** `match.ts`
used to collapse a team into two scalars and roll 8 identical chances, so
manager philosophy was never read, all five recipes applied the same buff, and
formations were reskinned slot counts. It now computes a per-channel attack
rating and resistance across five football situations — transition, build-up,
wide, central, direct — allocates a 20-chance budget across them, and resolves
each against the opponent's resistance in that channel.

What that bought:

- Manager philosophy is read. Each philosophy has a volume vector and a
  resistance vector, so sides create and *deny* different things.
- Each recipe leads its own channel. Recipes grew from two roles to three, so
  the starting XI activates **one** recipe (not three) and Channel Runner is a
  genuine find.
- Slot participation drives chance *volume*, so shape changes the route to goal.
- Match reports read in football terms: "7 through build-up, 4 from wide areas…"

**Two things are still honestly broken, and the docs say so:**

- **Formation does not change win rate.** All three shapes sit inside each
  other's 95% CI. They differ tactically, not competitively. Whether that feels
  meaningful is a playtest question nobody has answered.
- **Youth investment is inert.** Still no aging or development. The
  `youth-investment` policy row measures nothing — do not cite it.

**UI (2.3b):** market offers state which recipes a signing would complete *if
fielded* — bench players do not count for chemistry, which was an invisible
trap; the chemistry panel names the missing role; the inspector discloses in
three layers; the match report leads with a route-to-goal chart. Use
`projectSynergies` in `src/game/synergies.ts` for any further "what would this
signing do" UI — it is pure and tested. **The mobile layout is written but has
never been rendered — verify before trusting it.**

Also still open: Elite rarity has no candidates; the role vocabulary does not
match handoff §5.6; the inspector shows all three layers at once; no duplicates
or three-copy upgrade; no persistent saves; **and no human has ever played it.**

Next milestone is **2.4, player development and aging** — proposed in
`docs/ROADMAP.md`, not approved. Do not start it unasked.

Read `docs/HANDOFF.md` §0 before trusting the handoff body: it reconciles the
document against the code, and the body is stale in ways that matter.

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

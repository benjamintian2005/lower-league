# Roadmap

This is a sequencing proposal, not a committed schedule. It deliberately postpones broad content production until the core decision loop can be evaluated.

## 0. Foundation (complete)

Document vision, design principles, initial architecture, and open questions. The product foundation is in place.

## 1. First playable interface — Phase 1 slice implemented on feature branch

The current slice builds a responsive browser experience around the one persistent squad-building home screen, keeping the pitch and squad central. Market and matchday appear as contextual phases. It includes a 5-3-2, player inspection, five mock role recipes with progressive activation, a local purchase and substitute swap flow, and a next-phase briefing. There is no full match simulation, save system, or backend. Validate whether players understand composition tradeoffs; content and numerical tuning remain provisional until playtested.

## 2. Division 10 gameplay loop — Phase 2 slice implemented

The approved Phase 2 slice is a complete three-matchday Division 10 season with two fixtures simulated per matchday, contextual markets before Matchday 1 and after Matchday 1, immediate player-club rewards, a compact league table, and promotion playoffs for tied leaders. All six milestones are implemented and covered by deterministic tests: domain types and seeded randomness, market lifecycle, fixtures/standings/promotion, explainable simulation, integration into the persistent squad screen, and full-season end-to-end verification. Balance values remain provisional.

## 2.1 Simulation validation — Phase 2.1 implemented

Correctness validation now rejects repeated/missing lineup slots and duplicate players, balances home assignments across seeded round robin schedules, samples rarity tiers independently of candidate counts, and derives displayed overall ratings from position-weighted attributes. A headless TypeScript harness reports seeded match and season distributions with configuration included. The first repeatable baseline covers 2,000 matches per comparison and 1,000 Division 10 seasons; see `SIMULATION_BASELINE.md`. No match, market, or reward coefficients were rebalanced.

## 2.2 Strategic gameplay validation — experiment complete

An experiment-only harness compared quality-matched 5-3-2, 4-3-3, and 4-2-3-1 lineups; toggled manager philosophy labels; isolated each of the five synergy recipes; and compared five seeded recruitment policies. Results and uncertainty are recorded in `STRATEGIC_VALIDATION.md`. Current manager philosophy has no match effect, synergy recipes add generic strength, and youth investment has no match value without development. The harness does not add these mechanics to the application.

## 2.3 Match identity prototypes — implemented

Implemented. `match.ts` no longer collapses a team into two scalars: it computes
a per-channel attack rating and resistance across five football situations —
transition, build-up, wide, central, direct — allocates the chance budget across
them, and resolves each against the opponent's resistance in that channel.
Manager philosophy is read by the engine for the first time; every synergy
recipe leads a different channel; each shipped manager's philosophy is a real
configured entry, so Division 10 opponents now create and deny different things.
Recipes grew from two roles to three, so the starting XI activates one recipe
rather than three and a Channel Runner is a genuine find. Scoring rate held
within the Phase 2.1 distribution. Two honest negative results: formation still
does not change win rate (it changes the route to goal instead), and youth
investment is still inert. See `docs/decisions/006` and the Phase 2.3 sections
of `STRATEGIC_VALIDATION.md` and `SIMULATION_BASELINE.md`.

## 2.3b Chemistry legibility — implemented

Phase 2.3 made composition mechanically meaningful without making it visible.
Market offers now state which recipes a signing would complete if fielded, the
chemistry panel names the missing role and points at a bench player who fills
it, the inspector discloses in three layers as handoff 5.3 specifies, and the
match report leads with a route-to-goal chart instead of eight rows of component
totals. No game rules changed. See `docs/decisions/007`. The mobile layout is
written but unverified.

## 2.4 Player development and aging — proposed

The last of the twelve known weaknesses that blocks a whole design principle
(5, long-term investment), and the reason one recruitment policy still cannot be
evaluated. Needs a seasonal development roll whose likelihood rises with minutes
and potential and falls with age, plus decline after peak. Probabilistic, not a
linear minutes-to-rating rule. Nothing here is approved yet.


## 3. Development and breadth

Use the baseline and playtests to investigate market decision quality, young-player investment, distinct viable squad compositions, manager philosophy, and broader synergy combinations. Do not infer long-term development value until player development and season aging have an approved design.

## 4. Presentation and iteration

Improve visual polish, feedback, accessibility, and session pacing while maintaining legible consequences. Expand content only where it supports distinct viable team identities.

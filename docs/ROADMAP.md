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

## 2.3 Match identity prototypes — proposed

Specified in `docs/decisions/006-match-engine-situational-channels.md`, pending
approval. Replace the single undifferentiated chance pool in `match.ts` with a
small set of named chance-creation channels — transition, build-up, wide,
central, direct — so that synergy recipes weight channels instead of totals,
manager philosophy becomes a value the engine actually reads, and formation
shape has a mechanical consequence. Verification on 2026-12-26 added two
requirements: recipe size must become a deliberate choice (four of five recipes
need only two roles, so the starting XI already begins with three Activated),
and a decision is needed on whether recipes consult formation slot as well as
role. Keep formation validation in the experiment catalog. Decide whether player
development is in scope before evaluating youth investment. This proposal does
not authorize production gameplay or UI changes.


## 3. Development and breadth

Use the baseline and playtests to investigate market decision quality, young-player investment, distinct viable squad compositions, manager philosophy, and broader synergy combinations. Do not infer long-term development value until player development and season aging have an approved design.

## 4. Presentation and iteration

Improve visual polish, feedback, accessibility, and session pacing while maintaining legible consequences. Expand content only where it supports distinct viable team identities.

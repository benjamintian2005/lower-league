# 005: Simulation validation baseline

- **Status:** Accepted correctness and measurement rules; balance remains provisional
- **Date:** 2026-12-25

## Decision

Phase 2.1 establishes these implementation rules:

- A playable lineup contains every slot in its selected formation exactly once. A player can occupy at most one slot. The match engine rejects invalid lineups before evaluating them.
- Division 10 retains its six-fixture round robin and one match per club per matchday. Since each club plays three times, home assignment is balanced to one or two home matches per club. A campaign-seeded rotation changes which clubs receive two home matches.
- Market rarity weights apply to eligible rarity tiers, not individual players. A tier with no priced, available candidates is omitted; a player is selected uniformly from the chosen tier. Tier weights are unchanged.
- Displayed overall is the rounded mean of the primary-position weighted attack and defence attribute profiles. Match evaluation continues to use its existing weighted attributes and adjustments; it does not add overall as a second strength term.
- A headless TypeScript harness runs deterministic match and season batches with scoped seeds. Reports include the seed, inputs, configuration, W/D/L totals, strengths, factors, synergy stages, and promotion/standing summaries.

## Rationale

These rules close correctness gaps in lineup validation, fixture balance, and market rarity selection while making the displayed rating traceable to its attributes. Scoped deterministic experiments provide a repeatable way to observe outcome distributions before balance changes or broader systems are considered.

## Provisional values and boundaries

All existing match, market, and reward values remain unchanged. The attribute profiles are shared between rating calculation and match evaluation. Existing starter sale values are pinned to their previous values because they were derived from the old displayed rating. The experiment harness can accept alternate match, division, and market configurations for controlled comparisons.

For positions without a dedicated profile, the current mapping follows the 5-3-2 slot vocabulary: LB/RB/LM/RM use wingback weights, and LW/RW/ST use striker weights. Secondary positions do not affect displayed overall. The profile mapping may change as formations are added.

No home-field match bonus, new formation, market action, player-development rule, manager mechanic, or match mechanic is introduced here. Home assignment is corrected, while the effect of playing at home remains unresolved. See `docs/SIMULATION_BASELINE.md` for the current deterministic observations and their limits.

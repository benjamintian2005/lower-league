# 006: Phase 2.3 — the match engine needs situational channels

- **Status:** Proposed — awaiting founder approval
- **Date:** 2026-12-26
- **Supersedes nothing. Depends on:** `005-simulation-validation.md`, `docs/STRATEGIC_VALIDATION.md`

## Context

Phases 1, 2, 2.1 and 2.2 are implemented and verified on
`feature/phase-1-playable-squad` (51 tests, 13 files; `npm run build` clean;
both simulation harnesses reproduce). Phase 2.2 asked whether the game supports
multiple meaningful squad-building strategies.

**Observed result: it does not yet, and the reason is structural rather than a
balance problem.**

## The diagnosis

`src/game/match.ts::buildTeamBreakdown` reduces an entire team to two numbers,
`attackStrength` and `defenceStrength`. Every contributing system — attributes,
position fit, roles, traits, synergies, manager — is summed into those same two
scalars. `scoreChances` then resolves the match as eight identical Bernoulli
trials per side at one probability derived from `attack - defence`.

Every Phase 2.2 finding follows directly from that single design fact:

| Observed result | Why |
| --- | --- |
| The three manager philosophies produce **byte-identical** match-by-match results (775-608-617 each) | `Manager.philosophy` is never read in `match.ts`. Only `specialtySynergyId` and `preferredFormationId` are. |
| All five recipes apply the **same** `+2.4 attack / +1.8 defence` | `synergyStrengthByStage` is keyed on stage, not on recipe identity. Recipe *identity* is mechanically meaningless. |
| Formations differ by ≤1.0pp win rate | Formation affects only which players occupy which attribute-weight profile. |
| `youth-investment` is **bit-identical** to `no-purchases` (240 promotions each) | There is no aging or development loop to invest into. |

Two further observations worth recording:

- **The formation experiment is confounded.** `formationSynergyEaseByFormationId`
  contains entries only for `5-3-2`; the harness-only 4-3-3 and 4-2-3-1 default
  to ease `0`. Part of the 5-3-2 edge is a configuration asymmetry, not a
  property of the shape. Any future formation comparison must either populate
  ease for all shapes or disable it for all.
- **The one strategy that works, works for the wrong reason.**
  `synergy-completion` is the only policy that beats `no-purchases`
  (+2.4pp promotion, 95% CI [+1.45, +3.35]) — and it does so while *spending the
  least* (0.61 purchases, 9.0 funds) and keeping 11/11 natural position fits.
  Meanwhile `highest-overall` is actively **worse** than buying nothing
  (-0.9pp, CI [-1.71, -0.09]) because it drags natural fits from 11 to 9.47.
  That the headline-rating strategy loses to the composition strategy is exactly
  the shape Principle 2 wants. But right now it is produced by a generic
  stacking buff, not by a recipe doing something a recipe should do.

## Assessment against the design principles

**Strongest elements.** The domain/UI separation is real and disciplined — game
rules live in pure modules under `src/game/`, balance lives in `config.ts`, and
randomness is injected and seeded, which is why 2,000-match paired experiments
were possible at all. The honesty of `STRATEGIC_VALIDATION.md` — reporting that
philosophies are inert rather than inventing a bonus to make the table look
interesting — is the most valuable thing in the repository. Principles 2, 7, 10
and 11 are genuinely served by the shipped interface.

**Weakest element.** Principle 3 (emergent team identities) and Principle 9
(legible consequences) have **no mechanical surface to live on**. A match report
can only ever say "your attack total was 71.7" because that is the only thing
the engine knows. It cannot say "your Wide Overload created four chances from
wide areas and your Poacher converted two," because chances have no origin.

This is the gap between the current game and the desired game. Everything else
on the known-weakness list is downstream of it or cosmetic by comparison.

## Decision proposed

**Phase 2.3 should give the match engine situational channels before any new
content, formation, manager, or balance work.**

Replace the single undifferentiated chance pool with a small set of named
**chance-creation channels**. The provisional starting set, chosen to match the
five existing recipes one-to-one:

| Channel | Created by | Recipe that weights it |
| --- | --- | --- |
| `transition` | Winning the ball and attacking before the opponent resets | Transition Attack |
| `build-up` | Retained possession progressed through the thirds | Controlled Build-up |
| `wide` | Delivery and overloads from wide areas | Wide Overload |
| `central` | Midfield recovery and control feeding central attacks | Midfield Control |
| `direct` | Direct progression, hold-up play, aerial link | Direct Outlet |

Each team gets a per-channel chance *volume* and *quality*, derived from the
attribute weights already in `SLOT_ATTRIBUTE_WEIGHTS`. Then:

- **Recipes weight channels, not totals.** Activating Wide Overload raises wide
  volume. It stops being `+2.4 attack`.
- **Manager philosophy becomes readable.** Counterattack weights `transition`;
  Possession weights `build-up`; Gegenpress raises opponent turnover volume
  feeding your `transition`. The field stops being decorative.
- **Formation shape becomes mechanical.** A 5-3-2's wingback slots raise wide
  volume; a 4-2-3-1's double pivot raises `central`. Formations stop being
  reskinned slot counts.
- **Match reports become explanations.** "Three of your four chances came from
  wide areas; they scored twice on the counter" is now expressible, which is the
  first time Principle 9 is reachable.
- **Opponents get identities.** A low-block opponent suppresses `build-up` but
  concedes `direct`, which gives recruitment a reason to vary by fixture.

### Scope boundary

This is an engine-shape change, **not** a content expansion. Explicitly out of
scope for Phase 2.3: aging and development, the manager market, new divisions,
persistent saves, new players, new traits, UI redesign of the inspector.

Aging/development is the correct Phase 2.4 precisely *because* `youth-investment`
cannot be evaluated until it exists — but it should not be built on top of an
engine that cannot express what a developed player became.

### Acceptance criteria

1. `simulateFixture` returns per-channel chance counts and conversions; the
   existing `MatchFactor` breakdown remains available.
2. All five recipes produce **measurably distinct** channel distributions at
   equal total strength — i.e. swapping one recipe for another changes *which*
   channel dominates, not just the magnitude of a single number.
3. The three philosophies produce **non-identical** paired results, and the
   difference is attributable to the channels each one weights.
4. The formation comparison is re-run with ease configured for all three shapes,
   removing the Phase 2.2 confound.
5. Total scoring rate stays within the current distribution (≈1.0 goals/side)
   so existing promotion-rate baselines remain comparable.
6. All 51 existing tests still pass; new per-channel unit tests added;
   `npm run build` clean; both harnesses reproduce from their seeds.
7. `docs/SIMULATION_BASELINE.md` re-baselined and the delta explained.

### Risks

- **Complexity creep.** Five channels × two teams is a real jump in engine
  surface. Mitigation: channels are data in `config.ts`, not new modules, and
  the channel set stays at five until a playtest justifies more.
- **Balance regression.** Redistributing one chance pool into five will shift
  score distributions. Mitigation: criterion 5, plus paired re-runs against the
  recorded Phase 2.1/2.2 seeds.
- **Over-fitting recipes to channels.** A strict one-recipe-one-channel mapping
  could make builds feel mechanical. Mitigation: recipes weight channels by a
  vector, not a flag, so overlapping recipes blend rather than switch.

## Additional findings from the 2026-12-26 verification

These surfaced after the diagnosis above and sharpen it. Full detail in
`docs/HANDOFF.md` §0.3.

- **The squad ships at near-maximum chemistry.** Four of the five recipes
  require only two roles, so one player makes a recipe Emerging and two Activate
  it. The default starting XI begins with **three of five recipes already
  Activated and the other two Emerging**, before the player decides anything.
  Principle 4 (rewarding discovery) has nothing to discover. This also explains
  why `synergy-completion` outperformed every other policy on only 0.61
  purchases per season.
- **Recipes ignore position entirely.** `evaluateSynergies` matches on
  `new Set(players.map(p => p.role))`, so a Target Forward fielded at
  centre-back still completes Direct Outlet, and a second player of the same
  role contributes nothing. §6.2 of the handoff claims formation governs how
  practical the ingredients are to assemble; in code it does not.
- **The role vocabulary in code is not the proposed library.** Ball Winner,
  Advanced Playmaker, Inside Forward and Poacher do not exist; the code instead
  has Sweeper Keeper, Defensive Stalwart, Pressing Forward and Channel Runner.
  The handoff's recipe table cannot be built from the implemented roles.
- **Elite rarity is unreachable.** `rarityWeights` declares `Elite: 0.5` but no
  Elite player exists in `players.ts` (7 Common / 10 Uncommon / 7 Rare). Phase
  2.1 fixed the selection algorithm to skip empty tiers; the content gap
  remains.

### Consequences for this proposal

Channels alone will not fix discovery. Phase 2.3 should therefore also:

5. Make recipe **size and composition** a deliberate design choice rather than
   an accident — if a recipe is worth pursuing it should take more than two
   players, and the starting XI should not begin with most recipes complete.
6. Decide whether recipes consult **formation slot** as well as role. This is
   the cheapest way to make formation choice matter, and it is a prerequisite
   for the claim in handoff §6.2.

Both are additive to the channel work and share its acceptance criteria. The
Elite content gap and the role-vocabulary normalization are **not** Phase 2.3
work — they are content tasks to schedule separately, recorded here so they are
not lost.

## Status of claims in this record

- *Implemented behavior:* everything in the diagnosis table, read from
  `src/game/match.ts` and reproduced via `npm run simulate:strategic`.
- *Observed result:* all quoted rates and intervals, from the Phase 2.2 harness.
- *Recommendation:* the channel model, the channel set, and all Phase 2.3 scope.
- *Unverified assumption:* that five channels are enough to make formations feel
  distinct, and that enlarging recipes restores discovery without making them
  unreachable in a 14-player roster. This record proposes measuring both, not
  assuming them.

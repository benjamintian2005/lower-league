# 006: Phase 2.3 — the match engine needs situational channels

- **Status:** Accepted and implemented 2026-12-26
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


---

# Outcome — implemented 2026-12-26

Approved and built. Verified with `npm test` (56 passed, 13 files),
`npm run build`, both harnesses, and a season played in the browser.

## Against the acceptance criteria

| # | Criterion | Result |
| --- | --- | --- |
| 1 | `simulateFixture` returns per-channel chances and conversions; `MatchFactor` preserved | **Met.** `TeamMatchBreakdown.channels` is a `ChannelOutcome[]`; the seven original factors remain and `channels` is added as an eighth. |
| 2 | All five recipes produce measurably distinct channel distributions | **Met.** Each recipe now leads its own channel — transition-attack → transition, controlled-build-up → build-up, wide-overload → wide, midfield-control → central, direct-outlet → direct — with a 0.10–0.20 shift in chance share against dormant. |
| 3 | The three philosophies produce non-identical paired results | **Met.** Possession and Gegenpress are no longer byte-identical to Counterattack, and each denies a different pair of channels. |
| 4 | Formation comparison re-run without the Phase 2.2 confound | **Met.** `formationSynergyEaseByFormationId` and `formationChannelBias` are configured for all three shapes, including the experiment-only ids. |
| 5 | Scoring rate stays within the current distribution | **Met.** Baseline goals 1.1705 for / 1.0305 against, against Phase 2.1's 1.1485 / 0.9345. |
| 6 | Existing tests pass; new per-channel tests added | **Met.** 51 → 56 tests. Five new channel tests in `match.test.ts`. |
| 7 | `SIMULATION_BASELINE.md` re-baselined and the delta explained | **Met.** |

## What changed in the engine

- `match.ts` computes a per-channel attack rating and resistance from
  participation-weighted attributes, allocates the chance budget across
  channels, and resolves each channel against the opponent's resistance in that
  channel.
- **Slot participation now drives chance volume, not only chance quality.** This
  is the mechanism that makes shape matter: fielding two wingbacks creates more
  wide chances rather than merely better ones. The effect is zero-mean, so the
  total budget never changes.
- The chance budget went from 8 to 20 with every probability divided by 2.5.
  Expected goals are unchanged; the reason is resolution — five channels cannot
  be meaningfully split across 8 chances, and shares quantised to eighths so
  channels tied constantly and the "lead channel" was decided by tie-break.
- Recipes grew from two roles to three. One player used to make a recipe
  Emerging and two Activated it, so the starting XI shipped with three of five
  recipes complete. It now ships with **one Activated, three Emerging, one
  Dormant**, and Channel Runner — absent from the starting squad — is the
  missing piece in three of them.
- Each shipped manager's philosophy string is now a real configured entry, so
  every club in Division 10 creates and denies something different. This was the
  cheapest available fix for opponents reading as tactical clones.

## Two honest negative results

**Formations still do not change win rate.** Paired against 5-3-2: 4-3-3 is
-0.25pp (95% CI [-0.72, +0.22]) and 4-2-3-1 is +0.10pp ([-0.52, +0.72]). Both
intervals contain zero.

This is arguably the correct outcome — Principle 3 asks for multiple *viable*
systems, not a dominant one, and a shape that won more would be a balance bug.
What changed is that the shapes are now **tactically** distinct: 5-3-2 produces
10/30/20/20/20 across the five channels, 4-3-3 produces 15/25/25/15/20, and
4-2-3-1 produces 15/25/25/20/15. Formation now changes *how* you score. Whether
that is enough to make choosing one feel meaningful is a **playtest question,
not a simulation question**, and it is not yet answered.

A related tuning oddity is recorded rather than quietly fixed: the 5-3-2's wide
share (0.20) is *lower* than the 4-3-3's (0.25) despite fielding two wingbacks,
because the harness 4-3-3 also uses wingback slot roles while the 5-3-2's extra
centre-back pulls volume into build-up. Worth revisiting when real formations
replace the experiment-only definitions.

**Youth investment is still inert.** `youth-investment` remains bit-identical
to `no-purchases` (22.9% promotion, both). This is expected and unchanged: there
is still no aging or development loop. It cannot be evaluated until Phase 2.4
builds one.

## Recruitment policies after the change

| Policy | Promotion | Δ vs no purchases (95% CI) | Mean activated recipes |
| --- | ---: | --- | ---: |
| no-purchases | 22.9% | reference | 1.00 |
| highest-overall | 22.9% | +0.00pp [-0.88, +0.88] | 1.48 |
| positional-improvement | 23.3% | +0.40pp [-0.08, +0.88] | 1.00 |
| **synergy-completion** | **27.3%** | **+4.40pp [+3.13, +5.67]** | **2.60** |
| youth-investment | 22.9% | +0.00pp [0, 0] | 1.00 |

Synergy completion strengthened from +2.4pp to +4.4pp, and buying the
highest-rated available player is now statistically indistinguishable from
buying nothing at all. Composition beats headline rating more clearly than
before, and now it does so because recipes change the team's route to goal
rather than because they stack a generic bonus.

## Next

**Phase 2.4 should be player development and aging** — it is the last of the
twelve known weaknesses that blocks an entire design principle (5, long-term
investment), and one recruitment policy cannot be evaluated at all without it.

Still open and explicitly not addressed here: Elite rarity has no candidates in
the pool, the role vocabulary has not been normalised against handoff §5.6, the
inspector still shows all three information layers at once, duplicates and the
three-copy upgrade do not exist, there are no persistent saves, and there is
still no human playtest of any of this.

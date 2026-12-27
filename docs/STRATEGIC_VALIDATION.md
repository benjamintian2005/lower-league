# Phase 2.2 strategic validation

This phase measures the current squad-building rules and uses isolated harness policies for mechanics that are not yet implemented. It does not change application gameplay, UI, or production balance. Reproduce the report with:

```sh
npm run simulate:strategic
```

The seed is `phase-2.2-strategic-baseline-v1`. Each match comparison uses 2,000 paired match seeds. Each recruitment policy uses the same 1,000 season seeds. Win, draw, loss, and promotion rates use 95% Wilson intervals; paired differences use a 95% normal interval over per-seed outcome differences. These intervals describe this experiment and its model; they are not evidence about every possible team.

## Formation comparison

The experiment-only 4-3-3 and 4-2-3-1 use the existing slot roles, position-fit rules, attribute weights, match engine, and opponent. Manager bonuses, player role bonuses, traits, and synergies are disabled so the comparison focuses on slot-weighted attributes and position fit. Every lineup has 11 natural fits. Mean starting overall differs by at most 0.55 points.

The 4-3-3 lineup replaces Jonas Pike with Selma Ríos. The 4-2-3-1 lineup replaces Jonas Pike and Emil Novak with Selma Ríos and Omar Kin. These are comparable quality rosters, though they are not identical player sets.

| Formation | Mean XI overall | W-D-L | Win rate, 95% CI | Win-rate difference vs 5-3-2, paired 95% CI |
| --- | ---: | --- | --- | --- |
| 5-3-2 | 71.91 | 722-663-615 | 36.10% [34.02%, 38.23%] | Reference |
| 4-3-3 | 71.64 | 716-655-629 | 35.80% [33.73%, 37.93%] | -0.30 points [-0.61, +0.01] |
| 4-2-3-1 | 71.36 | 702-652-646 | 35.10% [33.04%, 37.22%] | -1.00 points [-1.44, -0.56] |

The 4-3-3 result is indistinguishable from 5-3-2 in this run. The 4-2-3-1 is modestly lower for these lineups and weights. The result does not establish a dominant formation: there is only one lineup template per shape, the two alternative formations are harness-only, and the current engine has no formation-specific effects beyond slot profiles and compatibility.

## Manager philosophy comparison

All three strings produce exactly the same match-by-match results: 775 wins, 608 draws, and 617 losses. `Manager.philosophy` is not read by the match engine, so the field currently influences no match situation.

These are candidate situation definitions for a future test, not current mechanics:

| Philosophy | Candidate situation to model |
| --- | --- |
| Counterattack | Attack immediately after regaining possession, before the opponent resets |
| Possession | Retain the ball and create a structured chance against a settled defence |
| Gegenpress | Press immediately after losing possession to regain the ball high up the pitch |

The minimum useful model would tag seeded match events with those situations and let a configurable manager effect modify only matching events. The existing aggregate chance model has no possession, turnover, or press events, so adding a numeric philosophy bonus now would be an invented balance rule.

## Synergy comparison

Each test isolates one completed recipe from a dormant-role baseline. Direct role, trait, manager, and formation-ease bonuses are disabled. Existing recipe stage values remain active. Because roles are shared between recipes, completing the target recipe also makes other recipes Emerging.

| Recipe | Other recipes Emerging | Total synergy factor, incomplete → complete | Total strength delta, attack / defence | Paired win-rate delta vs dormant, 95% CI |
| --- | ---: | ---: | ---: | --- |
| Controlled Build-up | 1 | 0.9625 → 3.0625 | +3.5 / +2.625 | +4.1 points [+3.23, +4.97] |
| Transition Attack | 2 | 1.9250 → 4.0250 | +4.6 / +3.450 | +5.6 points [+4.59, +6.61] |
| Wide Overload | 1 | 0.9625 → 3.0625 | +3.5 / +2.625 | +4.1 points [+3.23, +4.97] |
| Midfield Control | 3 | 1.9250 → 4.9875 | +5.7 / +4.275 | +7.2 points [+6.07, +8.33] |
| Direct Outlet | 1 | 0.9625 → 3.0625 | +3.5 / +2.625 | +4.1 points [+3.23, +4.97] |

The target completed recipe itself adds the same +2.4 attack and +1.8 defence in every case. The extra total contribution comes from overlapping Emerging recipes. The names and role recipes do not change which match events are affected; every recipe raises generic attack and defence. Midfield Control scores highest here because its three required roles also touch three other recipes.

## Recruitment policy comparison

The harness opens both normal transfer windows and makes at most one purchase in each. It does not reroll or sell. Decisions are deterministic:

- **No purchases:** close both windows without a transaction.
- **Highest overall:** buy the affordable offer with the highest displayed overall and replace the lowest-overall starter, even if position fit is poor.
- **Positional improvement:** buy and swap the offer with the largest positive slot-weighted attribute gain among natural or secondary fits.
- **Synergy completion:** buy and swap the position-compatible offer that most improves the count of Emerging/Activated recipes; slot attribute gain breaks ties.
- **Youth investment:** buy the affordable offer with highest potential, then lowest age, and leave them on the bench. No development is simulated.

| Policy | Promotion rate, 95% CI | Paired difference vs none, 95% CI | League W-D-L rates | Mean XI / roster overall | Mean final funds | Mean purchases / spend | Mean activated synergies | Mean natural fits |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| No purchases | 24.0% [21.46%, 26.74%] | Reference | 35.00 / 29.60 / 35.40% | 71.91 / 71.91 | 67.84 | 0 / 0 | 3.00 | 11.00 |
| Highest overall | 23.1% [20.59%, 25.81%] | -0.9 points [-1.71, -0.09] | 34.23 / 29.40 / 36.37% | 72.50 / 71.81 | 39.09 | 2.00 / 28.38 | 3.05 | 9.47 |
| Positional improvement | 24.5% [21.94%, 27.26%] | +0.5 points [+0.06, +0.94] | 35.27 / 29.57 / 35.17% | 72.23 / 71.72 | 50.22 | 1.38 / 17.78 | 3.00 | 10.67 |
| Synergy completion | 26.4% [23.76%, 29.22%] | +2.4 points [+1.45, +3.35] | 36.60 / 29.33 / 34.07% | 71.87 / 71.76 | 59.69 | 0.61 / 9.00 | 4.21 | 11.00 |
| Youth investment | 24.0% [21.46%, 26.74%] | 0.0 points [0, 0] | 35.00 / 29.60 / 35.40% | 71.91 / 71.50 | 42.02 | 2.00 / 25.82 | 3.00 | 11.00 |

Composition counts are season averages; distinct lineups count unique starting XIs observed across the 1,000 paired seasons.

| Policy | Unique starter roles | Unique primary positions | Distinct starting XIs |
| --- | ---: | ---: | ---: |
| No purchases | 9.00 | 8.00 | 1 |
| Highest overall | 7.83 | 8.03 | 55 |
| Positional improvement | 8.41 | 8.00 | 8 |
| Synergy completion | 9.38 | 8.22 | 3 |
| Youth investment | 9.00 | 8.00 | 1 |

The naïve overall policy raises average starting overall but lowers natural fits and promotion outcomes in this experiment. Positional improvement makes a small positive difference. Synergy completion has the best outcome among these five tested heuristics, alongside more activated synergies; this is evidence for this policy under the current generic synergy bonus, not proof it dominates across formations or managers. It buys less often because the heuristic only acts when an offer improves recipe stages. Youth purchases change finances and roster makeup but not match outcomes because they remain on the bench and potential does not develop.

## Findings and limits

- The current rules do not yet demonstrate several viable formations. The tested 4-3-3 is close to 5-3-2, while 4-2-3-1 trails slightly in this one comparable lineup sample.
- No manager philosophy has an effect. A situation/event layer is required before those labels can be meaningfully balanced.
- Synergies are progressive but mechanically generic. Shared roles create cumulative overlap; recipe identity does not change the match effect.
- Highest overall is not a reliable recruitment policy when it sacrifices position fit. Synergy completion is strongest in this policy test, but its advantage is tied to the engine's generic synergy contribution.
- Youth investment cannot be evaluated as an investment without a development rule. The tested no-growth proxy has an immediate cost and no match benefit.
- This run uses one starting club, one starting lineup, one opponent for match comparisons, and one 5-3-2 formation for recruitment seasons. It cannot establish a global dominant strategy or answer how transfers behave in a multi-formation campaign.

## Recommended Phase 2.3 scope

1. Approve a minimal match-situation vocabulary and deterministic event model before adding philosophy effects. Test Counterattack, Possession, and Gegenpress on the situations they name.
2. Give synergy recipes explicit effect categories before adding recipe-specific bonuses. Re-run the five recipes against matched lineups and report their event-level outcomes.
3. Add the three formations to a non-UI experiment catalog and compare multiple quality-matched lineups per formation. Keep the current UI unchanged until the formations prove viable.
4. Decide whether player development is in scope. If so, approve one small growth rule before claiming youth investment has value.
5. Expand paired runs across several lineup templates and seeds, then revisit tuning only where the measured effects are consistent.

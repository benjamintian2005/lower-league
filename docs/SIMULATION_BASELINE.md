# Phase 2.1 simulation baseline

This is a reproducible starting point for evaluating the Phase 2 match and season rules. The harness is pure TypeScript and does not import React or browser APIs.

## Reproduce

Run the checked-in report with:

```sh
npm run simulate:baseline
```

The command prints JSON summaries with the seeds and effective configuration. The exact seed names and scenario setup are in `src/game/simulation-baseline.test.ts`. Batch experiments can also be composed with `runMatchExperiment` and `runSeasonExperiment` from `src/game/simulation-harness.ts`. Reports can be serialized with `serializeSimulationReport`.

## Match comparisons

Each comparison used 2,000 matches. Scenarios shared the seed `phase-2.1-match-baseline-v1`, so the match swing and chance streams are paired. “Baseline” is Lower League FC at its starting attributes against Harbor Town; it is not a league-wide strength curve.

| Scenario | Wins | Draws | Losses | Win rate | Average goals for | Average goals against | Average goal difference |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Existing attributes and match config | 829 | 585 | 586 | 41.45% | 1.1485 | 0.9345 | +0.2140 |
| Player club attributes +5 | 978 | 571 | 451 | 48.90% | 1.2760 | 0.8145 | +0.4615 |

The +5 scenario is an experiment adjustment applied to each attribute of each player in the player club, clamped to the existing 20–99 attribute bounds. It is not a proposed balance change. The measured player win rate increased by 7.45 percentage points in this matchup.

## Synergy comparison

These two 2,000-match scenarios used the same seed and a controlled match configuration that set direct role, trait, and manager modifiers to zero. Existing formation synergy ease and synergy stage values remained active. In the completed case, Emil Novak's role was overridden to Channel Runner, which activates Transition Attack and Direct Outlet. No production coefficient was changed.

| Scenario | Mean synergy factor | Wins | Draws | Losses | Win rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Starting roles; two recipes emerging | 8.9740 | 818 | 588 | 594 | 40.90% |
| Channel Runner added; all five recipes activated | 11.3400 | 886 | 578 | 536 | 44.30% |

The strength factor moved as expected when two recipes advanced from Emerging to Activated. The outcome difference is an observation from one paired deterministic batch, not proof of a universally optimal composition or a statistically established balance target.

## Division 10 season baseline

The season run used seed `phase-2.1-season-baseline-v1` for 1,000 generated seasons (3,000 player-club league fixtures). Markets opened at both intended windows and were closed without trades, so each season kept the starting lineup. Promotion playoffs were simulated when required.

| Measure | Result |
| --- | ---: |
| League wins | 1,033 (34.43%) |
| League draws | 934 (31.13%) |
| League losses | 1,033 (34.43%) |
| Average final points | 4.033 |
| First place | 243 seasons |
| Second place | 250 seasons |
| Third place | 255 seasons |
| Fourth place | 252 seasons |
| Promotion | 242 seasons (24.20%) |
| Direct promotion | 236 seasons |
| Promotion through playoff | 6 seasons |

The final position distribution is close to even for this starting squad and fixed opponent set. Promotion is below the first-place count because some tied first-place finishes were lost in a playoff.

## Displayed overall reconciliation

The prior authored overalls did not match the shared position-weighted attribute formula. Of 24 starters and market players, 22 differed; all 22 prior values were higher by 1–9 points. Davi Orta and Tomas Berić matched. Match strength still uses the underlying attributes and existing separate factors; the rating correction does not add overall to match strength. Starter sale values remain pinned to their previous values.

| Player | Prior | Derived | Difference |
| --- | ---: | ---: | ---: |
| Ivo Marković | 78 | 70 | -8 |
| Nico Silva | 73 | 70 | -3 |
| Amir Rahal | 76 | 74 | -2 |
| Luca Vale | 71 | 67 | -4 |
| Jonas Pike | 74 | 72 | -2 |
| Mateo Reyes | 75 | 71 | -4 |
| Oskar Venn | 77 | 75 | -2 |
| Ravi Dyer | 79 | 76 | -3 |
| Milo Arendt | 80 | 75 | -5 |
| Idris Koné | 81 | 72 | -9 |
| Emil Novak | 76 | 69 | -7 |
| Selma Ríos | 74 | 69 | -5 |
| Aren Varga | 75 | 74 | -1 |
| Marek Sol | 78 | 72 | -6 |
| Kofi Mensah | 70 | 68 | -2 |
| Ana Silveira | 76 | 72 | -4 |
| Elle Voss | 73 | 69 | -4 |
| Jules Mercer | 74 | 71 | -3 |
| Rafa Ibarra | 72 | 68 | -4 |
| Niko Adebayo | 75 | 69 | -6 |
| Maya Chen | 71 | 70 | -1 |
| Omar Kin | 68 | 66 | -2 |

## Interpretation and limits

- The harness measures deterministic outcomes; it does not establish statistical confidence or long-run balance.
- Match comparisons use one player club and one opponent. The season experiment samples the current three opponent templates, one formation, and one starting composition.
- The season baseline intentionally makes no market purchases or sales. It cannot answer whether rerolls or transfers are valuable decisions.
- The match model has no home-field strength modifier. The fixture correction balances scheduling only.
- The current formation catalog has only 5-3-2, so composition diversity and dominant strategies cannot yet be compared.
- Player age and potential do not influence this engine. Long-term investment value cannot be measured until player development and aging rules are designed.
- Manager philosophy is descriptive; only specialty synergy and preferred formation affect current match breakdowns.


---

# Phase 2.3 re-baseline — 2026-12-26

The channel-based match engine changes the random stream, so Phase 2.1 figures
are not reproducible against the current code. They are kept above as the
historical record. Reproduce the current numbers with `npm run simulate:baseline`.

Acceptance criterion 5 of `decisions/006` required the scoring rate to stay
within the existing distribution. It did.

| Measure | Phase 2.1 | Phase 2.3 | Change |
| --- | ---: | ---: | ---: |
| Baseline win rate | 41.45% | 39.45% | -2.00 points |
| Average goals for | 1.1485 | 1.1705 | +0.0220 |
| Average goals against | 0.9345 | 1.0305 | +0.0960 |
| Promotion rate over 1,000 seasons | 24.20% | 25.50% | +1.30 points |

The chance budget moved from 8 per side to 20, with every probability divided
by the same factor of 2.5, so expected goals are unchanged by construction
(8 x 0.12 = 20 x 0.048). The reason for the change is resolution, not balance:
five channels cannot be meaningfully split across eight chances, and the shares
quantised to eighths so channels tied constantly.

The small drift that remains comes from the engine now resolving each chance
against channel-specific resistance rather than one team-wide defence number,
and from the opponents' philosophies now having a defensive effect.

**The starting squad's chemistry changed deliberately.** Recipes grew from two
roles to three, so the default XI now activates one recipe instead of three.
Comparisons of synergy factors across the 2.1 and 2.3 baselines are not
like-for-like.

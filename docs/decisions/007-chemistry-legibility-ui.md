# 007: Make the chemistry decision legible

- **Status:** Accepted and implemented 2026-12-26
- **Depends on:** `006-match-engine-situational-channels.md`

## Context

Phase 2.3 made squad composition mechanically meaningful. It did not make it
**visible**. Playing the game surfaced a gap between what the engine now knows
and what the interface says:

- The market showed a name, a rating and a price. It never said that Elle Voss
  completes two recipes and Jules Mercer completes none. The central decision of
  the game -- composition over headline rating -- was something the player had
  to work out by memorising the chemistry panel and cross-referencing by eye.
- The chemistry panel showed `2/3` and three dots. It never named the role that
  was missing.
- The inspector showed rating, age, rarity, role, traits, potential and all six
  attributes at once. Handoff 5.3 and 10.3 both ask for progressive disclosure;
  this was recorded as known weakness #7.
- The match report listed eight component totals per side in prose. The channel
  data Phase 2.3 produces -- the actual story of the match -- was one sentence
  buried in that wall.

## Decision

Four changes, all serving Principles 4 (rewarding discovery), 7 (accessible
complexity) and 9 (legible consequences). **No game rules changed.**

1. **The market states what a signing would unlock.** Each offer card shows
   "Completes Wide Overload + Direct Outlet" or "No recipe change", computed by
   a new pure `projectSynergies` in the domain layer.

   The copy says **"if you field them"**, because a signing lands on the bench
   and chemistry counts starters only. That nuance was previously invisible and
   is a trap: a player buys the missing role, sees nothing change, and concludes
   the system is broken.

2. **The chemistry panel names the missing role** -- "Needs a Channel Runner" --
   and, when the player already owns someone who fits, says so by name: "Field
   Elle Voss to complete this". Recipes sort Activated, then Emerging, then
   Dormant, so the panel reads as a to-do list rather than a catalogue.

3. **The inspector discloses in three layers**, as handoff 5.3 specifies.
   Overview is the landing view; Identity and Attributes are deliberate clicks.
   Selecting a different player resets to Overview so moving around the pitch
   stays fast. Two summary chips ("11 to grow", "2 traits") preserve the
   at-a-glance signal the deeper layers used to carry.

4. **The match report leads with a route-to-goal chart** -- a back-to-back bar
   per channel, chances in grey and goals in lime. The component breakdown still
   exists, collapsed behind a disclosure rather than being the first thing shown.

## Why this and not a visual redesign

`ART_DIRECTION.md` records palette, typography, portrait method and animation
budget as open questions. Changing those would be guessing at an unmade
decision. Every change here makes an existing mechanic legible, which is a gap
the documentation already identifies.

## Result

A 3-0 defeat now reads, from the chart alone, as "we had seven chances in
patient build-up and scored none; they scored on the counter, through the middle
and direct to the forwards". The same match previously produced eight rows of
component totals that never mentioned a goal.

In the market, Elle Voss (69 OVR, 13k, completes two recipes) and Davi Orta
(72 OVR, 14k, completes one) are now a visible trade-off rather than a rating
comparison.

Tests: 56 to 62. `projectSynergies` has its own unit tests, including the
regression case where a swap removes the last player of a required role.

## Not addressed

- **Mobile is unverified.** The 720px breakpoint rules are written, but the
  browser in this environment would not render below 1453px, so the narrow
  layout has never been seen. Check on a real device before trusting it.
- No animation on signing, swapping or activation. `ART_DIRECTION.md` lists
  animation budget as unresolved.
- Palette, typography and portrait style are untouched.
- Still no human playtest.

# Game design

This document separates established direction from provisional mechanics and unresolved details. Structural counts explicitly specified below are established product direction; they do not settle numerical balance. Ratings, costs, rewards, probabilities, match coefficients, and recipe thresholds remain provisional until evaluated through playtests.

## Campaign — established direction

- The campaign starts in Division 10 and ultimately aims at the Champions League.
- Division 10 has four clubs, three matchdays, and six total fixtures; each club plays once per matchday.
- Division 10 standings rank clubs by points, goal difference, then goals scored. Tied first place is settled by a promotion playoff.
- The player's transfer windows open at season start and after Matchday 1. The club's match reward is awarded immediately after each matchday.
- Promotion grants money and improves market rarity in the broader campaign design.
- Opponents grow stronger in higher divisions.

**Implemented for the Division 10 slice:** a seeded playoff resolves a tie for first, and a sole first-place club is promoted directly. **Unresolved:** later division progression, relegation or failure behavior, exact reward scaling, and how the Champions League is represented.

## Squad and positions

**Established:** The squad has eleven starters and three substitute slots. It uses formations, and players can be bought, sold, and replaced. Three copies of a player combine into an upgrade.

The position set is `GK, LB, RB, CB, CDM, CM, CAM, LM, RM, LW, RW, ST`. Players have primary and secondary positions. Out-of-position deployment remains possible with reduced effectiveness. In the Phase 2 prototype, the 5-3-2 uses LB/RB as natural wingback fits and also accepts LM/LW and RM/RW respectively; the numeric mismatch penalties are provisional.

**Unresolved:** formation catalog, substitution rules, upgrade outcome and duplicate handling, and the exact penalty for position mismatch.

## Player information and development

Progressive information disclosure is established:

- **Layer 1:** position, overall rating, age, rarity
- **Layer 2:** role, traits, potential
- **Layer 3:** detailed underlying attributes

Roles, traits, and attributes are separate concepts: roles describe a player's contribution to squad combinations; traits provide contextual special capabilities; attributes describe underlying football capabilities. The information layers disclose these independently: role and traits at Layer 2, detailed attributes at Layer 3.

Players age season by season, peak around age 28, and minutes contribute to probabilistic development. Young players are uncertain investments.

**Provisional:** “around age 28” is a design anchor, not a fixed peak curve. Minutes and development probabilities have no specified formula. Attributes, role taxonomy, trait list, rarity tiers, and information reveal rules remain open. All development numbers and tuning remain provisional.

**Phase 2.1 rating validation:** the displayed overall is now derived from the player's primary position and attributes. It is the rounded mean of that position profile's weighted attack and defence attributes, using the same attribute profiles as match evaluation. LB/RB/LM/RM use the existing wingback profile; LW/RW/ST use the existing striker profile because the current model has no separate winger profile. Secondary position does not change displayed overall. These profile mappings can be revisited with additional formations. Match strength continues to use position-slot-weighted attributes and separate factors; it does not add the displayed overall again. The original authored ratings are retained in a data audit for comparison. Existing starter sale prices are explicitly held at their pre-validation values.

## Managers and synergies

Managers have a preferred formation and football philosophy, with distinct specialties tied to particular synergies. Hiring and firing should be fluid. A manager amplifies relevant synergies but never gates their activation; the same player can be valuable under different managers because their specialties and the squad context differ.

Synergies are football-inspired, predefined combination recipes built from complementary player roles, rather than simple faction-based player counting. Role contributions produce progressive activation stages inspired by TFT. Players can build toward and complete combinations; managers amplify particular combinations without gating them; formations influence how easily their role combinations can be assembled. Provisional example names are **Transition Attack**, **Controlled Build-up**, **Wide Overload**, **Midfield Control**, and **Direct Outlet**. These are design examples, not a finalized catalog or permanent recipes.

**Unresolved:** role definitions, recipe contents, activation stages and thresholds, how partial combinations behave, how formation changes assembly difficulty, and the precise manager amplification model. All thresholds and strength values are provisional.

## Market

**Established:** A market presents four available players, with randomized availability and rerolls, rarity tiers, buying and selling, and improved market quality as divisions progress. For a Division 10 season, contextual windows open at season start and after Matchday 1. Selling is limited to players on the bench so the active XI cannot be sold out from under a match.

**Provisional:** starting funds, prices, reroll cost/limit, and sale value are balance settings. **Unresolved:** what exactly “quality improves” changes in later divisions.

For the Phase 2.1 market implementation, rarity weights select among rarity tiers that currently have eligible, priced candidates. A candidate is then selected uniformly within that tier. A tier with no eligible candidates is omitted and the remaining configured tier weights are renormalized. This avoids changing a tier's odds just because its pool contains more players. The tier weights themselves remain provisional and unchanged.

## Match evaluation

Matches evaluate squad-building decisions. The Phase 2 prototype computes position-weighted attack and defence strengths from the starting XI, then applies separate configurable adjustments for position fit, roles, traits, role combinations, manager specialty, preferred formation, and a seeded match swing. Seeded chance events determine goals; a tied promotion playoff uses a seeded shootout. Results expose a breakdown for each factor so the player can connect outcomes to squad choices.

Before evaluation, every formation slot must occur exactly once and no player may occur more than once. Invalid lineups are rejected. Division 10 fixtures still contain all six unique pairings; because each club has three games, a fair round robin gives each club either one or two home matches. A seed-derived rotation determines which clubs receive two. The current simulator does not add a home-field strength adjustment.

This is a compact match outcome model, not a full football simulation. Every coefficient, goal probability, shootout setting, trait modifier, and formation synergy ease remains provisional and configurable. **Unresolved:** calibration through playtests, richer tactical influence, and how much of the breakdown to present in the interface.

## UI and art direction

One primary squad-building screen is the home experience, with a football pitch central to the visual layout. Markets and match outcomes are contextual phases. The visual direction is pixel-art-inspired player portraits, a dark atmospheric football interface, collectible player cards, polished presentation inspired by Balatro, and clear rarity, rating, and synergy signals. The previously approved interactive mockup is a directional reference, not a finalized mechanics specification.

## Explicit initial scope exclusions

Do not add multiplayer, complex contracts, wages, injuries, or unnecessary management mechanics to the initial prototype. Preserve the focus on squad-building and fast sessions.

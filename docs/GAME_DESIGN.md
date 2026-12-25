# Game design

This document separates established direction from provisional mechanics. No example value here is finalized balance.

## Campaign — established direction

- The campaign starts in Division 10 and ultimately aims at the Champions League.
- Each division has four clubs; each club plays three matches.
- Finishing first earns promotion. Promotion grants money and improves market rarity.
- Opponents grow stronger in higher divisions.

**Unresolved:** fixture ordering, tie-breakers, relegation or failure behavior, exact reward scaling, and how the Champions League is represented are not specified.

## Squad and positions

**Established:** The squad has eleven starters and three substitute slots. It uses formations, and players can be bought, sold, and replaced. Three copies of a player combine into an upgrade.

The position set is `GK, LB, RB, CB, CDM, CM, CAM, LM, RM, LW, RW, ST`. Players have primary and secondary positions. Out-of-position deployment remains possible with reduced effectiveness.

**Unresolved:** formation catalog, substitution rules, upgrade outcome and duplicate handling, and the exact penalty for position mismatch.

## Player information and development

Progressive information disclosure is established:

- **Layer 1:** position, overall rating, age, rarity
- **Layer 2:** role, traits, potential
- **Layer 3:** detailed underlying attributes

Players have underlying football attributes; traits grant contextual special capabilities. Players age season by season, peak around age 28, and minutes contribute to probabilistic development. Young players are uncertain investments.

**Provisional:** “around age 28” is a design anchor, not a fixed peak curve. Minutes and development probabilities have no specified formula. Attributes, role taxonomy, trait list, rarity tiers, and information reveal rules remain open.

## Managers and synergies

Managers have a preferred formation and philosophy, distinct specialties, and influence or amplify synergies. Hiring and firing should be fluid. A manager does not exclusively determine which synergies can activate.

Synergies are predefined combinations of complementary player roles. Players assemble them; managers amplify particular combinations; formations influence assembly difficulty. Provisional example names are **Transition Attack**, **Controlled Build-up**, **Wide Overload**, **Midfield Control**, and **Direct Outlet**. These are examples for design exploration, not a finalized catalog.

**Unresolved:** role definitions, recipe thresholds, strength tiers, how partial combinations behave, and the precise manager amplification model.

## Market

**Established:** A market presents four available players, with randomized availability and rerolls, rarity tiers, buying and selling, and improved market quality as divisions progress. Markets occur as contextual phases during designated transfer windows.

**Unresolved:** market cadence, currency and costs, reroll limits/cost, sell values, and what exactly “quality improves” changes.

## Match evaluation

Matches evaluate squad-building decisions. Outcomes must be legible enough for players to connect them to composition and choices. The simulation details are not yet specified; avoid inventing a full football simulator before a playable decision loop is validated.

**Unresolved:** match representation, duration and interaction, resolution model, tactical influence, and the level of explanation shown after a match.

## UI and art direction

One primary squad-building screen is the home experience, with a football pitch central to the visual layout. Markets and match outcomes are contextual phases. The visual direction is pixel-art-inspired player portraits, a dark atmospheric football interface, collectible player cards, polished presentation inspired by Balatro, and clear rarity, rating, and synergy signals. The previously approved interactive mockup is a directional reference, not a finalized mechanics specification.

## Explicit initial scope exclusions

Do not add multiplayer, complex contracts, wages, injuries, or unnecessary management mechanics to the initial prototype. Preserve the focus on squad-building and fast sessions.

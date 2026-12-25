# Lower League

Lower League is a casual, browser-based football squad-building roguelike. Players build a club from Division 10 toward the Champions League; matches evaluate the decisions made while recruiting, developing, and composing a squad.

This repository contains the product foundation and a first playable browser prototype for squad building.

## Start here

1. Read [AGENTS.md](AGENTS.md) before making repository changes.
2. Read [Vision](docs/VISION.md) and [Game Design](docs/GAME_DESIGN.md) before proposing gameplay work.
3. Check [Open Questions](docs/OPEN_QUESTIONS.md) for unresolved decisions and [Roadmap](docs/ROADMAP.md) for sequencing.
4. Review the decision records in [docs/decisions](docs/decisions/) when changing foundational direction.

## Repository map

- `docs/` — product vision, design, roadmap, and playtest record
- `docs/decisions/` — rationale and status for foundational choices
- `AGENTS.md` — working agreements for human and AI contributors

## Current status

Phase 1 is a local browser prototype: a persistent squad screen, a 5-3-2 starting XI, player inspection, role-recipe tracking, a mock transfer window, and a contextual matchday briefing. It has no backend, persistence, or match simulation. Its numerical values and mock data are provisional.

The product direction establishes one persistent squad-building home screen. Markets and matches/results are contextual phases on that screen; the pitch and squad remain its visual center. The synergy direction is role-based combination recipes with progressive activation, influenced by formation and amplified by managers.

## Run locally

```sh
npm install
npm run dev
```

Run the focused interaction suite with `npm test`, and create a production build with `npm run build`.

## Initial technical direction

**Current stack:** React, TypeScript, and Vite. React fits the card, pitch, and contextual phase interface; TypeScript keeps player, squad, and recipe types explicit; Vite provides a small browser development/build setup. Player data and synergy recipes live outside UI components. Local React state supports this first slice; persistence is not implemented.

The current slice keeps player/formation types and the role-recipe evaluator outside React components; UI state and rendering stay in the browser layer. As the simulation grows, keep its rules framework-independent, put tuning in explicit data, and inject seeded randomness where needed. Match evaluation, persistence, and randomized market generation are not implemented yet. Avoid premature packages and abstractions.

Treat structural decisions separately from numerical tuning. Current structural direction includes the twelve positions, squad and market sizes, and campaign format; ratings, costs, rewards, probabilities, recipe thresholds, and other balance values remain provisional until tested.

# Lower League

Lower League is a casual, browser-based football squad-building roguelike. Players build a club from Division 10 toward the Champions League; matches evaluate the decisions made while recruiting, developing, and composing a squad.

This repository currently contains the product foundation and development guidance. The game application has not been implemented.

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

Documentation foundation only. No runtime, dependencies, or gameplay systems have been added. The first implementation milestone should establish a small, deterministic simulation slice and test harness before building the interface around it.

## Initial technical direction

**Recommendation for the first browser prototype:** React, TypeScript, and Vite. React fits the card, pitch, and contextual phase interface; TypeScript helps keep player, squad, and simulation boundaries explicit; Vite provides a small browser development/build setup. This is a recommendation, not an installed or locked stack. Revisit it if the prototype’s rendering needs make a canvas-first approach clearly more suitable.

Keep a small framework-independent domain/simulation module separate from React. Put types and pure rules for squad composition, position fit, synergies, and match evaluation there; pass balance configuration and a seeded random source into logic that needs them. Keep UI state and rendering in the browser layer. Add persistence only after a concrete prototype need is known. Avoid premature packages and abstractions.

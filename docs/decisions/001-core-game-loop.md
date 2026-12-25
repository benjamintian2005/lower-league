# 001: Core game loop

- **Status:** Accepted direction; detailed match and turn mechanics unresolved
- **Date:** 2026-12-25

## Decision

Center play on building a club and squad, with matches evaluating those decisions. Progression starts in Division 10 and aims toward the Champions League. A division contains four clubs, each playing three matches; first place earns promotion, money, and improved market rarity.

## Rationale

Squad-building is the stated primary experience. This loop connects recruitment, development, composition, and progression while keeping matches consequential. It avoids turning the game into a conventional management simulator.

## Boundaries and open points

Match resolution, schedule structure, tie-breaks, failure behavior, and reward amounts are unresolved. Define the smallest useful match model through a testable prototype; do not infer a full simulation from the football setting.

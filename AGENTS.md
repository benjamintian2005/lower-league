# Agent instructions

## Before you work

- Read the relevant material in `docs/` before implementing or changing game behavior. At minimum, read `VISION.md`, `DESIGN_PRINCIPLES.md`, and the relevant section of `GAME_DESIGN.md`.
- Inspect the repository and existing conventions before editing. Do not assume this documentation-only baseline has an application scaffold.
- For substantial work, write a brief plan that names affected areas, design assumptions, and verification steps.
- Treat `docs/decisions/` as the record of foundational choices. A decision marked provisional is guidance, not a final mechanic.

## Design and implementation

- Keep simulation and domain rules independent of UI components and browser APIs.
- Keep balancing values in explicit configuration/data, not scattered through logic. Avoid adding a generic framework before a real need exists.
- Make randomness injectable and seedable so simulation runs can be reproduced.
- Write focused tests for gameplay mechanics and important edge cases.
- Keep the primary experience centered on one squad-building screen with contextual phases; do not introduce permanent navigation tabs without an explicit design change.
- Do not silently change established design principles. Explain conflicts and update the relevant documentation and decision record when a meaningful decision changes.
- Do not add multiplayer, complex contracts, wages, injuries, or other out-of-scope management systems to the initial prototype without an explicit product decision.

## Completion

- Run the relevant tests and build before declaring an implementation task complete, and report the commands and results. If the repository does not yet have those scripts, state that clearly and do not claim they passed.
- Update documentation when implementation materially changes product behavior, terminology, or a recorded decision.
- Do not install dependencies, publish, or deploy unless the task explicitly authorizes it.

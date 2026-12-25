# Contributing

Read [AGENTS.md](AGENTS.md) and the relevant documents in `docs/` before making changes. For gameplay work, preserve the distinction between established direction, provisional mechanics, and open questions.

## Changes

- Inspect existing files and conventions before editing.
- Keep simulation rules independent of UI and browser APIs.
- Put balance values in explicit configuration and make randomness reproducible.
- Add focused tests for gameplay behavior when implementation begins.
- Update the relevant design docs and decision record when a product decision changes.
- Do not add out-of-scope management systems without an explicit product decision.

## Pull requests

Describe the player-facing or repository change, the design documents that informed it, and how you verified it. For implementation work, report the test and build commands and their results. For documentation-only changes, summarize the docs reviewed and changed.

This repository currently has no application scaffold or automated checks.

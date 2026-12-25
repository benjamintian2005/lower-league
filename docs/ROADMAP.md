# Roadmap

This is a sequencing proposal, not a committed schedule. It deliberately postpones broad content production until the core decision loop can be evaluated.

## 0. Foundation (complete)

Document vision, design principles, initial architecture, and open questions. The product foundation is in place.

## 1. First playable interface — Phase 1 slice implemented on feature branch

The current slice builds a responsive browser experience around the one persistent squad-building home screen, keeping the pitch and squad central. Market and matchday appear as contextual phases. It includes a 5-3-2, player inspection, five mock role recipes with progressive activation, a local purchase and substitute swap flow, and a next-phase briefing. There is no full match simulation, save system, or backend. Validate whether players understand composition tradeoffs; content and numerical tuning remain provisional until playtested.

## 2. Deterministic simulation slice — recommended next milestone

Define the smallest testable loop that can compare a squad composition and produce an explainable result. Establish domain types that keep roles, traits, and attributes distinct; configurable balance data; injected seeded randomness where randomness is needed; and focused tests. Keep UI out of the simulation package/module. Exercise a small role-based combination recipe with progressive activation, formation influence, and manager amplification that does not gate activation. Agree on the minimum match abstraction before coding it. Treat all numerical tuning as provisional.

## 3. Campaign and market loop

Add a compact division progression and contextual transfer phase, with reproducible market generation and clear promotion consequences. Avoid adding unrelated management systems.

## 4. Development and breadth

Explore player development, aging, manager adaptation, broader synergy combinations, and progression balance based on observed playtests.

## 5. Presentation and iteration

Improve visual polish, feedback, accessibility, and session pacing while maintaining legible consequences. Expand content only where it supports distinct viable team identities.

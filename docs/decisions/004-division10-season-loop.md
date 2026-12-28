# 004: Division 10 season loop

- **Status:** Accepted structure; balance provisional
- **Date:** 2026-12-25

## Decision

A Division 10 season has four clubs playing a three-round, six-fixture round robin. Each club plays once per matchday. Simulate both fixtures on every matchday; show the player club's match prominently and the rival fixture result compactly.

The player's transfer windows open before Matchday 1 and after Matchday 1. The player receives match rewards immediately after their club's match result. The season ends with standings; rank by points, goal difference, then goals scored. If multiple clubs remain tied for first after those criteria, resolve promotion with a playoff.

The player can buy, sell, and reroll during a window. Selling is limited to bench players. Promotion is awarded only to the playoff winner or the sole first-place club.

## Rationale

The round robin gives every club three matches and complete standings while keeping the player's fixture central. A compact rival result preserves league context without introducing a separate dashboard. Limiting sales to the bench protects a valid match lineup.

## Provisional details and boundaries

The number and cost of rerolls, player prices, starting funds, sale values, match rewards, match strength weights, and playoff presentation remain configurable balance or presentation choices. The playoff is a promotion tiebreak only; this decision does not specify later divisions or a full campaign beyond the Division 10 season.

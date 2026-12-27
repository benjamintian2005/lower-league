import { describe, expect, it } from 'vitest'
import { DIVISION_10_CONFIG, MATCH_CONFIG } from './config'
import { runMatchExperiment, runSeasonExperiment, serializeSimulationReport } from './simulation-harness'

describe('headless seeded simulation harness', () => {
  it('replays match batches and produces a stable serializable report', () => {
    const options = { seed: 'harness-match-repeatability', iterations: 72 }
    const first = runMatchExperiment(options)
    const replay = runMatchExperiment(options)

    expect(replay).toEqual(first)
    expect(serializeSimulationReport(replay)).toBe(serializeSimulationReport(first))
    expect(first.outcome.wins + first.outcome.draws + first.outcome.losses).toBe(options.iterations)
    expect(first.outcome.winRate + first.outcome.drawRate + first.outcome.lossRate).toBeCloseTo(1)
  })

  it('measures the effect of attribute strength with paired seeded matches', () => {
    const baseline = runMatchExperiment({ seed: 'attribute-strength-comparison', iterations: 512 })
    const stronger = runMatchExperiment({ seed: 'attribute-strength-comparison', iterations: 512, homeAdjustment: { attributeDelta: 6 } })

    expect(stronger.averageFactors.attributes).toBeGreaterThan(baseline.averageFactors.attributes)
    expect(stronger.outcome.winRate).toBeGreaterThan(baseline.outcome.winRate)
  })

  it('measures incomplete and completed role combinations separately from direct role and manager bonuses', () => {
    const neutralAdjustments = {
      ...MATCH_CONFIG,
      roleAdjustmentByRole: {},
      traitAdjustmentByName: {},
      managerSpecialtyMultiplier: 0,
      preferredFormationBonus: 0,
    }
    const options = { seed: 'synergy-stage-comparison', iterations: 96, matchConfig: neutralAdjustments }
    const incomplete = runMatchExperiment(options)
    // Phase 2.3 recipes take three roles. The starting XI is missing a Channel
    // Runner and a Box-to-Box, so completing both finishes Transition Attack
    // (Anchor + Box-to-Box + Channel Runner) and Direct Outlet (Target Forward
    // + Pressing Forward + Channel Runner). Luca Vale and Jonas Pike are the
    // two starters whose roles no recipe depends on.
    const completed = runMatchExperiment({
      ...options,
      homeAdjustment: { roleOverrides: { 'luca-vale': 'Channel Runner', 'jonas-pike': 'Box-to-Box' } },
    })

    expect(incomplete.synergyStagesByRecipe['transition-attack'].Dormant).toBe(options.iterations)
    expect(incomplete.synergyStagesByRecipe['direct-outlet'].Emerging).toBe(options.iterations)
    expect(completed.synergyStagesByRecipe['transition-attack'].Activated).toBe(options.iterations)
    expect(completed.synergyStagesByRecipe['direct-outlet'].Activated).toBe(options.iterations)
    expect(completed.averageFactors.synergy).toBeGreaterThan(incomplete.averageFactors.synergy)
  })

  it('replays full season summaries and accounts for every league match and promotion result', () => {
    const options = { seed: 'harness-season-repeatability', iterations: 12 }
    const first = runSeasonExperiment(options)
    const replay = runSeasonExperiment(options)

    expect(replay).toEqual(first)
    expect(serializeSimulationReport(replay)).toBe(serializeSimulationReport(first))
    expect(first.matchOutcomes.wins + first.matchOutcomes.draws + first.matchOutcomes.losses).toBe(options.iterations * 3)
    expect(first.promotion.directPromotions + first.promotion.playoffPromotions).toBe(first.promotion.promotedSeasons)
    expect(Object.values(first.promotion.finalPositionCounts).reduce((sum, count) => sum + count, 0)).toBe(options.iterations)
  })

  it('rejects invalid experiment counts and non-Division-10 season structure', () => {
    expect(() => runMatchExperiment({ seed: 'zero', iterations: 0 })).toThrow(RangeError)
    expect(() => runSeasonExperiment({ seed: 'zero', iterations: -1 })).toThrow(RangeError)
    expect(() => runSeasonExperiment({ seed: 'wrong-structure', iterations: 1, divisionConfig: { ...DIVISION_10_CONFIG, clubsPerDivision: 5 } })).toThrow(RangeError)
  })
})

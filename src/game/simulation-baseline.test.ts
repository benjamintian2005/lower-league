import { describe, expect, it } from 'vitest'
import { PLAYER_RATING_RECONCILIATION } from '../data/players'
import { MATCH_CONFIG } from './config'
import { runMatchExperiment, runSeasonExperiment } from './simulation-harness'

describe('Phase 2.1 simulation baseline', () => {
  it('prints a reproducible 2,000-match and 1,000-season report', () => {
    const matchSeed = 'phase-2.1-match-baseline-v1'
    const seasonSeed = 'phase-2.1-season-baseline-v1'
    const neutralSynergyConfig = {
      ...MATCH_CONFIG,
      roleAdjustmentByRole: {},
      traitAdjustmentByName: {},
      managerSpecialtyMultiplier: 0,
      preferredFormationBonus: 0,
    }
    const baseline = runMatchExperiment({ seed: matchSeed, iterations: 2000 })
    const strongerAttributes = runMatchExperiment({ seed: matchSeed, iterations: 2000, homeAdjustment: { attributeDelta: 5 } })
    const incompleteSynergies = runMatchExperiment({ seed: matchSeed, iterations: 2000, matchConfig: neutralSynergyConfig })
    const completedSynergies = runMatchExperiment({
      seed: matchSeed,
      iterations: 2000,
      matchConfig: neutralSynergyConfig,
      homeAdjustment: { roleOverrides: { 'emil-novak': 'Channel Runner' } },
    })
    const seasons = runSeasonExperiment({ seed: seasonSeed, iterations: 1000 })
    const report = {
      matchSeed,
      matchIterationsPerScenario: 2000,
      matchScenarios: {
        baseline: { outcomes: baseline.outcome, averageStrength: baseline.averageStrength },
        playerAttributesPlus5: { outcomes: strongerAttributes.outcome, averageStrength: strongerAttributes.averageStrength },
        incompleteSynergies: { outcomes: incompleteSynergies.outcome, averageSynergyFactor: incompleteSynergies.averageFactors.synergy, stages: incompleteSynergies.synergyStagesByRecipe },
        completedSynergies: { outcomes: completedSynergies.outcome, averageSynergyFactor: completedSynergies.averageFactors.synergy, stages: completedSynergies.synergyStagesByRecipe },
      },
      seasonSeed,
      seasons,
      ratingChanges: PLAYER_RATING_RECONCILIATION.filter((entry) => entry.difference !== 0),
    }

    expect(baseline.outcome.wins + baseline.outcome.draws + baseline.outcome.losses).toBe(2000)
    expect(strongerAttributes.averageFactors.attributes).toBeGreaterThan(baseline.averageFactors.attributes)
    expect(completedSynergies.averageFactors.synergy).toBeGreaterThan(incompleteSynergies.averageFactors.synergy)
    expect(seasons.matchOutcomes.wins + seasons.matchOutcomes.draws + seasons.matchOutcomes.losses).toBe(3000)
    console.info(`SIMULATION_BASELINE_REPORT\n${JSON.stringify(report, null, 2)}`)
  })
})

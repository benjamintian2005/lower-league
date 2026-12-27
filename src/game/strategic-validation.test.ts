import { describe, expect, it } from 'vitest'
import { runFormationExperiment, runPhilosophyExperiment, runRecruitmentPolicyExperiment, runSynergyRecipeExperiment } from './strategic-validation'

describe('Phase 2.2 strategic validation experiments', () => {
  it('compares the three shapes using comparable lineups and paired random streams', () => {
    const first = runFormationExperiment('formation-paired-seed', 48)
    const replay = runFormationExperiment('formation-paired-seed', 48)

    expect(replay).toEqual(first)
    expect(first.map((entry) => entry.formation)).toEqual(['5-3-2', '4-3-3', '4-2-3-1'])
    expect(Math.max(...first.map((entry) => entry.meanStartingOverall)) - Math.min(...first.map((entry) => entry.meanStartingOverall))).toBeLessThanOrEqual(1)
    expect(first.every((entry) => entry.naturalFits === 11 && entry.secondaryFits === 0 && entry.outOfPosition === 0)).toBe(true)
    expect(first[0].pairedWinRateDifferenceVs532).toBe(0)
  })

  it('confirms current manager philosophy labels do not affect any simulated match', () => {
    const results = runPhilosophyExperiment('philosophy-paired-seed', 48)
    expect(results.map((entry) => entry.philosophy)).toEqual(['Counterattack', 'Possession', 'Gegenpress'])
    expect(results.every((entry) => entry.currentlyInfluencedSituation === null)).toBe(true)
    expect(results.every((entry) => entry.identicalMatchByMatchToCounterattack)).toBe(true)
    expect(results[0].outcomes).toEqual(results[1].outcomes)
    expect(results[1].outcomes).toEqual(results[2].outcomes)
  })

  it('shows the five completed recipes share one generic strength effect', () => {
    const results = runSynergyRecipeExperiment('synergy-paired-seed', 48)
    expect(results).toHaveLength(5)
    expect(results.every((entry) => entry.completedTargetRecipeActivated)).toBe(true)
    expect(results.every((entry) => entry.targetRecipeAttackBonus === 2.4 && Math.abs(entry.targetRecipeDefenceBonus - 1.8) < 0.0001)).toBe(true)
    expect(results.every((entry) => entry.completedMeanSynergyFactor > entry.incompleteMeanSynergyFactor)).toBe(true)
    expect(new Set(results.map((entry) => entry.completedAttackStrengthDelta)).size).toBeGreaterThan(1)
    expect(results.every((entry) => entry.observedMechanicalEffect === 'generic attack and defence strength only')).toBe(true)
  })

  it('replays paired recruitment policies and reports promotion uncertainty and squad outcomes', () => {
    const first = runRecruitmentPolicyExperiment('recruitment-paired-seed', 12)
    const replay = runRecruitmentPolicyExperiment('recruitment-paired-seed', 12)

    expect(replay).toEqual(first)
    expect(first.map((entry) => entry.policy)).toEqual([
      'no-purchases', 'highest-overall', 'positional-improvement', 'synergy-completion', 'youth-investment',
    ])
    expect(first.every((entry) => entry.promotionRate95[0] <= entry.promotionRate && entry.promotionRate <= entry.promotionRate95[1])).toBe(true)
    expect(first.every((entry) => entry.leagueOutcomes.wins + entry.leagueOutcomes.draws + entry.leagueOutcomes.losses === 36)).toBe(true)
    expect(first.every((entry) => Number.isFinite(entry.meanFinalFunds) && Number.isFinite(entry.meanStartingOverall))).toBe(true)
  })
})

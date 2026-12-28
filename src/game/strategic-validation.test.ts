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

  it('gives each manager philosophy a distinct route to goal and a distinct thing it denies', () => {
    const results = runPhilosophyExperiment('philosophy-paired-seed', 48)
    expect(results.map((entry) => entry.philosophy)).toEqual(['Counterattack', 'Possession', 'Gegenpress'])

    // Phase 2.2 measured all three as byte-identical. They must now differ.
    expect(results.slice(1).every((entry) => entry.identicalMatchByMatchToCounterattack)).toBe(false)
    expect(results[0].outcomes).not.toEqual(results[1].outcomes)

    // A manager shifts emphasis; they do not overwrite the squad's identity.
    // This XI completes Controlled Build-up, so build-up stays its lead channel
    // under every philosophy. What must change is the relative emphasis.
    expect(results[1].channelShare['build-up']).toBeGreaterThan(results[0].channelShare['build-up'])
    expect(results[0].channelShare.transition).toBeGreaterThan(results[1].channelShare.transition)
    expect(results[2].channelShare.transition).toBeGreaterThan(results[1].channelShare.transition)

    // Each defends something different: Counterattack sits central, Possession
    // denies the counter, Gegenpress strangles the opponent's build-up.
    expect(results[0].resistanceChannels).toContain('central')
    expect(results[1].resistanceChannels).toContain('transition')
    expect(results[2].resistanceChannels).toContain('build-up')
    expect(new Set(results.map((entry) => entry.resistanceChannels.join('/'))).size).toBe(3)
  })

  it('gives each completed recipe a distinct chance distribution, not one shared buff', () => {
    const results = runSynergyRecipeExperiment('synergy-paired-seed', 48)
    expect(results).toHaveLength(5)
    expect(results.every((entry) => entry.completedTargetRecipeActivated)).toBe(true)
    expect(results.every((entry) => entry.completedMeanSynergyFactor > entry.incompleteMeanSynergyFactor)).toBe(true)

    // The acceptance criterion for Phase 2.3: swapping one recipe for another
    // must change WHICH channel dominates, not only the size of one number.
    const leadByRecipe = Object.fromEntries(results.map((entry) => [entry.recipeId, entry.completedLeadChannel]))
    expect(leadByRecipe['transition-attack']).toBe('transition')
    expect(leadByRecipe['controlled-build-up']).toBe('build-up')
    expect(leadByRecipe['wide-overload']).toBe('wide')
    expect(leadByRecipe['midfield-control']).toBe('central')
    expect(leadByRecipe['direct-outlet']).toBe('direct')

    // Every recipe measurably moves the distribution away from dormant.
    expect(results.every((entry) => entry.largestChannelShift > 0.02)).toBe(true)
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

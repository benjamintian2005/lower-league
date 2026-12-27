import { describe, expect, it } from 'vitest'
import { runStrategicValidation } from './strategic-validation'

describe('Phase 2.3 strategic validation baseline', () => {
  it('prints paired formation, philosophy, synergy, and recruitment experiments', () => {
    const report = runStrategicValidation('phase-2.2-strategic-baseline-v1', 2000, 1000)

    expect(report.formations.map((entry) => entry.formation)).toEqual(['5-3-2', '4-3-3', '4-2-3-1'])
    expect(report.managerPhilosophies).toHaveLength(3)
    // Phase 2.2 measured every philosophy as byte-identical. Phase 2.3 made the
    // engine read Manager.philosophy, so this must no longer hold.
    expect(report.managerPhilosophies.slice(1).some((entry) => entry.identicalMatchByMatchToCounterattack)).toBe(false)
    expect(new Set(report.managerPhilosophies.map((entry) => entry.leadChannel + entry.resistanceChannels.join('/'))).size).toBeGreaterThan(1)
    expect(report.synergies).toHaveLength(5)
    expect(report.synergies.every((entry) => entry.completedTargetRecipeActivated)).toBe(true)
    // Each recipe must dominate a different channel, not share one generic buff.
    expect(new Set(report.synergies.map((entry) => entry.completedLeadChannel)).size).toBe(5)
    expect(report.recruitmentPolicies).toHaveLength(5)
    const noPurchase = report.recruitmentPolicies.find((entry) => entry.policy === 'no-purchases')!
    const youth = report.recruitmentPolicies.find((entry) => entry.policy === 'youth-investment')!
    expect(youth.promotionRate).toBe(noPurchase.promotionRate)
    expect(report.methodology.applicationGameplayChanged).toBe(true)
    console.info(`STRATEGIC_VALIDATION_REPORT\n${JSON.stringify(report, null, 2)}`)
    // 2,000 paired matches x 5 scenarios plus 1,000 seasons x 5 policies, at 20
    // chance rolls per side. Comfortably over the 5s default when the suite
    // runs its files in parallel.
  }, 60_000)
})

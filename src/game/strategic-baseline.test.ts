import { describe, expect, it } from 'vitest'
import { runStrategicValidation } from './strategic-validation'

describe('Phase 2.2 strategic validation baseline', () => {
  it('prints paired formation, philosophy, synergy, and recruitment experiments', () => {
    const report = runStrategicValidation('phase-2.2-strategic-baseline-v1', 2000, 1000)

    expect(report.formations.map((entry) => entry.formation)).toEqual(['5-3-2', '4-3-3', '4-2-3-1'])
    expect(report.managerPhilosophies).toHaveLength(3)
    expect(report.managerPhilosophies.every((entry) => entry.identicalMatchByMatchToCounterattack)).toBe(true)
    expect(report.synergies).toHaveLength(5)
    expect(report.synergies.every((entry) => entry.completedTargetRecipeActivated)).toBe(true)
    expect(report.recruitmentPolicies).toHaveLength(5)
    const noPurchase = report.recruitmentPolicies.find((entry) => entry.policy === 'no-purchases')!
    const youth = report.recruitmentPolicies.find((entry) => entry.policy === 'youth-investment')!
    expect(youth.promotionRate).toBe(noPurchase.promotionRate)
    expect(report.methodology.applicationGameplayChanged).toBe(false)
    console.info(`STRATEGIC_VALIDATION_REPORT\n${JSON.stringify(report, null, 2)}`)
  })
})

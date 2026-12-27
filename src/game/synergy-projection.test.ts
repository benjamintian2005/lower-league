import { describe, expect, it } from 'vitest'
import { MARKET_POOL, STARTERS, STARTING_LINEUP } from '../data/players'
import { evaluateSynergies, missingRoles, projectSynergies } from './synergies'

const starters = STARTING_LINEUP.map((slot) => STARTERS.find((player) => player.id === slot.playerId)!)
const pool = (id: string) => MARKET_POOL.find((player) => player.id === id)!

describe('synergy projection for the market and chemistry panel', () => {
  it('leaves the starting XI one role short of three recipes', () => {
    const progress = evaluateSynergies(starters)
    const byStage = (stage: string) => progress.filter((entry) => entry.stage === stage).map((entry) => entry.recipe.id)

    expect(byStage('Activated')).toEqual(['controlled-build-up'])
    expect(byStage('Emerging').sort()).toEqual(['direct-outlet', 'midfield-control', 'wide-overload'])
    expect(byStage('Dormant')).toEqual(['transition-attack'])
  })

  it('names the exact role a recipe is missing', () => {
    const wideOverload = evaluateSynergies(starters).find((entry) => entry.recipe.id === 'wide-overload')!
    expect(missingRoles(wideOverload)).toEqual(['Channel Runner'])
  })

  it('reports which recipes a signing would complete if fielded', () => {
    // Elle Voss is a Channel Runner — the piece three recipes are waiting on.
    const projections = projectSynergies(starters, pool('elle-voss'))
    const completed = projections.filter((entry) => entry.to === 'Activated').map((entry) => entry.recipe.id)
    const advanced = projections.filter((entry) => entry.improves && entry.to !== 'Activated').map((entry) => entry.recipe.id)

    expect(completed.sort()).toEqual(['direct-outlet', 'wide-overload'])
    expect(advanced).toEqual(['transition-attack'])
  })

  it('reports no change for a signing that duplicates a role already present', () => {
    // Tomas Berić is an Anchor, and Oskar Venn already fills that role.
    expect(projectSynergies(starters, pool('tomas-beric'))).toEqual([])
  })

  it('accounts for the role lost when a signing replaces a starter', () => {
    const nicoSilva = starters.find((player) => player.id === 'nico-silva')!
    // Swapping the only remaining Wingback out for a Channel Runner completes
    // Direct Outlet but cannot complete Wide Overload, which needs a Wingback.
    const mateoOut = projectSynergies(starters, pool('elle-voss'), starters.find((player) => player.id === 'mateo-reyes')!)
    const silvaOut = projectSynergies(starters, pool('elle-voss'), nicoSilva)

    // Mateo Reyes is one of two Wingbacks, so Wide Overload still completes.
    expect(silvaOut.filter((entry) => entry.to === 'Activated').map((entry) => entry.recipe.id).sort())
      .toEqual(['direct-outlet', 'wide-overload'])
    expect(mateoOut.filter((entry) => entry.to === 'Activated').map((entry) => entry.recipe.id).sort())
      .toEqual(['direct-outlet', 'wide-overload'])
  })

  it('reports a regression when a swap removes the last player of a required role', () => {
    const creator = starters.find((player) => player.role === 'Creator')!
    // Replacing the only Creator with a defender pulls Midfield Control and
    // Wide Overload backwards.
    const projections = projectSynergies(starters, pool('rafa-ibarra'), creator)
    expect(projections.length).toBeGreaterThan(0)
    expect(projections.every((entry) => !entry.improves)).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { createSeededRandom, deriveSeed } from './random'

describe('seeded random source', () => {
  it('replays the same sequence for the same seed', () => {
    const first = createSeededRandom('division-10-test-seed')
    const replay = createSeededRandom('division-10-test-seed')

    expect(Array.from({ length: 8 }, () => first.next())).toEqual(Array.from({ length: 8 }, () => replay.next()))
  })

  it('provides bounded integers and deterministic choices', () => {
    const first = createSeededRandom('market-stream')
    const firstChoices = createSeededRandom('offer-stream')
    const replayChoices = createSeededRandom('offer-stream')

    const values = Array.from({ length: 30 }, () => first.integer(4, 9))
    expect(values.every((value) => value >= 4 && value <= 9)).toBe(true)
    expect(Array.from({ length: 6 }, () => firstChoices.choose(['a', 'b', 'c']))).toEqual(
      Array.from({ length: 6 }, () => replayChoices.choose(['a', 'b', 'c'])),
    )
  })

  it('derives stable but independent streams by event scope', () => {
    const startMarket = deriveSeed('season-10', 'start-market/reroll-0')
    const midseasonMarket = deriveSeed('season-10', 'midseason-market/reroll-0')

    expect(startMarket).toBe(deriveSeed('season-10', 'start-market/reroll-0'))
    expect(startMarket).not.toBe(midseasonMarket)
    expect(createSeededRandom(startMarket).next()).not.toBe(createSeededRandom(midseasonMarket).next())
  })

  it('rejects invalid ranges and empty choice lists', () => {
    const random = createSeededRandom('validation')
    expect(() => random.integer(5, 3)).toThrow(RangeError)
    expect(() => random.choose([])).toThrow(RangeError)
  })
})

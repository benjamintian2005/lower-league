import type { CampaignSeed, RandomSource } from './domain'

/** Stable scope key for an independent random stream within a campaign. */
export function deriveSeed(campaignSeed: CampaignSeed, scope: string): CampaignSeed {
  return `${campaignSeed}::${scope}`
}

function hashSeed(seed: CampaignSeed): number {
  let hash = 2166136261
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** A small deterministic PRNG. All random game rules receive this through RandomSource. */
export function createSeededRandom(seed: CampaignSeed): RandomSource {
  let state = hashSeed(seed)

  function next(): number {
    state = (state + 0x6d2b79f5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }

  return {
    next,
    integer(minInclusive, maxInclusive) {
      if (!Number.isInteger(minInclusive) || !Number.isInteger(maxInclusive) || maxInclusive < minInclusive) {
        throw new RangeError('Random integer bounds must be ordered integers.')
      }
      return minInclusive + Math.floor(next() * (maxInclusive - minInclusive + 1))
    },
    choose<T>(values: readonly T[]): T {
      if (values.length === 0) throw new RangeError('Cannot choose from an empty list.')
      return values[Math.floor(next() * values.length)]
    },
  }
}

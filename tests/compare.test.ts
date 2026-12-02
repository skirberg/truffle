import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { DEFAULT_PAIR, compare, comparePath, tileHeights, times, totalPerAcre } from '@/lib/compare'
import type { Lot } from '@/lib/types'

const snap = JSON.parse(gunzipSync(readFileSync('data/snapshot.json.gz')).toString()) as { lots: Lot[] }
const byId = new Map(snap.lots.map((l) => [l.id, l]))

describe('an acre against an acre', () => {
  it('opens on Royal Palm Place and The Home Depot, both on record', () => {
    const a = byId.get(DEFAULT_PAIR[0])!
    const b = byId.get(DEFAULT_PAIR[1])!
    expect(a.name).toBe('Royal Palm Place')
    expect(b.name).toBe('The Home Depot')
    const c = compare(a, b)!
    // land: $5.66M an acre downtown against $0.76M on Glades Rd
    expect(c.headline).toBe('An acre of Royal Palm Place is worth 7.4 times an acre of The Home Depot.')
    expect(c.withBuildings).toBe('That is the land alone. With the buildings, 11 times: $12M an acre against $1.1M.')
  })

  it('names the lot worth more first, whichever order the link gives', () => {
    const a = byId.get(DEFAULT_PAIR[0])!
    const b = byId.get(DEFAULT_PAIR[1])!
    expect(compare(b, a)!.headline).toBe(compare(a, b)!.headline)
  })

  it('says so when they are about the same, and when the buildings turn it around', () => {
    const lot = (vpa: number, land: number, building: number, acres: number) => ({ ...byId.get(DEFAULT_PAIR[0])!, name: `Lot ${vpa}`, vpa, land, building, acres })
    expect(compare(lot(1_000_000, 1e6, 0, 1), lot(1_050_000, 1.05e6, 0, 1))!.headline).toBe('An acre of Lot 1050000 is worth about what an acre of Lot 1000000 is.')
    const c = compare(lot(2_000_000, 2e6, 0.1e6, 1), lot(1_000_000, 1e6, 9e6, 1))!
    expect(c.withBuildings).toBe('That is the land alone. With the buildings, Lot 1000000 is worth more per acre: $10M against $2.1M.')
  })

  it('has nothing to compare without a land value', () => {
    const a = byId.get(DEFAULT_PAIR[0])!
    expect(compare(a, { ...a, vpa: 0 })).toBeNull()
  })

  it('counts and words', () => {
    expect(times(7.4, 1)).toBe('7.4 times')
    expect(times(2, 1)).toBe('2 times')
    expect(times(10.7, 1)).toBe('11 times')
    expect(totalPerAcre({ ...byId.get(DEFAULT_PAIR[0])!, acres: 0 })).toBeNull()
    expect(comparePath('a b', 'c')).toBe('/compare/a%20b/c')
  })

  it('draws heights to scale: 7.4 times the value stands 7.4 times as tall', () => {
    const a = byId.get(DEFAULT_PAIR[0])!
    const b = byId.get(DEFAULT_PAIR[1])!
    const [ha, hb] = tileHeights(a, b, 200)
    expect(ha).toBe(200)
    expect(ha / hb).toBeCloseTo(a.vpa / b.vpa, 6)
    // a lot far below the other still shows as a tile, and one with no value shows none
    expect(tileHeights({ vpa: 10_000_000 }, { vpa: 10_000 }, 200)).toEqual([200, 6])
    expect(tileHeights({ vpa: 1 }, { vpa: 0 }, 200)[1]).toBe(0)
  })
})

import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { NOW, feet, riseFt, standing, timeTotals, underIn, underwater, yearUnder } from '@/lib/time'
import type { Lot } from '@/lib/types'

describe('NOAA’s paths at Virginia Key', () => {
  it('start at zero in 2005 and read NOAA’s decades exactly', () => {
    expect(riseFt(2005, 'intermediate')).toBe(0)
    expect(riseFt(1950, 'high')).toBe(0)
    expect(riseFt(2050, 'intermediate')).toBeCloseTo(32 / 30.48, 6)
    expect(riseFt(2100, 'intermediate')).toBeCloseTo(111 / 30.48, 6)
    expect(riseFt(2100, 'high')).toBeCloseTo(212 / 30.48, 6)
    expect(riseFt(2150, 'low')).toBeCloseTo(63 / 30.48, 6)
    expect(riseFt(2200, 'low')).toBeCloseTo(63 / 30.48, 6)
  })
  it('read between the decades in a straight line', () => {
    // 2045 on the intermediate path: halfway from 23 cm to 32 cm.
    expect(riseFt(2045, 'intermediate')).toBeCloseTo(27.5 / 30.48, 6)
  })
  it('rise faster on the higher paths', () => {
    for (const y of [2050, 2080, 2100, 2150]) {
      expect(riseFt(y, 'low')).toBeLessThan(riseFt(y, 'intermediate'))
      expect(riseFt(y, 'intermediate')).toBeLessThan(riseFt(y, 'high'))
    }
  })
})

describe('when the sea reaches a lot', () => {
  it('is the first year the path reaches its level', () => {
    // 3 ft is 91.44 cm: the intermediate path passes 88 cm in 2090 and 111 cm in 2100, so 2092.
    expect(yearUnder(3, 'intermediate')).toBe(2092)
    expect(riseFt(2091, 'intermediate')).toBeLessThan(3)
    expect(riseFt(2092, 'intermediate')).toBeGreaterThanOrEqual(3)
  })
  it('is now for a lot already under water at high tide, and never past 2150 on the low path for 3 ft', () => {
    expect(yearUnder(0, 'low')).toBe(NOW)
    expect(yearUnder(3, 'low')).toBeNull()
  })
  it('never floods the past: before now the map is the record', () => {
    expect(underIn(0, NOW - 1, 'high')).toBe(false)
    expect(underIn(0, NOW, 'low')).toBe(true)
    expect(underIn(null, 2150, 'high')).toBe(false)
    expect(underIn(2, 2060, 'intermediate')).toBe(false)
    expect(underIn(2, 2080, 'intermediate')).toBe(true)
  })
})

describe('the totals the panel reads', () => {
  const lots: Pick<Lot, 'built' | 'sea' | 'land'>[] = [
    { built: 1925, sea: null, land: 100 },
    { built: 1970, sea: 2, land: 200 },
    { built: 1970, sea: 0, land: 0 },
    { built: null, sea: 4.5, land: 400 },
    { built: 2020, sea: 10, land: 800 },
  ]
  const t = timeTotals(lots)
  it('count buildings standing by year', () => {
    expect(standing(t, 1924)).toEqual({ up: 0, all: 4 })
    expect(standing(t, 1970)).toEqual({ up: 3, all: 4 })
    expect(standing(t, NOW)).toEqual({ up: 4, all: 4 })
  })
  it('count lots and land under water by year and path', () => {
    expect(underwater(t, 2000, 'high')).toEqual({ lots: 0, land: 0, rise: 0 })
    expect(underwater(t, NOW, 'intermediate').lots).toBe(1)
    const w = underwater(t, 2100, 'intermediate')
    expect(w.lots).toBe(2)
    expect(w.land).toBe(200)
    expect(underwater(t, 2150, 'high')).toMatchObject({ lots: 4, land: 1400 })
    expect(underwater(t, 2150, 'intermediate')).toMatchObject({ lots: 3, land: 600 })
  })
  it('write feet the way the panel does', () => {
    expect(feet(2.04)).toBe('2 ft')
    expect(feet(3.64)).toBe('3.6 ft')
  })
})

describe('the Boca records', () => {
  const snap = JSON.parse(gunzipSync(readFileSync('data/snapshot.json.gz')).toString()) as { lots: Pick<Lot, 'built' | 'sea' | 'land'>[] }
  it('carry a year built for most lots and a sea level in half feet from 0 to 10', () => {
    const years = snap.lots.filter((l) => l.built)
    expect(years.length).toBeGreaterThan(snap.lots.length / 2)
    expect(years.every((l) => l.built! > 1800 && l.built! <= NOW)).toBe(true)
    const seas = snap.lots.filter((l) => l.sea !== null && l.sea !== undefined)
    expect(seas.length).toBeGreaterThan(0)
    expect(seas.every((l) => l.sea! >= 0 && l.sea! <= 10 && Number.isInteger(l.sea! * 2))).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { creditFor, sourcesFor } from '@/lib/copy'
import { isStateLot, lotFromTile, nearestState, stateAt, stateOf, townOnMap } from '@/lib/state-lots'
import type { Pull } from '@/lib/types'

// Two states in the tiles: a lot says which one it is in, and names that state's source, never the other's.
const pull = (key: string, name: string): Pull => ({ key, name, url: 'https://example.org', pulled: '2026-11-24', rows: 1 })
const pulls = [
  pull('parcels', 'Palm Beach County property records'),
  pull('parcels_florida', 'Florida Department of Revenue tax roll and county parcel maps'),
  pull('parcels_washington', 'Washington State parcels (WaTech, from the counties)'),
]

describe('lots from two states', () => {
  it('knows a state lot by its id, and which state it is in', () => {
    expect(isStateLot('23-0132310550010')).toBe(true)
    expect(isStateLot('wa033-0942000005')).toBe(true)
    expect(isStateLot('06434720280000070')).toBe(false) // Palm Beach County, from the database
    expect(stateOf('wa033-0942000005')).toBe('Washington')
    expect(stateOf('58-262229630501000')).toBe('Florida')
  })

  it('names the state a point is in, and none outside them', () => {
    expect(stateAt(-122.33, 47.61)).toBe('Washington') // Seattle
    expect(stateAt(-81.38, 28.54)).toBe('Florida') // Orlando
    expect(stateAt(-98.5, 39.8)).toBeNull()
    // off the map's states, the zoomed-out title names the nearest one: Oregon reads as Washington, the Gulf as Florida
    expect(nearestState(-122.7, 45.5)).toBe('Washington')
    expect(nearestState(-84.0, 26.0)).toBe('Florida')
    expect(nearestState(-122.33, 47.61)).toBe('Washington')
  })

  it("gives a Washington lot Washington's source and its state when the tile has no town", () => {
    const lot = lotFromTile('wa033-0942000005', { a: '1301 2ND AVE', l: 21_780_000, ac: 0.5, v: 43_560_000 }, { u: 'b' }, -122.33, 47.61)
    expect(lot.place).toBe('Washington')
    expect(sourcesFor(lot, pulls).map((p) => p.key)).toEqual(['parcels_washington'])
    const fl = lotFromTile('58-262229630501000', { p: 'Orlando' }, { u: 'c' }, -81.38, 28.54)
    expect(sourcesFor(fl, pulls).map((p) => p.key)).toEqual(['parcels_florida'])
  })

  it('credits every state the map holds', () => {
    expect(creditFor(pulls)).toBe('Florida Department of Revenue, WaTech and Washington counties, Palm Beach County')
    expect(creditFor([pulls[0]!])).toBe('Palm Beach County')
  })

  it("offers a town in search only when the map holds its state, and Palm Beach County's always", () => {
    const seattle: [number, number] = [-122.33, 47.61]
    const miami: [number, number] = [-80.19, 25.77]
    const delray: [number, number] = [-80.07, 26.46]
    const boca = new Set(['parcels', 'streets'])
    expect(townOnMap(delray, boca)).toBe(true)
    expect(townOnMap(miami, boca)).toBe(false)
    expect(townOnMap(seattle, boca)).toBe(false)
    const florida = new Set(['parcels', 'parcels_florida'])
    expect(townOnMap(miami, florida)).toBe(true)
    expect(townOnMap(seattle, florida)).toBe(false)
    expect(townOnMap(seattle, new Set(['parcels', 'parcels_florida', 'parcels_washington']))).toBe(true)
  })
})

describe('a place outside the United States, drawn like a state', () => {
  it('knows Vancouver lots by their ids and where Vancouver is', async () => {
    const { isStateLot, stateOf, stateAt, STATE_PULL } = await import('@/lib/state-lots')
    expect(isStateLot('ca-van-64209756')).toBe(true)
    expect(stateOf('ca-van-64209756')).toBe('Vancouver')
    expect(STATE_PULL.Vancouver).toBe('parcels_vancouver')
    expect(stateAt(-123.12, 49.28)).toBe('Vancouver')
    // Seattle is still Washington, and Palm Beach County lots are not state lots.
    expect(stateAt(-122.33, 47.6)).toBe('Washington')
    expect(isStateLot('06434720180230130')).toBe(false)
  })
  it('knows Tallinn lots, and every value source the panel names', async () => {
    const { isStateLot, stateOf, stateAt, VALUE_PULLS } = await import('@/lib/state-lots')
    expect(isStateLot('ee-tln-78401-101-0010')).toBe(true)
    expect(stateOf('ee-tln-78401-101-0010')).toBe('Tallinn')
    expect(stateAt(24.75, 59.44)).toBe('Tallinn')
    expect([...VALUE_PULLS].sort()).toEqual(['parcels', 'parcels_florida', 'parcels_tallinn', 'parcels_vancouver', 'parcels_washington'])
  })
})


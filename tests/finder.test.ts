import { describe, expect, it } from 'vitest'
import { bucketOf, matches, pick, type Row } from '@/lib/finder-rules'

// The same cases as pipeline/tests/test_finder.py: a query must read the bucket the pipeline filed its rows in.
describe('finder buckets', () => {
  it('reads a house number by its number', () => {
    expect(bucketOf('1200 brickell ave', 4096)).toBe('a1200')
    expect(bucketOf('1200', 4096)).toBe('a1200')
    expect(bucketOf('5000a main st', 4096)).toBe(`a${5000 % 4096}`)
  })
  it('reads a street or a name by its first word that is not a direction', () => {
    expect(bucketOf('NE 3rd St', 4096)).toBe('w3r')
    expect(bucketOf('brickell', 4096)).toBe('wbr')
    expect(bucketOf('n', 4096)).toBe('wn')
    expect(bucketOf('  ', 4096)).toBeNull()
  })
})

describe('finder matches', () => {
  const lot: Row = ['23-1', '1200 Brickell Ave', 'Miami', -80.19, 25.76]
  const street: Row = ['23-2', 'Brickell Ave', 'Miami', -80.19, 25.76, 's']
  const named: Row = ['23-3', 'Brickell City Centre', '701 S Miami Ave', -80.19, 25.76, 'n']
  it('needs every typed word, the last one only started', () => {
    expect(matches('1200 brickell', lot)).toBe(true)
    expect(matches('1200 brick', lot)).toBe(true)
    expect(matches('1200 brickell ave miami', lot)).toBe(true)
    expect(matches('1200 brickell tampa', lot)).toBe(false)
  })
  it('holds a typed house number to the lot’s own', () => {
    expect(matches('12 brickell', lot)).toBe(false)
    expect(matches('120 brickell', lot)).toBe(false)
  })
  it('finds streets and named lots by their words', () => {
    expect(matches('brickell ave', street)).toBe(true)
    expect(matches('brickell city', named)).toBe(true)
    expect(matches('city centre', named)).toBe(true)
  })
})

describe('finder picks', () => {
  const rows: Row[] = [
    ['12-1', 'Las Olas Beach Club', '5100 Ocean Beach Blvd', -80.6, 28.36, 'n'],
    ['06-2', 'E Las Olas Blvd', 'Fort Lauderdale', -80.13, 26.12, 's'],
    ['06-3', 'E Las Olas Blvd', 'Fort Lauderdale', -80.14, 26.12, 's'],
    ['06-4', 'Las Margaritas', 'Gainesville', -82.39, 29.69, 'n'],
  ]
  it('puts the street first, once, and leaves out what does not answer', () => {
    const hits = pick('las olas', rows)
    expect(hits.map((h) => h.label)).toEqual(['E Las Olas Blvd', 'Las Olas Beach Club'])
    expect(hits[0]).toMatchObject({ kind: 'street', place: 'Fort Lauderdale', lon: -80.13 })
  })
  it('gives a lot where it stands, so the map can go and read it', () => {
    const hits = pick('400 s orange', [['48-1', '400 S Orange Ave', 'Orlando', -81.379, 28.537]])
    expect(hits).toEqual([{ kind: 'lot', id: '48-1', label: '400 S Orange Ave', place: 'Orlando', lon: -81.379, lat: 28.537 }])
  })
  it('offers the street of a name with the most on it first', () => {
    const streets: Row[] = [
      ['1', 'Las Olas Ln', 'Fort Myers', -81.8, 26.6, 's', 12, 900_000],
      ['2', 'E Las Olas Blvd', 'Fort Lauderdale', -80.13, 26.12, 's', 640, 2_400_000_000],
      ['3', 'Las Olas Dr', 'Dunedin', -82.7, 28.0, 's', 30, 4_100_000],
    ]
    expect(pick('las olas', streets).map((h) => h.label)).toEqual(['E Las Olas Blvd', 'Las Olas Dr', 'Las Olas Ln'])
  })
  it('puts the address that holds every typed word before one that only shares the town', () => {
    const lots: Row[] = [
      ['1', '100 N Ashley Dr', 'Tampa', -82.45, 27.94],
      ['2', '100 N Tampa St', 'Tampa', -82.45, 27.94],
    ]
    expect(pick('100 n tampa', lots)[0]!.label).toBe('100 N Tampa St')
  })
})

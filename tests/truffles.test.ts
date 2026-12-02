import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { TRUFFLES, callLine, isTruffle, record, tenthWords, tenthsWords } from '@/lib/truffles'
import type { Lot } from '@/lib/types'

describe('the truffle call', () => {
  it('is three years ahead and carries its checks', () => {
    expect(TRUFFLES.horizon - TRUFFLES.made).toBe(3)
    expect(record().map((r) => r.made)).toEqual([2016, 2019, 2022])
    for (const r of record()) {
      // Every check beat chance (10%) and its top tenth rose more than the average tract.
      expect(r.caught).toBeGreaterThan(10)
      expect(r.rose).toBeGreaterThan(r.all)
    }
  })
  it('says a lot’s tenth in words, and where it comes from', () => {
    expect(tenthWords(10)).toBe('the top tenth')
    expect(tenthWords(1)).toBe('the bottom tenth')
    expect(tenthsWords(2, 7)).toBe('the 2nd to 7th tenths')
    expect(tenthsWords(4, 4)).toBe('the 4th tenth')
    expect(callLine({ id: '06434720180230130', tq: 2, tq_from: 'tract' })).toBe(
      `Its census tract stands in the 2nd tenth of Florida for land rising most from ${TRUFFLES.made} to ${TRUFFLES.horizon}, on Truffle’s call.`,
    )
    expect(callLine({ id: 'wa033-1', tq: 10, tq_from: 'zip' })).toMatch(/^Its ZIP code stands in the top tenth of Washington/)
    expect(callLine({ id: 'x', tq: null, tq_from: null })).toBeNull()
  })
  it('names a truffle only where there is room to grow in a top-tenth place, never a home', () => {
    expect(isTruffle({ use: 'biz', land: 1_000_000, building: 100_000, tq: 10 })).toBe(true)
    expect(isTruffle({ use: 'biz', land: 1_000_000, building: 100_000, tq: 9 })).toBe(false)
    expect(isTruffle({ use: 'homes', land: 1_000_000, building: 100_000, tq: 10 })).toBe(false)
    expect(isTruffle({ use: 'biz', land: 1_000_000, building: 900_000, tq: 10 })).toBe(false)
  })
  it('reaches the Boca records: every downtown lot carries a tenth', () => {
    const snap = JSON.parse(gunzipSync(readFileSync('data/snapshot.json.gz')).toString()) as { lots: Lot[] }
    const downtown = snap.lots.filter((l) => l.area === 'downtown')
    expect(downtown.every((l) => l.tq && l.tq >= 1 && l.tq <= 10)).toBe(true)
    expect(downtown.every((l) => l.tq_from === 'tract' || l.tq_from === 'zip')).toBe(true)
  })
})

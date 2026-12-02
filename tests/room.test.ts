import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { buildingToLand, hasRoom, roomTotals } from '@/lib/room'
import type { Lot } from '@/lib/types'

// The same cases as pipeline/tests/test_room.py, so the tiles and the panel never disagree.
const cases: [Lot['use'], number, number, boolean][] = [
  ['biz', 1_000_000, 750_000, true],
  ['biz', 1_000_000, 750_001, false],
  ['biz', 1_000_000, 0, true],
  ['vacant', 500_000, 0, true],
  ['homes', 1_000_000, 100_000, false],
  ['civic', 1_000_000, 0, false],
  ['biz', 0, 0, false],
  ['biz', 1_000_000, -1, false],
]

describe('room to grow', () => {
  it.each(cases)('%s, land %d, building %d: %s', (use, land, building, room) => {
    expect(hasRoom({ use, land, building })).toBe(room)
  })

  it('reads the ratio and adds up the lots with room, never a home', () => {
    expect(buildingToLand({ land: 2_000_000, building: 500_000 })).toBe(0.25)
    expect(buildingToLand({ land: 0, building: 1 })).toBeNull()
    const snap = JSON.parse(gunzipSync(readFileSync('data/snapshot.json.gz')).toString()) as { lots: Lot[] }
    const t = roomTotals(snap.lots)
    expect(t.lots).toBeGreaterThan(0)
    expect(t.lots).toBe(snap.lots.filter((l) => hasRoom(l)).length)
    expect(snap.lots.filter((l) => hasRoom(l) && l.use === 'homes')).toEqual([])
  })
})

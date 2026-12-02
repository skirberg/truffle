// Room to grow: land carrying little building. The line is Snohomish County's for land likely to redevelop
// (buildings worth 3/4 of the land or less; 89% of the flagged sites that developed did redevelop). Business lots and
// empty land only: homes are never pointed at. The pipeline applies the same rule to the tiles (numbers.has_room);
// tests/room.test.ts and pipeline/tests/test_room.py hold both to the same cases.
import type { Lot } from './types'

export const ROOM_LINE = 0.75
const ROOM_USES = new Set<Lot['use']>(['biz', 'vacant'])

export function hasRoom(lot: Pick<Lot, 'use' | 'land' | 'building'>): boolean {
  // A building value of -1 means the record has none (Estonia values land alone): never counted.
  return ROOM_USES.has(lot.use) && lot.land > 0 && lot.building >= 0 && lot.building <= ROOM_LINE * lot.land
}

/** What the buildings on a lot are worth for each dollar of its land, or null with no land value on record. */
export function buildingToLand(lot: Pick<Lot, 'land' | 'building'>): number | null {
  return lot.land > 0 && lot.building >= 0 ? lot.building / lot.land : null
}

export type RoomTotals = { lots: number; acres: number; land: number }

/** The lots with room, added up: how many, their acres and their land value. */
export function roomTotals(lots: Pick<Lot, 'use' | 'land' | 'building' | 'acres'>[]): RoomTotals {
  const t: RoomTotals = { lots: 0, acres: 0, land: 0 }
  for (const l of lots) {
    if (!hasRoom(l)) continue
    t.lots++
    t.acres += l.acres
    t.land += l.land
  }
  t.acres = Math.round(t.acres * 10) / 10
  return t
}

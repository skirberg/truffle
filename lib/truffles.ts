// Truffles: where land is about to rise, called three years ahead and checked in public (pipeline/truffle/truffles.py).
// Every census tract and ZIP code FHFA measures in Florida and Washington is cut into tenths within its state by how
// likely it is to rise most over the next three years; a lot takes its tract's tenth, or its ZIP code's where FHFA
// doesn't measure the tract. A truffle is room to grow (lib/room.ts) in a top-tenth place: land doing little, where
// land is about to gain most. The same recipe was run as it would have been in 2016, 2019 and 2022 and checked three
// years later; those checks ship with the call.
import calls from '@/data/truffles.json'
import { hasRoom } from './room'
import type { Lot } from './types'

export type Check = { places: number; top_caught: number; top_rose: number; all_rose: number; rank_corr: number }
export type CheckRow = { made: number; checked: number; all: Check; FL?: Check; WA?: Check }
export type Calls = { made: number; horizon: number; checks: { tract: CheckRow[]; zip: CheckRow[] }; called: { tracts: number; zips: number } }

export const TRUFFLES = calls as Calls

export function isTruffle(lot: Pick<Lot, 'use' | 'land' | 'building' | 'tq'>): boolean {
  return lot.tq === 10 && hasRoom(lot)
}

const ORD = ['', 'bottom', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', 'top']

/** "the top tenth", "the 2nd tenth", "the bottom tenth". */
export function tenthWords(tq: number): string {
  return `the ${ORD[tq]} tenth`
}

/** "the 2nd to 7th tenths", or one tenth's words when they are the same. */
export function tenthsWords(lo: number, hi: number): string {
  return lo === hi ? tenthWords(lo) : `the ${ORD[lo]} to ${ORD[hi]} tenths`
}

const STATE_NAME: Record<string, string> = { FL: 'Florida', WA: 'Washington' }

/** What the call says about a lot's place, in one sentence; null where there is no call. */
export function callLine(lot: Pick<Lot, 'tq' | 'tq_from' | 'id'>): string | null {
  if (!lot.tq) return null
  const state = lot.id.startsWith('wa') ? 'WA' : 'FL'
  const where = lot.tq_from === 'zip' ? 'Its ZIP code' : 'Its census tract'
  return `${where} stands in ${tenthWords(lot.tq)} of ${STATE_NAME[state]} for land rising most from ${TRUFFLES.made} to ${TRUFFLES.horizon}, on Truffle’s call.`
}

/** The record of the calls, as the panel says it: each call's top tenth against the real top tenth and the average. */
export function record(level: 'tract' | 'zip' = 'tract'): { made: number; checked: number; caught: number; rose: number; all: number }[] {
  return TRUFFLES.checks[level].map((r) => ({ made: r.made, checked: r.checked, caught: Math.round(r.all.top_caught * 100), rose: r.all.top_rose, all: r.all.all_rose }))
}

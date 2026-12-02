// Time: one slider through a city's buildings and its sea.
//
// The past is the record: each building stands from the year the state's roll says it went up (pipeline/truffle/
// built.py). The roll keeps the building standing now, so the past shows the city as it stands, each building in
// its year; what was torn down is not on it.
//
// The future is NOAA's: each lot carries the feet of sea level rise that put half its ground under water at high
// tide, read off NOAA's Sea Level Rise Viewer maps (pipeline/truffle/sea.py), and NOAA's 2022 scenarios say when
// the sea gets there. The scenarios are measured from 2000 and the maps from today's high tide line; NOAA's own
// viewer reads one against the other the same way.
import type { Lot } from './types'

/** The last year of the record. The roll is this year's. */
export const NOW = 2026
export const FIRST_YEAR = 1920
export const LAST_YEAR = 2150

export type Scenario = 'low' | 'intermediate' | 'high'
export const SCENARIOS: { key: Scenario; label: string }[] = [
  { key: 'low', label: 'Low' },
  { key: 'intermediate', label: 'Intermediate' },
  { key: 'high', label: 'High' },
]

/** NOAA's 2022 sea level rise scenarios at Virginia Key, Miami (gauge 8723214), the nearest long gauge to Boca
 * Raton with them: centimeters above 2000, by year. api.tidesandcurrents.noaa.gov slr_projections, report 2022. */
export const GAUGE = { id: '8723214', name: 'Virginia Key, Miami' }
const YEARS = [2005, 2020, 2030, 2040, 2050, 2060, 2070, 2080, 2090, 2100, 2110, 2120, 2130, 2140, 2150]
const CM: Record<Scenario, number[]> = {
  low: [0, 8, 13, 18, 24, 28, 32, 36, 40, 44, 49, 53, 56, 60, 63],
  intermediate: [0, 9, 16, 23, 32, 42, 55, 70, 88, 111, 133, 154, 171, 190, 207],
  high: [0, 9, 17, 29, 45, 68, 98, 134, 172, 212, 254, 290, 320, 350, 375],
}
const CM_PER_FT = 30.48

/** Feet of sea level rise above 2000 in a year on a scenario, read between NOAA's decades. */
export function riseFt(year: number, scenario: Scenario): number {
  const cm = CM[scenario]
  if (year <= YEARS[0]!) return 0
  for (let i = 1; i < YEARS.length; i++) {
    if (year <= YEARS[i]!) {
      const t = (year - YEARS[i - 1]!) / (YEARS[i]! - YEARS[i - 1]!)
      return (cm[i - 1]! + t * (cm[i]! - cm[i - 1]!)) / CM_PER_FT
    }
  }
  return cm[cm.length - 1]! / CM_PER_FT
}

/** The first year a scenario's sea reaches a lot's level, or null if it doesn't by the last of NOAA's years. A lot
 * already under water at today's high tide (level 0) gives the current year. */
export function yearUnder(seaFt: number, scenario: Scenario): number | null {
  for (let y = NOW; y <= LAST_YEAR; y++) if (riseFt(y, scenario) >= seaFt) return y
  return null
}

/** Is the lot under water at high tide in this year? Only from now on: the past is the record. */
export function underIn(seaFt: number | null | undefined, year: number, scenario: Scenario): boolean {
  return seaFt !== null && seaFt !== undefined && year >= NOW && seaFt <= riseFt(year, scenario)
}

/** What the slider's panel needs, added up once: lots by year built, and lots and land by sea level. */
export type TimeTotals = {
  /** [year, lots built that year], oldest first. */
  built: [number, number][]
  /** [feet, lots, land value] for each half foot, lowest first. */
  sea: [number, number, number][]
}

export function timeTotals(lots: Pick<Lot, 'built' | 'sea' | 'land'>[]): TimeTotals {
  const built = new Map<number, number>()
  const sea = new Map<number, [number, number]>()
  for (const l of lots) {
    if (l.built) built.set(l.built, (built.get(l.built) ?? 0) + 1)
    if (l.sea !== null && l.sea !== undefined) {
      const s = sea.get(l.sea) ?? [0, 0]
      sea.set(l.sea, [s[0] + 1, s[1] + l.land])
    }
  }
  return {
    built: [...built].sort((a, b) => a[0] - b[0]),
    sea: [...sea].sort((a, b) => a[0] - b[0]).map(([ft, [n, land]]) => [ft, n, land]),
  }
}

/** Buildings standing in a year, of all the buildings with a year on the roll. */
export function standing(t: TimeTotals, year: number): { up: number; all: number } {
  let up = 0
  let all = 0
  for (const [y, n] of t.built) {
    all += n
    if (y <= year) up += n
  }
  return { up, all }
}

/** Lots under water at high tide in a year on a scenario, and their land value. */
export function underwater(t: TimeTotals, year: number, scenario: Scenario): { lots: number; land: number; rise: number } {
  const rise = year >= NOW ? riseFt(year, scenario) : 0
  let lots = 0
  let land = 0
  if (year >= NOW) {
    for (const [ft, n, v] of t.sea) {
      if (ft <= rise) {
        lots += n
        land += v
      }
    }
  }
  return { lots, land, rise }
}

/** "2.1 ft" for a rise in feet. */
export function feet(ft: number): string {
  return `${(Math.round(ft * 10) / 10).toFixed(1).replace(/\.0$/, '')} ft`
}

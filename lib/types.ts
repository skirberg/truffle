import type { Mark } from './marks'
import type { TimeTotals } from './time'
import type { UseKey, ZoningKey } from './tokens'

export type Lot = {
  id: string
  legacy: number | null
  /** What it is, from OpenStreetMap: "Mizner Park", "Publix". */
  name: string | null
  kind: string | null
  address: string | null
  place: string
  area: string | null
  use_text: string
  use: UseKey
  zoning: string | null
  zfam: ZoningKey
  acres: number
  land: number
  building: number
  vpa: number
  km: number | null
  typical_km: number | null
  pct: number | null
  peers: number | null
  year_added: number
  /** Year the building went up, from the state roll. */
  built?: number | null
  /** Feet of sea level rise that put half the lot under water at high tide, from NOAA's maps (lib/time.ts). */
  sea?: number | null
  /** The tenth its census tract (or ZIP code) stands in within its state on the latest truffle call, 10 the top (lib/truffles.ts). */
  tq?: number | null
  tq_from?: 'tract' | 'zip' | null
  /** A condo whose land the county doesn't value apart from its units: its land value per acre is the median of the
   * valued lots around it (pipeline/truffle/lots.py, estimate_condo_land). */
  estimated?: boolean
  neighborhood: string | null
  units: number
  lon: number
  lat: number
}

export type Pull = { key: string; name: string; url: string; pulled: string; rows: number | null }

export type SearchHit =
  | { kind: 'place'; id: 'west-boca' | 'downtown'; label: string }
  /** A lot; one outside the database (from the finder) carries where it is, so the map can go and read it. */
  | { kind: 'lot'; id: string; label: string; place: string; lon?: number; lat?: number }
  /** A street outside the database, from the finder: the map goes to its middle. */
  | { kind: 'street'; id: string; label: string; place: string; lon: number; lat: number }
  /** A town or neighborhood anywhere on the map, from OpenStreetMap. */
  | { kind: 'town'; id: string; label: string; place: string; lon: number; lat: number }

/** What the views need before any lot is picked. */
export type Summary = {
  pulls: Pull[]
  /** Rules legend: lots downtown per zoning family. */
  downtownFamilies: Record<string, number>
  /** Lots downtown sharing each zoning code. */
  downtownCodes: Record<string, number>
  westNew: number
  /** [west, south, east, north] of West Boca lots added since 2023. */
  westNewBounds: [number, number, number, number]
  tilesUrl: string
  /** Roads, water, town names and named places from OpenStreetMap. */
  basemapUrl: string
  /** Every state, one census tract at a time: land value per acre under single-family homes and the truffle call (pipeline/truffle/nation.py). */
  nationUrl: string
  /** What search can find: the whole county with the database, the two Boca areas without it. */
  coverage: 'county' | 'boca'
  /** The map covers whole states (Florida, Washington): lots outside Palm Beach County are in the tiles only. */
  statewide: boolean
  /** Census codes (a state's two digits or a county's five) whose lots the map holds: the country's tracts give way to lots there only. */
  covers: string[]
  /** Room to grow (lib/room.ts): business lots and empty land with buildings worth 3/4 of the land or less, added up. */
  room: { lots: number; acres: number; land: number }
  /** Time (lib/time.ts): lots by year built, and lots and land by sea level. */
  time: TimeTotals
  /** Truffles (lib/truffles.ts): lots with room in a top-tenth place, and lots by their place's tenth. */
  truffles: { count: number; tenths: [number, number][] }
  /** Names written on the map where the things they name are (lib/marks.ts). */
  marks: Mark[]
}

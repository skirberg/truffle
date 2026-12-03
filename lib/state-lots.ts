// Lots outside Palm Beach County come from a state's roll and live in the tiles only: the database holds Palm Beach
// County. A Florida lot's id leads with the county's number ("53-12384100000030"), a Washington lot's with "wa" and
// the county's FIPS number ("wa033-0942000005"), and their label point carries what the panel shows.
import type { Lot } from './types'
import type { UseKey, ZoningKey } from './tokens'

export function isStateLot(id: string): boolean {
  return /^(\d{2}|wa\d{3}|[a-z]{2}-[a-z]{3})-/.test(id)
}

/** A state, or a place outside the United States drawn like one (pipeline/truffle/regions.py: "ca-van-" is Vancouver). */
export type State = 'Florida' | 'Washington' | 'Vancouver' | 'Tallinn'

/** The state a lot from the tiles is in, by its id. */
export function stateOf(id: string): State {
  if (id.startsWith('ca-van-')) return 'Vancouver'
  if (id.startsWith('ee-tln-')) return 'Tallinn'
  return id.startsWith('wa') ? 'Washington' : 'Florida'
}

/** Each state's pull, as the summary and the panel's source line name it. */
export const STATE_PULL: Record<State, string> = { Florida: 'parcels_florida', Washington: 'parcels_washington', Vancouver: 'parcels_vancouver', Tallinn: 'parcels_tallinn' }

// Where each state is, for the overview's title when no town is near: west, south, east, north.
const STATE_BOUNDS: [State, [number, number, number, number]][] = [
  ['Vancouver', [-123.2247, 49.1985, -123.0232, 49.3147]],
  ['Tallinn', [24.55, 59.35, 24.97, 59.51]],
  ['Washington', [-124.85, 45.54, -116.91, 49.01]],
  ['Florida', [-87.64, 24.39, -79.97, 31.0]],
]

/** The state a point is in, or null outside the states the map holds. */
export function stateAt(lon: number, lat: number): State | null {
  for (const [name, [w, s, e, n]] of STATE_BOUNDS) if (lon >= w && lon <= e && lat >= s && lat <= n) return name
  return null
}

/** The state the map holds nearest a point (the one it is in, or the closest edge off the coast or over another state),
 * so the zoomed-out title never names a state across the country. */
export function nearestState(lon: number, lat: number): State {
  let best: State = 'Florida'
  let bestD = Infinity
  for (const [name, [w, s, e, n]] of STATE_BOUNDS) {
    const dx = Math.max(w - lon, 0, lon - e) * Math.cos((lat * Math.PI) / 180)
    const dy = Math.max(s - lat, 0, lat - n)
    const d = dx * dx + dy * dy
    if (d < bestD) [best, bestD] = [name, d]
  }
  return best
}

// Palm Beach County, whose towns are on the map with or without a state pull: west, south, east, north.
const PALM_BEACH: [number, number, number, number] = [-80.89, 26.32, -80.03, 26.98]

/** Whether search should offer a town: it is in Palm Beach County, or in a state whose pull the map holds.
 * The town list (data/places.json) names every state the pipeline builds; the map holds what the last pull did. */
export function townOnMap([lon, lat]: [number, number], pullKeys: ReadonlySet<string>): boolean {
  const [w, s, e, n] = PALM_BEACH
  if (lon >= w && lon <= e && lat >= s && lat <= n) return true
  const state = stateAt(lon, lat)
  return state !== null && pullKeys.has(STATE_PULL[state])
}

const USE: Record<string, UseKey> = { h: 'homes', b: 'biz', c: 'civic', v: 'vacant', o: 'other' }

type Props = Record<string, unknown>
const num = (v: unknown) => (typeof v === 'number' ? v : typeof v === 'string' && v !== '' ? Number(v) : null)
const str = (v: unknown) => (typeof v === 'string' && v !== '' ? v : null)

export function lotFromTile(id: string, label: Props, poly: Props, lon: number, lat: number): Lot {
  return {
    id,
    legacy: null,
    name: str(label.t),
    kind: str(label.k),
    address: str(label.a),
    place: str(label.p) ?? stateOf(id),
    area: null,
    use_text: str(label.ut) ?? '',
    use: USE[String(poly.u ?? 'o')] ?? 'other',
    zoning: null,
    zfam: (str(poly.z) ?? 'none') as ZoningKey,
    acres: num(label.ac) ?? 0,
    land: num(label.l) ?? 0,
    building: num(label.b) ?? 0,
    vpa: num(label.v) ?? 0,
    km: null,
    typical_km: null,
    pct: num(label.pc),
    peers: num(label.pr),
    year_added: 0,
    built: num(label.yb) ?? num(poly.yb),
    sea: num(poly.s),
    tq: num(poly.tq),
    tq_from: poly.tq ? (poly.tz ? 'zip' : 'tract') : null,
    estimated: num(label.e) === 1,
    neighborhood: null,
    units: 1,
    lon,
    lat,
  }
}

/** /lot/53-123?at=-80.25,27.19: where a state lot is, since the server has no record of it. */
export function atOf(search: string): [number, number] | null {
  const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(new URLSearchParams(search).get('at') ?? '')
  return m ? [Number(m[1]), Number(m[2])] : null
}

/** Every pull whose numbers are values on lots: the panel's and the call's source lines name these. */
export const VALUE_PULLS = new Set(['parcels', ...Object.values(STATE_PULL)])


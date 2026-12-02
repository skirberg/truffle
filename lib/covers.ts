import type { Pull } from './types'

/** Where the map's lots replace the country's tracts. A pull that names what it covers says so (setting covers);
 *  an older one covers each state whose statewide parcels it holds, or Palm Beach County. */
export function coversOf(pulls: Pull[], setting?: string): string[] {
  if (setting) return setting.split(',').filter(Boolean)
  const keys = new Set(pulls.map((p) => p.key))
  const states = [...(keys.has('parcels_florida') ? ['12'] : []), ...(keys.has('parcels_washington') ? ['53'] : [])]
  return states.includes('12') ? states : ['12099', ...states]
}

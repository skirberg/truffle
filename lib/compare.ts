// Two lots, an acre against an acre: the comparison towns are shown at council meetings, a downtown block next to
// a big box, each standing at what an acre of it is worth. Truffle's measure is land value per acre (the map's
// height); the total with the buildings is the second line, because that is the figure the comparison is usually
// made with. Pure, so the page, its share card and the slide say the same thing.
import { lotTitle } from './copy'
import { money } from './numbers'
import type { Lot } from './types'

/** The pair /compare opens on: Royal Palm Place, downtown Boca Raton, and The Home Depot on Glades Rd. */
export const DEFAULT_PAIR = ['06434729140010021', '00424718120020000'] as const

export type Side = Lot

/** Everything on a lot, buildings included, per acre; null without acres or a value. */
export function totalPerAcre(lot: Side): number | null {
  if (!(lot.acres > 0) || !(lot.land + lot.building > 0)) return null
  return Math.round((lot.land + lot.building) / lot.acres)
}

/** "7.4 times", "11 times", "about the same": how many times one value is another. */
export function times(hi: number, lo: number): string {
  const r = hi / lo
  if (r < 1.1) return 'about the same'
  return `${r < 10 ? r.toFixed(1).replace(/\.0$/, '') : Math.round(r)} times`
}

export type Comparison = {
  /** The lot worth more per acre of land, named first in the headline; the page keeps the order it was given. */
  hi: Side
  lo: Side
  headline: string
  /** The same comparison with the buildings counted, or null when either lot has no building value. */
  withBuildings: string | null
}

/** The comparison in words, or null when either lot has no land value to compare. */
export function compare(a: Side, b: Side): Comparison | null {
  if (!(a.vpa > 0) || !(b.vpa > 0)) return null
  const [hi, lo] = a.vpa >= b.vpa ? [a, b] : [b, a]
  const same = hi.vpa / lo.vpa < 1.1
  const headline = same
    ? `An acre of ${lotTitle(hi)} is worth about what an acre of ${lotTitle(lo)} is.`
    : `An acre of ${lotTitle(hi)} is worth ${times(hi.vpa, lo.vpa)} an acre of ${lotTitle(lo)}.`
  const th = totalPerAcre(hi)
  const tl = totalPerAcre(lo)
  let withBuildings: string | null = null
  if (th && tl && hi.building > 0 && lo.building > 0) {
    withBuildings =
      th >= tl
        ? `That is the land alone. With the buildings, ${times(th, tl)}: ${money(th)} an acre against ${money(tl)}.`
        : `That is the land alone. With the buildings, ${lotTitle(lo)} is worth more per acre: ${money(tl)} against ${money(th)}.`
  }
  return { hi, lo, headline, withBuildings }
}

/**
 * How tall each tile stands, the taller filling `tall`: in proportion to land value per acre, so a lot worth 7.4 times
 * as much stands 7.4 times as tall. The map's square-root heights let a whole city fit, but on two lots they would
 * show 7.4 times as about 2.3 (Nov 24). A lot with a value never drops below `floor`, so it still reads as a tile.
 */
export function tileHeights(a: Pick<Lot, 'vpa'>, b: Pick<Lot, 'vpa'>, tall: number, floor = tall * 0.03): [number, number] {
  const top = Math.max(a.vpa, b.vpa)
  const h = (v: number) => (top > 0 && v > 0 ? Math.max(floor, (v / top) * tall) : 0)
  return [h(a.vpa), h(b.vpa)]
}

/** The page's address for a pair, in the order given. */
export function comparePath(a: string, b: string): string {
  return `/compare/${encodeURIComponent(a)}/${encodeURIComponent(b)}`
}

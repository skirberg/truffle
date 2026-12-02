// Draws the city behind each share card from the real lots, at the map's own camera, with the tokens' colors
// and light (scripts/board-art.mjs). Writes brand/share/*.svg, which the opengraph-image routes set behind
// their words. It reads the tiles the map serves (data/tiles/lots.pmtiles), so it needs no pull of its own:
// `npm run pull` replaces those tiles, and the next build redraws the cards (scripts/brand.mjs runs this).
// Run alone: node scripts/share-art.mjs
import { mkdir, writeFile } from 'node:fs/promises'
import tokens from '../brand/tokens.json' with { type: 'json' }
import { USE, draw, middle, readLots, tri } from './board-art.mjs'

const C = tokens.color
const LOT_282 = '06434720180230130'
// Mizner Plaza, a block of shops downtown: the lot /built follows from the county's record to its tile.
export const MIZNER_PLAZA = '06434720280000070'
// The lot the front door opens on (map.hunt.first), and the height its fog lies at (components/board.tsx).
const FIRST = tokens.map.hunt.first
const FOG_H = 1.2

const picked = { colors: [C.truffle, C.truffleSide, C.truffle, C.truffle] }
const value = tokens.map.value
// The card is 1200 by 630; the art is drawn for that frame at 1 unit = 1 px after scaling.
const frame = (scale) => ({ size: [1200 / scale, 630 / scale], scale })

/** How far right of the camera's center a lot's middle sits on screen, in ground meters (draw()'s own rotation). */
function acrossOf([lon0, lat0], bearing) {
  const kx = 111_320 * Math.cos((lat0 * Math.PI) / 180)
  const ky = 110_540
  const b = (bearing * Math.PI) / 180
  return (lot) => {
    const [lon, lat] = middle(lot)
    return (lon - lon0) * kx * Math.cos(b) - (lat - lat0) * ky * Math.sin(b)
  }
}

/** The cards' art, as files by path. */
export function shareArt(lots) {
  const art = {}
  // Value: every lot downtown by use, taller where land is worth more per acre, lot 282 in truffle brown at
  // its own height, as the map stands it (DECISIONS.md, Nov 11: the picked lot is never lifted).
  art['brand/share/value.svg'] = draw(lots, {
    center: value.center, radius: 900, pitch: value.pitch, bearing: value.bearing,
    crop: { ...frame(1.55), at: [70, -150] },
    style: (l) => (l.id === LOT_282 ? { ...picked, h: l.h } : { h: l.h, colors: USE[l.u] ?? USE.o }),
  }).svg

  // The front door: the city lit, every lot at its height in its use color, and the first lot to call lying
  // flat under fog, outlined in truffle with the pin and its question mark over it, the moment before the call.
  const first = lots.find((l) => l.id === FIRST)
  art['brand/share/home.svg'] = draw(lots, {
    center: middle(first), radius: 650, pitch: tokens.map.lotJump.pitch, bearing: value.bearing,
    crop: { ...frame(2.1), at: [-200, -30] },
    style: (l) => (l.id === FIRST ? { h: FOG_H, colors: [C.line, C.line, C.line, C.line] } : { h: l.h, colors: USE[l.u] ?? USE.o }),
    mark: { id: FIRST, h: FOG_H, px: 2.2, line: 4 },
  }).svg

  // Rules: what each lot is allowed to be, low tiles in the zoning colors.
  art['brand/share/rules.svg'] = draw(lots, {
    center: tokens.map.rules.center, radius: 900, pitch: tokens.map.rules.pitch, bearing: tokens.map.rules.bearing,
    crop: { ...frame(1.55), at: [70, -110] },
    style: (l) =>
      l.id === LOT_282
        ? { ...picked, h: tokens.map.rulesTileHeights.picked }
        : { h: tokens.map.rulesTileHeights.normal, colors: tri(C.zoning[l.z] ?? C.zoning.none) },
  }).svg

  // Changing: West Boca, lots added since 2023 standing up in their use colors, older ones flat. The card
  // sees the whole of both developments, farther out than the map opens, so the raised lots stand twice the
  // map's height to read at this size.
  const added = lots.filter((l) => l.c === 1)
  const westCenter = added.reduce((a, l) => [a[0] + l.rings[0][0][0] / added.length, a[1] + l.rings[0][0][1] / added.length], [0, 0])
  const hw = tokens.map.westBocaHeights
  art['brand/share/changing.svg'] = draw(lots, {
    center: westCenter, radius: 2600, pitch: tokens.map.changing.pitch, bearing: tokens.map.changing.bearing,
    crop: { fit: [520, 70, 1170, 590] },
    style: (l) => (l.c === 1 ? { h: hw.added2023on * 2, colors: USE[l.u] ?? USE.o, fit: true } : { h: hw.older, colors: [C.use.vacant[0], C.use.vacant[1], C.use.vacant[2], C.paper] }),
  }).svg

  // How it's built: downtown at Value's camera, read left to right the way the pull reads it. West of Mizner
  // Plaza the lots lie flat in the line color, outlines from the county's records with the streets as gaps;
  // from Mizner Plaza east they stand at their heights in their use colors, and Mizner Plaza, the lot the page
  // follows, stands at its own height in truffle brown where the two meet.
  const across = acrossOf(value.center, value.bearing)
  const mizner = lots.find((l) => l.id === MIZNER_PLAZA)
  const turn = mizner ? across(mizner) - 13 : 0
  art['brand/share/built.svg'] = draw(lots, {
    center: value.center, radius: 900, pitch: value.pitch, bearing: value.bearing,
    crop: { ...frame(1.55), at: [-156, -150] },
    style: (l) =>
      l.id === MIZNER_PLAZA
        ? { ...picked, h: l.h }
        : across(l) < turn
          ? { h: 0.3, colors: [C.line, C.line, C.line, C.paper] }
          : { h: l.h, colors: USE[l.u] ?? USE.o },
  }).svg
  return art
}

if (import.meta.main) {
  const art = shareArt(await readLots())
  await mkdir('brand/share', { recursive: true })
  await Promise.all(Object.entries(art).map(([path, svg]) => writeFile(path, svg)))
  console.log('Share art written.')
}

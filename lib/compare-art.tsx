/* eslint-disable @next/next/no-img-element -- next/og draws an image, there is no next/image in a share card */
import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { compare, tileHeights, totalPerAcre } from './compare'
import { lotTitle } from './copy'
import { money } from './numbers'
import { color, useSides } from './tokens'
import type { Lot } from './types'

// The comparison as one picture, for a link preview (1200 x 630) and for a slide (1920 x 1080): two tiles, an acre
// each, standing at their land value per acre on the map's height scale, the sentence over them and the source
// under them. One drawing at two sizes, so the card and the slide never disagree.

// next/og needs TTF, not woff2: type/build.py writes these from the same Gabarito source.
const fonts = Promise.all(
  (['Medium', 'Bold', 'ExtraBold'] as const).map(async (style, i) => ({
    name: 'Gabarito',
    data: await readFile(join(process.cwd(), 'assets', 'fonts', `Gabarito-${style}.ttf`)),
    weight: ([500, 700, 800] as const)[i]!,
    style: 'normal' as const,
  })),
)
const wordmark = readFile(join(process.cwd(), 'brand', 'wordmark.svg'), 'utf8').then((s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`)

const COS = 0.866

/** One tile seen from the map's side, its front corner on the ground at (cx, base). */
function tile(cx: number, base: number, s: number, h: number, faces: readonly [string, string, string]) {
  const at = (x: number, y: number, z: number) => `${(cx + (x - y) * COS).toFixed(1)},${(base - s + (x + y) / 2 - z).toFixed(1)}`
  return [
    <polygon key="l" points={[at(0, s, 0), at(s, s, 0), at(s, s, h), at(0, s, h)].join(' ')} fill={faces[1]} />,
    <polygon key="r" points={[at(s, 0, 0), at(s, s, 0), at(s, s, h), at(s, 0, h)].join(' ')} fill={faces[2]} />,
    <polygon key="t" points={[at(0, 0, h), at(s, 0, h), at(s, s, h), at(0, s, h)].join(' ')} fill={faces[0]} />,
  ]
}

export async function compareImage(a: Lot, b: Lot, source: string, size: { width: number; height: number }, headers?: Record<string, string>) {
  const [f, logo] = await Promise.all([fonts, wordmark])
  const k = size.width / 1200 // everything is set at the card's size and scaled
  const c = compare(a, b)
  // Heights to scale, the taller tile filling the room left between the sentence and the numbers.
  const s = 64 * k
  const room = size.height - 56 * k * 2 - (c?.withBuildings ? 150 : 110) * k - 150 * k - 52 * k
  const [ha, hb] = tileHeights(a, b, room - s)
  const side = (lot: Lot) => {
    const total = totalPerAcre(lot)
    const h = lot === a ? ha : hb
    return (
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <svg width={s * 2} height={room} viewBox={`0 0 ${s * 2} ${room}`}>
          {tile(s, room - 2 * k, s * 0.98, h, useSides[lot.use])}
        </svg>
        <div style={{ fontSize: 26 * k, fontWeight: 700, lineHeight: 1.15, marginTop: 14 * k }}>{lotTitle(lot)}</div>
        <div style={{ fontSize: 18 * k, fontWeight: 500, color: color.soft, marginTop: 2 * k }}>{[lot.name ? lot.address : null, lot.place].filter(Boolean).join(', ')}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 10 * k }}>
          <div style={{ fontSize: 52 * k, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1 }}>{money(lot.vpa)}</div>
          <div style={{ fontSize: 20 * k, fontWeight: 700, color: color.soft, marginLeft: 8 * k, whiteSpace: 'nowrap' }}>an acre of land</div>
        </div>
        {total !== null && lot.building > 0 && (
          <div style={{ fontSize: 20 * k, fontWeight: 500, color: color.soft, marginTop: 6 * k }}>{`${money(total)} an acre with its buildings`}</div>
        )}
      </div>
    )
  }
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: color.paper, fontFamily: 'Gabarito', color: color.truffle, padding: 56 * k }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ fontSize: 40 * k, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1, maxWidth: 900 * k }}>{c ? c.headline : `${lotTitle(a)} and ${lotTitle(b)}, an acre each.`}</div>
          <img src={logo} width={150 * k} height={45 * k} alt="" />
        </div>
        {c?.withBuildings && <div style={{ fontSize: 22 * k, fontWeight: 500, color: color.soft, marginTop: 10 * k, maxWidth: 900 * k }}>{c.withBuildings}</div>}
        <div style={{ display: 'flex', flex: 1, alignItems: 'flex-end', gap: 48 * k, marginTop: 32 * k }}>
          {side(a)}
          {side(b)}
        </div>
        <div style={{ display: 'flex', fontSize: 16 * k, fontWeight: 500, color: color.faint, marginTop: 18 * k }}>{`Heights are to scale: each tile is an acre of the lot, as tall as its land value per acre. ${source}`}</div>
      </div>
    ),
    { ...size, fonts: await f, headers },
  )
}

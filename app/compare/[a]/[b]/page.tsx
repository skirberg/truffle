/* eslint-disable @next/next/no-img-element -- the wordmark, a plain image as /built sets it */
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Tile } from '@/components/pictures'
import { CompareSwap } from '@/components/compare-swap'
import { getLot, getSummary } from '@/lib/store'
import { DEFAULT_PAIR, compare, comparePath, tileHeights, totalPerAcre } from '@/lib/compare'
import { lotTitle, sourceLine, sourcesFor, usedAs } from '@/lib/copy'
import { count, money } from '@/lib/numbers'
import { useSides } from '@/lib/tokens'
import type { Lot } from '@/lib/types'

// An acre against an acre, the comparison towns bring to council meetings: each lot stands at what an acre of it
// is worth, heights to scale, with the slide to take into the room. The opening pair is prerendered;
// any other renders on its first visit and stays cached until the next pull.
export async function generateStaticParams() {
  return [{ a: DEFAULT_PAIR[0], b: DEFAULT_PAIR[1] }]
}

async function pair(params: Promise<{ a: string; b: string }>) {
  const { a, b } = await params
  const [la, lb] = await Promise.all([getLot(decodeURIComponent(a)), getLot(decodeURIComponent(b))])
  return la && lb && la.id !== lb.id ? ([la, lb] as const) : null
}

export async function generateMetadata({ params }: PageProps<'/compare/[a]/[b]'>): Promise<Metadata> {
  const p = await pair(params)
  if (!p) return { title: 'Two lots, an acre each' }
  const c = compare(p[0], p[1])
  const title = `${lotTitle(p[0])} and ${lotTitle(p[1])}, an acre each`
  const description = c ? [c.headline, c.withBuildings].filter(Boolean).join(' ') : 'Two lots, each standing at what an acre of it is worth.'
  return {
    title,
    description,
    alternates: { canonical: comparePath(p[0].id, p[1].id) },
    openGraph: { title: `${title} · Truffle`, description, siteName: 'Truffle', type: 'website' },
    twitter: { card: 'summary_large_image' },
  }
}

/** The tiles' footprint and the height the taller of the pair stands, in the drawing's units (heights to scale). */
const S = 64
const TALL = 200

function Column({ lot, h, room }: { lot: Lot; h: number; room: number }) {
  const total = totalPerAcre(lot)
  const used = usedAs(lot)
  return (
    <div className="flex min-w-0 flex-col">
      <svg viewBox={`0 0 200 ${room}`} className="block h-auto w-full max-w-[260px]" aria-hidden="true">
        <Tile cx={100} base={room - 4} s={S} h={h} faces={useSides[lot.use]} />
      </svg>
      <p className="mt-4 text-ui-body font-bold text-balance">{lotTitle(lot)}</p>
      <p className="text-ui-small font-medium text-soft">{[lot.name ? lot.address : null, lot.place].filter(Boolean).join(', ')}</p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className="text-fluid-heading font-extrabold leading-none tracking-[-0.03em]">{lot.vpa > 0 ? money(lot.vpa) : 'Not valued'}</span>
        {lot.vpa > 0 && <span className="text-ui-small font-semibold text-soft">an acre of land</span>}
      </p>
      {total !== null && lot.building > 0 && (
        <p className="mt-1 text-ui-small font-semibold">
          {money(total)} <span className="text-soft">with its buildings</span>
        </p>
      )}
      <p className="mt-3 text-ui-small font-medium text-soft">
        {count(lot.acres)} acres{used ? `, ${used}` : ''}
      </p>
      <Link
        href={`/lot/${lot.id}`}
        className="mt-2 inline-flex min-h-11 items-center self-start text-ui-small font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-truffle"
      >
        Open it on the map
      </Link>
    </div>
  )
}

export default async function ComparePage({ params }: PageProps<'/compare/[a]/[b]'>) {
  const p = await pair(params)
  if (!p) notFound()
  const [a, b] = p
  const [summary] = await Promise.all([getSummary()])
  const c = compare(a, b)
  const [ha, hb] = tileHeights(a, b, TALL)
  const room = TALL + S + 8
  const source = sourceLine(sourcesFor(a, summary.pulls).filter((s) => s.key === 'parcels'))
  return (
    <main className="mx-auto w-full max-w-[1120px] px-4 min-[760px]:px-12">
      <section className="flex flex-col gap-6 pt-12 pb-10 min-[760px]:gap-8 min-[760px]:pt-16">
        <Link href="/" className="self-start" aria-label="Truffle, back to the map">
          <img src="/wordmark.svg" alt="" width={120} height={36} className="block h-9 w-auto" />
        </Link>
        <h1 className="max-w-[22ch] text-fluid-heading font-extrabold leading-[1.08] tracking-[-0.03em] text-balance">
          {c ? c.headline : `${lotTitle(a)} and ${lotTitle(b)}, an acre each.`}
        </h1>
        {c?.withBuildings && <p className="max-w-[60ch] text-ui-body font-medium text-soft">{c.withBuildings}</p>}
      </section>

      <figure className="m-0 grid grid-cols-2 gap-4 border-t border-line pt-8 min-[760px]:gap-12">
        <Column lot={a} h={ha} room={room} />
        <Column lot={b} h={hb} room={room} />
        <figcaption className="col-span-2 text-ui-small font-medium text-soft">
          Heights are to scale: each tile is an acre of the lot, as tall as its land value per acre. {source}
        </figcaption>
      </figure>

      <section className="flex flex-col gap-4 border-t border-line py-10 mt-10 min-[760px]:flex-row min-[760px]:items-center min-[760px]:gap-8">
        <a
          href={`${comparePath(a.id, b.id)}/slide`}
          download
          className="inline-flex h-12 items-center justify-center self-start rounded-md bg-truffle px-5 text-ui-body font-extrabold text-paper transition-transform duration-(--motion-tap) ease-out active:scale-[0.97]"
        >
          Download the slide
        </a>
        <Link
          href={comparePath(b.id, a.id)}
          className="inline-flex min-h-11 items-center self-start text-ui-small font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-truffle"
        >
          Swap the sides
        </Link>
        <div className="w-full min-[760px]:max-w-[360px]">
          <CompareSwap keep={a.id} label="Compare with another lot" coverage={summary.coverage} />
        </div>
      </section>
    </main>
  )
}

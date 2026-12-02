// Truffles in the panel (lib/truffles.ts): a lot's tenth as a row of ten tiles, and the record of the calls as bars
// against chance. Each picture carries its sentence for screen readers.
import { color } from '@/lib/tokens'
import { count } from '@/lib/numbers'
import type { Lot, Summary } from '@/lib/types'
import { TRUFFLES, callLine, record, tenthsWords } from '@/lib/truffles'

/** Ten tiles, bottom tenth to top, the lot's own in truffle brown: where its place stands on the call. */
export function TenthRow({ lot }: { lot: Pick<Lot, 'tq' | 'tq_from' | 'id'> }) {
  const line = callLine(lot)
  if (!line || !lot.tq) return null
  return (
    <figure className="m-0 flex flex-col gap-2 py-4" data-testid="truffle-call" aria-label={line}>
      <figcaption className="text-ui-small font-bold">
        Truffle call, {TRUFFLES.made} to {TRUFFLES.horizon}
      </figcaption>
      <div className="flex items-end gap-1" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((t) => (
          <i key={t} data-marks className="block w-6 rounded-[4px]" style={{ height: 8 + 4 * Math.floor((t - 1) / 2), background: t === lot.tq ? color.truffle : color.line }} />
        ))}
      </div>
      <p className="m-0 text-ui-small font-medium text-soft">{line}</p>
    </figure>
  )
}

/** The calls Truffle would have made, checked: how much of the real top tenth each call's top tenth caught, against
 * the 10% chance would catch, and how much its top tenth rose against every tract. */
export function TrufflesRecord({ summary, where }: { summary: Summary; where: string }) {
  const rows = record('tract')
  const tenths = summary.truffles.tenths.map(([t]) => t)
  const lo = tenths.length ? Math.min(...tenths) : null
  const hi = tenths.length ? Math.max(...tenths) : null
  const lead =
    summary.truffles.count > 0
      ? `${count(summary.truffles.count)} of these lots are truffles: room to grow where Truffle’s call puts land in its state’s top tenth for rising most from ${TRUFFLES.made} to ${TRUFFLES.horizon}.`
      : lo !== null
        ? `No truffles ${where} on this call: its places stand in ${tenthsWords(lo, hi!)} of Florida for land rising most from ${TRUFFLES.made} to ${TRUFFLES.horizon}.`
        : `No truffle call ${where} yet.`
  return (
    <section className="flex flex-col gap-3" data-testid="truffles" aria-labelledby="truffles-title">
      <h2 id="truffles-title" className="m-0 text-ui-headline font-extrabold">Truffles</h2>
      <p className="m-0 text-ui-body font-medium">{lead}</p>
      <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label="The call checked three years later">
        {rows.map((r) => (
          <li key={r.made} className="grid grid-cols-[108px_minmax(0,1fr)] items-center gap-3 text-ui-small font-semibold" aria-label={`Called in ${r.made}, checked in ${r.checked}: its top tenth caught ${r.caught}% of the real top tenth, where chance catches 10%, and rose ${r.rose}% against ${r.all}% for every tract.`}>
            <span className="tabular-nums" aria-hidden="true">
              {r.made} to {r.checked}
            </span>
            <span className="flex min-w-0 items-center gap-2" aria-hidden="true">
              <span className="relative block h-3 flex-1 rounded-pill bg-line">
                <span className="absolute inset-y-0 left-0 rounded-pill bg-truffle" style={{ width: `${Math.min(100, r.caught * 2)}%` }} />
                <span className="absolute -inset-y-1 w-1 rounded-pill bg-soft" style={{ left: '20%' }} />
              </span>
              <b className="w-10 text-right font-semibold tabular-nums">{r.caught}%</b>
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 text-ui-small font-medium text-soft">
        Each bar is the share of the real top tenth of tracts that the call’s top tenth caught, three years later; the mark is chance (10%). The call rests on FHFA’s house price indexes for tracts and ZIP codes, and only on what was known when it was made. The {TRUFFLES.made} call is checked in {TRUFFLES.horizon + 1}.
      </p>
    </section>
  )
}

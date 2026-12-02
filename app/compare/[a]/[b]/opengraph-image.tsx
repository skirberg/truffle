import { getLot, getSummary } from '@/lib/store'
import { sourceLine } from '@/lib/copy'
import { compareImage } from '@/lib/compare-art'
import { shareCard } from '@/lib/share-card'

export const alt = 'Two lots on Truffle, an acre each, standing at their land value per acre'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ a: string; b: string }> }) {
  const { a, b } = await params
  const [la, lb, summary] = await Promise.all([getLot(decodeURIComponent(a)), getLot(decodeURIComponent(b)), getSummary()])
  if (!la || !lb) return shareCard({ art: 'home', title: 'We have no record of one of those lots', line: 'The link may be from an older pull, or the address isn’t covered yet.' })
  return compareImage(la, lb, sourceLine(summary.pulls.filter((p) => p.key === 'parcels')), size)
}

import { shareCard, cardSize } from '@/lib/share-card'
import { getSummary } from '@/lib/store'
import { count, money } from '@/lib/numbers'
import { underwater } from '@/lib/time'

export const alt = 'Time: the buildings rising in the year they went up, then the sea on NOAA’s intermediate path'
export const size = cardSize
export const contentType = 'image/png'

export default async function Image() {
  const { time } = await getSummary()
  const w = underwater(time, 2100, 'intermediate')
  return shareCard({ art: 'value', title: 'Time', number: { n: count(w.lots), unit: 'lots under water by 2100' }, line: `At high tide on NOAA’s intermediate path, ${money(w.land)} of land. Every building rises in the year it went up.` })
}

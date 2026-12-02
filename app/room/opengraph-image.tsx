import { shareCard, cardSize } from '@/lib/share-card'
import { getSummary } from '@/lib/store'
import { count, money } from '@/lib/numbers'

export const alt = 'Room to grow: business lots and empty land with little building on them standing up, the rest flat'
export const size = cardSize
export const contentType = 'image/png'

export default async function Image() {
  const { room } = await getSummary()
  return shareCard({ art: 'value', title: 'Room to grow', number: { n: count(room.lots), unit: 'lots with room' }, line: `${count(room.acres)} acres of business land and empty land, ${money(room.land)} of it, carrying buildings worth three quarters of the land or less.` })
}

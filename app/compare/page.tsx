import { redirect } from 'next/navigation'
import { DEFAULT_PAIR, comparePath } from '@/lib/compare'

// /compare opens on the pair that makes the point: a downtown block and a big box, an acre each.
export default function CompareStart() {
  redirect(comparePath(DEFAULT_PAIR[0], DEFAULT_PAIR[1]))
}

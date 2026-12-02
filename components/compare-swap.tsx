'use client'

import { useRouter } from 'next/navigation'
import { Search } from './search'
import { comparePath } from '@/lib/compare'

/** Search for a lot to stand against the one kept: choosing a lot opens that pair. Towns and areas aren't lots. */
export function CompareSwap({ keep, label, coverage }: { keep: string; label: string; coverage: 'county' | 'boca' }) {
  const router = useRouter()
  return (
    <div className="rounded-md bg-card p-1 shadow-edge-faint">
      <Search
        placeholder={label}
        coverage={coverage}
        onChoose={(hit) => {
          if (hit.kind === 'lot' && hit.id !== keep) router.push(comparePath(keep, hit.id))
        }}
      />
    </div>
  )
}

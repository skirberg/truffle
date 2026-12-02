import { getLot, getSummary } from '@/lib/store'
import { lotTitle, sourceLine } from '@/lib/copy'
import { compareImage } from '@/lib/compare-art'

// The comparison as a 16:9 slide, 1920 x 1080, saved as a file: the picture for a council meeting or a post.
export async function GET(_req: Request, ctx: RouteContext<'/compare/[a]/[b]/slide'>) {
  const { a, b } = await ctx.params
  const [la, lb, summary] = await Promise.all([getLot(decodeURIComponent(a)), getLot(decodeURIComponent(b)), getSummary()])
  if (!la || !lb) return new Response('No record of one of those lots', { status: 404 })
  const name = `${lotTitle(la)} and ${lotTitle(lb)}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)
  return compareImage(la, lb, sourceLine(summary.pulls.filter((p) => p.key === 'parcels')), { width: 1920, height: 1080 }, {
    'Content-Disposition': `attachment; filename="truffle-${name}.png"`,
    'Cache-Control': 'public, max-age=3600',
  })
}
